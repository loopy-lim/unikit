import fcntl
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time


PACKAGE = 'dev.unikit.rustpair'
REPO = 'https://github.com/loopy-lim/unikit-bridge.git'


def notify(**fields):
    print(json.dumps(fields, ensure_ascii=False), flush=True)


def run(*argv, cwd=None, capture=False, timeout=1200):
    result = subprocess.run(argv, cwd=cwd, stdin=subprocess.DEVNULL,
                            stdout=subprocess.PIPE if capture else sys.stderr,
                            stderr=sys.stderr, text=True, timeout=timeout, check=True)
    return (result.stdout or '').strip()


def checkout(src, revision):
    for key in tuple(os.environ):
        if key.startswith('GIT_'):
            del os.environ[key]
    os.environ.update(GIT_TERMINAL_PROMPT='0', GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM='1')
    run('git', 'init', '--template=', '-q', src)
    paths = run('git', 'rev-parse', '--show-toplevel', '--absolute-git-dir', cwd=src, capture=True).splitlines()
    if paths != [str(src), str(src / '.git')]:
        raise RuntimeError('전용 캐시에 독립 Git 저장소를 만들지 못했습니다.')
    run('git', 'fetch', '--depth=1', '--no-tags', REPO, revision, cwd=src)
    run('git', 'checkout', '-q', '--detach', revision, cwd=src)


def wait_for(probe, description, seconds=60):
    deadline = time.monotonic() + seconds
    while time.monotonic() < deadline:
        value = probe()
        if value:
            return value
        time.sleep(1)
    raise RuntimeError(f'{description}: {seconds}초 동안 확인되지 않았습니다.')


def verify_tauri(app, atspi):
    def texts(node):
        yield node.get_name()
        if node.get_text_iface() is not None:
            yield atspi.Text.get_text(node, 0, -1)
        for index in range(node.get_child_count()):
            child = node.get_child_at_index(index)
            if child:
                yield from texts(child)

    def probe():
        if app.poll() is not None:
            raise RuntimeError(f'Tauri 창이 결과를 반환하기 전에 종료됐습니다 ({app.returncode}).')
        for window in atspi.get_desktop(0):
            if window and window.get_process_id() == app.pid and '100' in texts(window):
                return True
        return False
    wait_for(probe, 'Tauri 웹뷰의 addNumbers(42,58) 반환값 100 (AT-SPI)')


def main(serial, revision):
    work = Path.cwd()
    src = work / 'src'
    rn = src / 'examples/react-native-calculator'
    tauri = src / 'examples/tauri-calculator'
    notify(stage='환경·에뮬레이터 확인')
    if not re.fullmatch(r'emulator-[0-9]+', serial) or not re.fullmatch(r'[0-9a-f]{40}', revision):
        raise ValueError('잘못된 에뮬레이터 또는 리비전입니다.')
    lock = (work.parent / f'{serial}.lock').open('a')
    try:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
    except BlockingIOError:
        raise RuntimeError(f'{serial}에서 이미 Rust 페어 검증이 실행 중입니다.') from None
    if not (os.environ.get('DISPLAY') or os.environ.get('WAYLAND_DISPLAY')):
        raise RuntimeError('Tauri 창을 열 수 있는 Linux 데스크톱 세션에서 MCP를 시작하세요.')
    try:
        import gi
        gi.require_version('Atspi', '2.0')
        from gi.repository import Atspi
    except (ImportError, ValueError):
        raise RuntimeError('python3에서 PyGObject와 AT-SPI 2.0을 불러올 수 없습니다. 배포판 패키지를 설치하세요.') from None
    for tool in ('git', 'bun', 'node', 'cargo', 'cargo-ndk', 'java'):
        if not shutil.which(tool):
            raise RuntimeError(f'{tool} 없음: MCP 서버의 PATH와 도구 설치를 확인하세요.')
    sdk = Path(os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT') or '')
    if not sdk.is_absolute():
        raise RuntimeError('ANDROID_HOME에 Android SDK 절대 경로를 지정하세요.')
    for required in ('platform-tools/adb', 'platforms/android-36/android.jar', 'build-tools/36.0.0/aapt2',
                     'cmake/3.22.1/bin/ninja', 'ndk/27.1.12297006/source.properties'):
        if not (sdk / required).is_file():
            raise RuntimeError(f'{sdk / required} 없음: Android SDK Manager에서 해당 구성요소를 설치하세요.')
    adb = sdk / 'platform-tools/adb'

    def device(*args, timeout=20):
        return run(adb, '-s', serial, *args, capture=True, timeout=timeout)

    if (device('shell', 'getprop', 'sys.boot_completed') != '1' or
            device('shell', 'getprop', 'ro.kernel.qemu') != '1' or
            device('shell', 'getprop', 'ro.product.cpu.abi') != 'x86_64'):
        raise RuntimeError(f'{serial}: 부팅이 완료된 x86_64 Android 에뮬레이터가 필요합니다.')
    tmp = work / 'tmp'
    tmp.mkdir()
    for key in list(os.environ):
        if key.startswith('UNIKIT_'):
            del os.environ[key]
    os.environ.update(ANDROID_SERIAL=serial, ANDROID_HOME=str(sdk), ANDROID_NDK_HOME=str(sdk / 'ndk/27.1.12297006'),
                      TMPDIR=str(tmp), CARGO_TARGET_DIR=str(src / 'target'), CI='true', EXPO_NO_TELEMETRY='1',
                      ANDROID_ABIS='x86_64-linux-android aarch64-linux-android', JAVA_TOOL_OPTIONS=f'{os.environ.get("JAVA_TOOL_OPTIONS", "")} "-Djava.io.tmpdir={tmp}"')
    notify(stage='고정된 rustra 소스와 의존성 준비')
    checkout(src, revision)
    run('bun', 'install', '--frozen-lockfile', '--ignore-scripts', cwd=src)
    run('bun', 'run', 'build', cwd=src)
    notify(stage='Tauri 계산기 빌드')
    run('bun', 'install', '--frozen-lockfile', cwd=tauri)
    entry = tauri / 'src/app.ts'
    code = entry.read_text()
    original = 'addNumbers({ a: 20, b: 22 })'
    if code.count(original) != 1:
        raise RuntimeError('고정 예제와 Tauri 검증 입력이 일치하지 않습니다.')
    entry.write_text(code.replace(original, 'addNumbers({ a: 42, b: 58 })'))
    run('bun', 'run', 'build:frontend', cwd=tauri)
    capability = {'identifier': 'calculator-events', 'windows': ['main'], 'permissions': ['core:event:allow-listen']}
    run('bun', 'run', 'tauri', 'build', '--debug', '--no-bundle', '--config',
        json.dumps({'app': {'security': {'capabilities': [capability]}}}), cwd=tauri)
    notify(stage='Expo 네이티브 APK 빌드 (Expo Go 사용 안 함)')
    config = rn / 'app.json'
    manifest = json.loads(config.read_text())
    manifest['expo']['android']['package'] = PACKAGE
    manifest['expo']['name'] = f'Rust pair {work.name}'
    config.write_text(json.dumps(manifest))
    run('bun', 'install', '--frozen-lockfile', cwd=rn)
    run('bun', 'run', 'codegen', cwd=rn)
    fingerprint = re.search(r"'([0-9a-f]{64})'", (rn / 'src/build-fingerprint.ts').read_text()).group(1)
    run('bun', 'run', 'expo', 'prebuild', '--platform', 'android', '--no-install', cwd=rn)
    os.environ.update(EXPO_PUBLIC_UNIKIT_DEMO='functions', NODE_ENV='production')
    run('./gradlew', ':app:assembleRelease', '-x', 'lint', '-PreactNativeArchitectures=x86_64',
        '-Pandroid.builder.sdkDownload=false', '--no-daemon', '--max-workers=3', cwd=rn / 'android')
    notify(stage=f'{serial}에 데모 설치·실행')
    device('install', '-r', str(rn / 'android/app/build/outputs/apk/release/app-release.apk'), timeout=120)
    device('shell', 'am', 'start', '-W', '-S', '-n', f'{PACKAGE}/.MainActivity', timeout=60)
    app = subprocess.Popen([src / 'target/debug/unikit-tauri-calculator'], cwd=tauri, stdout=sys.stderr, stderr=sys.stderr)
    try:
        notify(stage='Tauri 웹뷰의 Rust 반환값 확인')
        verify_tauri(app, Atspi)
        notify(tauri='addNumbers(42,58) = 100 · Tauri 웹뷰')
        notify(stage='Expo 앱의 이번 빌드 검증 결과 확인')

        def android_receipt():
            pid = device('shell', 'pidof', '-s', PACKAGE)
            if not pid.isdecimal():
                raise RuntimeError('Expo 앱 프로세스가 종료됐습니다.')
            lines = device('logcat', '-d', f'--pid={pid}', '-t', '1000', 'ReactNativeJS:W', '*:S')
            if '__UNIKIT_FUNCTIONS_FAIL__' in lines:
                raise RuntimeError('Expo 앱의 Rust 함수 검사가 실패했습니다. ReactNativeJS 로그를 확인하세요.')
            return f'__UNIKIT_FUNCTIONS_OK__ 13 checks {fingerprint}' in lines
        wait_for(android_receipt, 'Expo 네이티브 검사 13개와 현재 빌드 지문')
        if app.poll() is not None:
            raise RuntimeError('두 호스트 확인 중 Tauri 창이 닫혔습니다.')
        notify(expo=f'addNumbers(42,58) = 100 · 13 checks · {fingerprint}', stage='verified')
        code = app.wait()
        if code != 0:
            raise RuntimeError(f'검증 후 Tauri 앱이 비정상 종료되었습니다 ({code}).')
    finally:
        if app.poll() is None:
            app.terminate()
            app.wait(timeout=5)


if __name__ == '__main__':
    try:
        main(*sys.argv[1:])
    except Exception as exc:
        notify(error=str(exc))
        sys.exit(1)

import importlib.util
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch


spec = importlib.util.spec_from_file_location('rust_pair', Path(__file__).resolve().parents[1] / 'runner/rust_pair.py')
runner = importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)


@unittest.skipUnless(os.name == 'posix', 'Linux runner')
class CheckoutTest(unittest.TestCase):
    def test_uses_only_private_repository(self):
        with tempfile.TemporaryDirectory() as tmp, patch.dict(os.environ, {k: v for k, v in os.environ.items() if not k.startswith('GIT_')}, clear=True):
            base = Path(tmp).resolve()
            source = base / 'upstream'
            subprocess.run(['git', 'init', '-q', '--template=', source], check=True)
            subprocess.run(['git', '-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgSign=false', '-c', 'core.hooksPath=/dev/null', 'commit', '-qm', 'fixture', '--allow-empty'], cwd=source, check=True)
            revision = subprocess.check_output(['git', 'rev-parse', 'HEAD'], cwd=source, text=True).strip()
            foreign = base / 'not-the-cache'
            os.environ.update(GIT_DIR=str(foreign / '.git'), GIT_WORK_TREE=str(foreign), GIT_INDEX_FILE=str(foreign / 'index'))
            src = base / 'src'
            with patch.object(runner, 'REPO', source.as_uri()):
                runner.checkout(src, revision)
            self.assertEqual((src / '.git/HEAD').read_text().strip(), revision)
            self.assertFalse(foreign.exists())


if __name__ == '__main__':
    unittest.main()

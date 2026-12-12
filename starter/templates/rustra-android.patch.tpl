diff --git a/dist/cli/react-native-template-scripts.js b/dist/cli/react-native-template-scripts.js
--- a/dist/cli/react-native-template-scripts.js
+++ b/dist/cli/react-native-template-scripts.js
@@ -62,4 +62,5 @@
 fi
 
+cd "$(dirname "$MANIFEST_PATH")"
 for TARGET in $ABIS; do
   "$CARGO_BIN" ndk -t "$TARGET" build --manifest-path "$MANIFEST_PATH" \\
diff --git a/dist/cli/react-native-template-android.js b/dist/cli/react-native-template-android.js
--- a/dist/cli/react-native-template-android.js
+++ b/dist/cli/react-native-template-android.js
@@ -19,4 +19,8 @@
 def rustManifest = file(${JSON.stringify(`../${options.manifestFromModule}`)}).canonicalFile
 def rustLibsDir = file("src/main/cpp/libs")
+def rustTargets = ["x86_64": "x86_64-linux-android", "arm64-v8a": "aarch64-linux-android"]
+def requestedAbis = project.findProperty("reactNativeArchitectures")?.split(",")?.collect { it.trim() }
+def rustAbis = rustTargets.keySet().findAll { requestedAbis == null || requestedAbis.contains(it) }
+if (rustAbis.isEmpty()) throw new GradleException("Rustra requires x86_64 or arm64-v8a")
 
 abstract class UnikitExecOperations {
@@ -36,5 +40,5 @@
       arguments "-DANDROID_STL=c++_shared", "-DUNIKIT_ADAPTER_ROOT=$adapterRoot", "-DUNIKIT_GENERATED_ROOT=$generatedRoot", "-DUNIKIT_LIB_NAME=${options.rustLibrary}"
     }
-    ndk { abiFilters "x86_64", "arm64-v8a" }
+    ndk { abiFilters.addAll(rustAbis) }
   }
   externalNativeBuild.cmake.path = file("CMakeLists.txt")
@@ -47,9 +51,11 @@
   inputs.files(fileTree(rustManifest.parentFile) { include "**/*.rs", "**/Cargo.toml", "Cargo.lock"; exclude "target/**", "**/node_modules/**", "**/build/**" })
   inputs.property("profile", gradle.startParameter.taskNames.any { it.toLowerCase().contains("release") } ? "release" : "debug")
-  outputs.dir(rustLibsDir)
+  inputs.file("build-rust-android.sh")
+  inputs.property("abis", rustAbis)
+  outputs.files(rustAbis.collect { new File(rustLibsDir, "$it/lib${options.rustLibrary}.a") })
   outputs.cacheIf { true }
   doLast {
     def release = gradle.startParameter.taskNames.any { it.toLowerCase().contains("release") }
-    unikitExec.execOperations.exec { workingDir projectDir; environment "UNIKIT_PROFILE", release ? "release" : "debug"; commandLine "sh", "build-rust-android.sh" }
+    unikitExec.execOperations.exec { workingDir projectDir; environment "ANDROID_ABIS", rustAbis.collect { rustTargets[it] }.join(" "); environment "UNIKIT_PROFILE", release ? "release" : "debug"; commandLine "sh", "build-rust-android.sh" }
   }
 }

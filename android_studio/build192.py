#!/usr/bin/env python3
"""CP192: validate genuine Android APK output; refuse to manufacture APK bytes."""
from pathlib import Path
import hashlib,json,os,shutil,subprocess,sys,zipfile
P=Path(__file__).resolve().parent
A=P/'app/src/main/assets'
java=P/'app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java'
js=A/'source_game_cp192_ui.js'
html=A/'game_cp192.html'
manifest=P/'app/src/main/AndroidManifest.xml'
for file in (java,js,html,manifest):
 if not file.is_file():sys.exit(f'MISSING SOURCE: {file}')
if 'game_cp192.html' not in java.read_text() or 'source_game_cp192_ui.js' not in html.read_text():
 sys.exit('FAILED SOURCE ENTRYPOINT ASSERTION')
if 'org.finalfade1.wingassault.source' not in (P/'app/build.gradle').read_text():
 sys.exit('FAILED APP IDENTITY ASSERTION')
sdk=os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT')
platform=Path(sdk)/'platforms/android-35/android.jar' if sdk else None
gradle=shutil.which('gradle') or (str(P/'gradlew') if (P/'gradlew').is_file() else None)
status={'checkpoint':192,'java':shutil.which('java'),
 'gradle':gradle,'android_sdk_platform_35':bool(platform and platform.is_file()),
 'apk_compiled':False,'original_director7_fidelity_certified':False,
 'target_asset':'game_cp192.html','native_trace_export':'ACTION_CREATE_DOCUMENT'}
print(json.dumps(status,indent=2))
if '--build' not in sys.argv:
 print('READINESS ONLY. Use --build on a PC with Java 17, Gradle 8.9 and SDK 35.')
 sys.exit(0)
if not gradle or not platform or not platform.is_file():
 sys.exit('BUILD BLOCKED (no APK output): Gradle and Android SDK Platform 35 are required. See CP192_README.md / GitHub Actions instructions.')
subprocess.run([str(gradle),'--no-daemon',':app:assembleDebug'],cwd=P,check=True)
apk=P/'app/build/outputs/apk/debug/app-debug.apk'
if not apk.exists():sys.exit('FAILED: Android Gradle Plugin did not produce app-debug.apk')
with zipfile.ZipFile(apk) as z:
 bad=z.testzip()
 if bad:sys.exit(f'CORRUPT APK ENTRY: {bad}')
 names=set(z.namelist())
 needed={'AndroidManifest.xml','classes.dex','assets/game_cp192.html','assets/source_game_cp192_ui.js'}
 if not needed.issubset(names):sys.exit(f'BUILT APK IS MISSING: {needed-names}')
report={'status':'REAL_ANDROID_DEBUG_APK_BUILT_DEVICE_UNTESTED',
 'sha256':hashlib.sha256(apk.read_bytes()).hexdigest(),
 'apk':str(apk),'size_bytes':apk.stat().st_size,'required_entries_checked':sorted(needed)}
print(json.dumps(report,indent=2))
(P/'CP192_APK_BUILD_RESULT.json').write_text(json.dumps(report,indent=2)+'\n')

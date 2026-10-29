#!/usr/bin/env python3
"""Fail-closed real Android APK build handoff; no placeholder APK output."""
from pathlib import Path
import os,sys,shutil,subprocess,zipfile,json,hashlib
root=Path(__file__).resolve().parent
sdk=os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT')
platform=Path(sdk)/'platforms/android-35/android.jar' if sdk else None
gradle=root/'gradlew' if (root/'gradlew').is_file() else shutil.which('gradle')
status={'checkpoint':93,'sdk_platform_35':bool(platform and platform.is_file()),'gradle':str(gradle or 'UNAVAILABLE'),
'java':str(shutil.which('java') or 'UNAVAILABLE'),'android_package_compiled':False,
'original_director_runtime_verified':False}
print(json.dumps(status,indent=2))
if '--build' not in sys.argv:sys.exit(0)
if not platform or not platform.is_file() or not gradle:
 sys.exit('BLOCKED: Install Android SDK Platform 35 and Gradle 8.9 (or use Android Studio SDK Manager); then rerun build93.py --build')
cmd=[str(gradle),'--no-daemon',':app:assembleDebug']
subprocess.run(cmd,cwd=root,check=True)
p=root/'app/build/outputs/apk/debug/app-debug.apk'
if not p.is_file():sys.exit('FAILED: APK not generated')
with zipfile.ZipFile(p) as z:
 assert z.testzip() is None,'APK CRC failed'
 names=z.namelist();assert 'AndroidManifest.xml' in names and 'classes.dex' in names,'Missing manifest or dex'
print(json.dumps({'status':'DEBUG_APK_BUILT_NOT_DEVICE_CERTIFIED','apk':str(p),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()},indent=2))

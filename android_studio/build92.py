#!/usr/bin/env python3
"""Build gate for CP92 Android project. Does not manufacture a placeholder APK."""
from pathlib import Path
import os,sys,shutil,subprocess,zipfile,json
r=Path(__file__).resolve().parent
sdk=os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT')
gradle=shutil.which('gradle')
platform=Path(sdk)/'platforms'/'android-35'/'android.jar' if sdk else None
status={'checkpoint':92,'android_sdk':str(sdk or 'UNAVAILABLE'),'platform_android_35':bool(platform and platform.is_file()),
        'gradle':str(gradle or 'UNAVAILABLE'),'java':str(shutil.which('java') or 'UNAVAILABLE'),
        'apk_built':False,'original_gameplay_certified':False}
print(json.dumps(status,indent=2))
if '--build' not in sys.argv:sys.exit(0)
if not status['platform_android_35'] or not gradle:
 sys.exit('BLOCKED: install Android SDK platform 35 and Gradle compatible with AGP 8.7.3 (Gradle 8.9) on an Android Studio host.')
subprocess.run([gradle,'--no-daemon',':app:assembleDebug'],cwd=r,check=True)
p=r/'app/build/outputs/apk/debug/app-debug.apk'
if not p.is_file():sys.exit('BLOCKED: Gradle finished without app-debug.apk')
with zipfile.ZipFile(p) as z:
 assert z.testzip() is None,'APK CRC failure'
 assert 'AndroidManifest.xml' in z.namelist() and 'classes.dex' in z.namelist(),'APK missing manifest or DEX'
print('BUILT DEBUG APK:',p,'size:',p.stat().st_size,'bytes. NOT DEVICE CERTIFIED.')

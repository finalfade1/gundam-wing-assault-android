#!/usr/bin/env python3
"""Build CP191 from preserved native Android Studio project; no fake APKs."""
from pathlib import Path
import hashlib,json,os,shutil,subprocess,sys,zipfile
P=Path(__file__).resolve().parent
sdk=os.environ.get('ANDROID_HOME') or os.environ.get('ANDROID_SDK_ROOT')
gradle=(P/'gradlew') if (P/'gradlew').exists() else shutil.which('gradle')
platform=Path(sdk)/'platforms/android-35/android.jar' if sdk else None
status={'checkpoint':191,'sdk_platform_35':bool(platform and platform.is_file()),
        'gradle':str(gradle or 'UNAVAILABLE'),'java':str(shutil.which('java') or 'UNAVAILABLE'),
        'apk_compiled':False,'native_director_7_fidelity_certified':False,
        'target_app':'game_cp191.html', 'research_compatibility_explicit':True}
print(json.dumps(status,indent=2))
if '--build' not in sys.argv:sys.exit(0)
if not status['sdk_platform_35'] or not gradle:
 sys.exit('BLOCKED (no APK generated): Install Android Studio, Platform 35 and Gradle 8.9; open android_studio/ and Build APK(s).')
subprocess.run([str(gradle),'--no-daemon',':app:assembleDebug'],cwd=P,check=True)
apk=P/'app/build/outputs/apk/debug/app-debug.apk'
if not apk.is_file():sys.exit('FAILED: assembleDebug returned no APK')
with zipfile.ZipFile(apk) as z:
 assert z.testzip() is None and {'AndroidManifest.xml','classes.dex'}.issubset(set(z.namelist()))
 print(json.dumps({'status':'APK_DEBUG_BUILT_DEVICE_UNTESTED','path':str(apk),'bytes':apk.stat().st_size,
  'sha256':hashlib.sha256(apk.read_bytes()).hexdigest()},indent=2))

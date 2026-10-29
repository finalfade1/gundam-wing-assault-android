from pathlib import Path
from xml.etree import ElementTree
import subprocess, tempfile
import yaml
root=Path(__file__).resolve().parents[1]
prj=root/'android_studio'
java=prj/'app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java'
xml=ElementTree.parse(prj/'app/src/main/AndroidManifest.xml').getroot()
android='{http://schemas.android.com/apk/res/android}'
assert not xml.findall('uses-permission'),'No Android permissions expected for offline research port'
app=xml.find('application');assert app is not None
assert app.get(android+'usesCleartextTraffic')=='false'
activity=app.find('activity');assert activity.get(android+'name')=='.MainActivity'
assert activity.get(android+'exported')=='true'
assert 'screenSize' in activity.get(android+'configChanges','')
code=(prj/'app/build.gradle').read_text()
assert "applicationId 'org.finalfade1.wingassault.source'" in code
assert 'versionCode 192' in code and 'compileSdk 35' in code and 'targetSdk 35' in code
assert "version '8.7.3'" in (prj/'build.gradle').read_text()
for f,loc in ((prj/'.github/workflows/cp192-debug-apk.yml',''),
    (root/'.github/workflows/cp192-full-debug-apk.yml','android_studio/')):
    d=yaml.safe_load(f.read_text());assert 'android-debug' in d['jobs']
    steps=d['jobs']['android-debug']['steps']
    assert any('8.9' == str(x.get('with',{}).get('gradle-version')) for x in steps)
    assert any('17' == str(x.get('with',{}).get('java-version')) for x in steps)
    cmd='\n'.join(str(x.get('run','')) for x in steps)
    assert f'python {loc}build192.py --build' in cmd
    assert f'{loc}app/build/outputs/apk/debug/app-debug.apk' in f.read_text()
with tempfile.TemporaryDirectory(prefix='cp192_java_parse_') as tmp:
    parser=prj.parent/'tools/java_check/ParseJavaCP192.java'
    r=subprocess.run(['javac','-d',tmp,str(parser)],capture_output=True,text=True)
    assert r.returncode==0,r.stderr
    r=subprocess.run(['java','-cp',tmp,'ParseJavaCP192',str(java)],capture_output=True,text=True)
    assert r.returncode==0,r.stderr
    print(r.stdout.strip())
print('PASS CP192: Offline Android manifest, Gradle config, 2 cloud build workflow targets')

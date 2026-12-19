"""Synthetic-only CI validator tests: no pretend APK or real device claims."""
import importlib.util
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile

SRC=Path(__file__).resolve().parents[1]/'android_studio'/'validate_cp202_apk.py'
spec=importlib.util.spec_from_file_location('ci_validator',str(SRC))
mod=importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

class CP202APKValidationTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.path=Path(self.tmp.name)
        self.assets=self.path/'assets'
        self.assets.mkdir()
        for name in mod.REQUIRED_ASSETS:
            (self.assets/name).parent.mkdir(parents=True,exist_ok=True)
            (self.assets/name).write_text('test:'+name)

    def write_mock_apk(self, omit=None, stale=None):
        apk=self.path/'synthetic-test-only.apk'
        with ZipFile(apk,'w') as z:
            for name in ['AndroidManifest.xml','classes.dex']:
                if name!=omit: z.writestr(name,'mock data')
            for name in mod.REQUIRED_ASSETS:
                if 'assets/'+name != omit:
                    z.writestr('assets/'+name, 'stale bytes' if name==stale else (self.assets/name).read_bytes())
        return apk

    def test_structural_acceptance_only(self):
        r=mod.validate_apk(self.write_mock_apk(),self.assets)
        self.assertFalse(r['android_device_playtest_passed'])
        self.assertFalse(r['native_director7_fidelity_certified'])

    def test_missing_asset_fails_closed(self):
        with self.assertRaisesRegex(ValueError,'MISSING COMPILED APK CONTENT'):
            mod.validate_apk(self.write_mock_apk(omit='assets/wing_app202.js'),self.assets)

    def test_missing_ending_cast_fails_closed(self):
        with self.assertRaisesRegex(ValueError,"MISSING COMPILED APK CONTENT"):
            mod.validate_apk(self.write_mock_apk(omit="assets/assets/m148_mtw.png"),self.assets)

    def test_stale_asset_fails_closed(self):
        with self.assertRaisesRegex(ValueError,'STALE/MODIFIED APK ASSET'):
            mod.validate_apk(self.write_mock_apk(stale='game_cp202.html'),self.assets)

    def test_missing_dex_fails_closed(self):
        with self.assertRaisesRegex(ValueError,'MISSING COMPILED APK CONTENT'):
            mod.validate_apk(self.write_mock_apk(omit='classes.dex'),self.assets)

    def test_corrupt_zip_fails_closed(self):
        p=self.path/'broken.apk';p.write_bytes(b'not-a-valid-apk')
        with self.assertRaisesRegex(ValueError,'NOT A VALID APK ZIP'):
            mod.validate_apk(p,self.assets)

if __name__=='__main__': unittest.main()

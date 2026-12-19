import subprocess,sys,hashlib,json,pathlib
r=pathlib.Path(__file__).resolve().parents[1];p=pathlib.Path(__file__).parent
for n,expected in [('reference/Auway_FG-Y-Gundam-Wing-Assault_original.dir','1e57d24c060a24f6bc981eaa72e28b693dd325d858ee4792ec10f6a615101f2c'),('reference/Auway_FG-Y-Gundam-Wing-Assault_original.dcr','7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa')]:
 assert hashlib.sha256((r/n).read_bytes()).hexdigest()==expected,n
checks=[['python',str(r/'audit201.py')],['node',str(p/'test_cp202.js')],['node',str(p/'test_cp202_app_boot.js')],['python',str(p/'test_evidence_tools.py')],['node','--check',str(r/'android_studio/app/src/main/assets/wing_app202.js')],['node','--check',str(r/'android_studio/app/src/main/assets/wing_callback_witness202.js')]]
checks.insert(0, ['node', str(r / 'tests' / 'continue-fight.cjs')])
checks.insert(0, ['node', str(r / 'tests' / 'battle-display.cjs')])
checks.insert(0, ['node', str(p / 'title204.cjs')])
checks.insert(0, ['node', str(p / 'battle205.cjs')])
checks.insert(0, ["node", str(p / "battle205.cjs"), "--ending"])
for args in checks:
 print('$',' '.join(args),flush=True);z=subprocess.run(args,cwd=r,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True);print(z.stdout[-1700:]);assert z.returncode==0,('FAILED',args)
assert 'game_cp202.html' in (r/'android_studio/app/src/main/java/org/finalfade1/wingassault/source/MainActivity.java').read_text()
print('PASS CP202: inherited CP201 + new event witness/Flash evidence tests; original .dir/.dcr unchanged; no native Director 7 runtime tested.')

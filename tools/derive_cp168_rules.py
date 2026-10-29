#!/usr/bin/env python3
"""Recover static battle assets/identities from previously decompiled Lingo.

No guessed semantics: construction halts when expected original clauses change.
CP168 runtime delegates existing numeric FindWinner math to CP85/CP167.
"""
import hashlib, json, re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
S=ROOT/'original_lingo'/'Scripts'
A=ROOT/'android_studio/app/src/main/assets'
FILES={'movie':'MovieScript 1 - Start Script.ls',
       'init':'BehaviorScript 7 - BATTLEINIT.ls',
       'weapon':'BehaviorScript 15 - WeaponButtonScript.ls',
       'tie':'BehaviorScript 24 - Tie Tester.ls',
       'attack':'BehaviorScript 16 - AttackScript.ls',
       'attack_button':'BehaviorScript 17 - AttackButtonScript.ls',
       'retreat':'BehaviorScript 18 - Back to the grid Script.ls',
       'continue':'BehaviorScript 19 - Continue Fight script.ls'}
T={key:(S/value).read_text('utf-8-sig') for key,value in FILES.items()}

def requires(key, strings):
 for value in strings:
  if value not in T[key]:raise ValueError(f'{key}: required recovered operation absent: {value}')

requires('movie',['on Battle','on FindWinner me','winner = "bot"','winner = "tie"',
                  'FindWinner()','setAt(gArmorList, gBattleGun - 90, NewGunScore)',
                  'setAt(gArmorList, gBattleBot - 90, NewBotScore)',
                  'sendSprite(51, #BattleOver)', 'gTurn = gTurn * -1'])
requires('weapon',['on mouseDown me','gGundamWeapon = member(the memberNum of sprite sprt).name',
                   'r = random(3)','gBotWeapon = "LASER"','gBotWeapon = "SWORD"',
                   'gBotWeapon = "GUN"','go(the frame + 1)'])
requires('tie',['GundamAttack = "Defend"','FindWinner()','go("winner")'])
requires('attack',['pTimer > 20','Battle()', 'GundamAttack = "NONE"'])
requires('attack_button',['GundamAttack = member(the memberNum of sprite sprt).name','Battle()'])
requires('retreat',['go("GridPlay")','updateStage()','go("GundamWin")','go("BotWin")'])
requires('continue',['go("WeaponSelect")','gTurn = gTurn * -1','go(the frame + 1)'])

# Derive character labels directly from BATTLEINIT, guarding source spelling.
init=T['init']
pilot=dict(re.findall(r'if nme = "([A-Z ]+)" then\s*RealName = "([A-Z]+)"',init))
if len(pilot)!=5:raise ValueError(f'Expected 5 original pilot mappings, got {pilot}')
doll_a=[int(x) for x in re.findall(r'gBattleBot = (\d+)',re.search(r'if \(gBattleBot = 98\).*?end if',init,re.S).group())]
doll_b=[int(x) for x in re.findall(r'gBattleBot = (\d+)',re.search(r'if \(gBattleBot = 96\).*?end if',init,re.S).group())]
if sorted(doll_a+doll_b+[105])!=list(range(96,107)):raise ValueError('Original doll sprite types incomplete')

# Original SPECIAL weapon artwork is pulled from conditions, not guessed.
w=T['weapon']
specials=[]
for unit,weapon,sprite_name in re.findall(
    r'if \(nme = "([A-Z ]+)"\) and \(g(?:Gundam|Bot)Weapon = "([A-Za-z]+)"\) then\s*set the member of sprite [56] to "([^"]+)"',w):
 specials.append({'unit':unit,'weapon':weapon.upper(),'cast_member':sprite_name})
if len(specials)!=6:raise ValueError(f'Expected 6 source-specific weapon artwork cases; found {specials}')

data={'checkpoint':168,'source_type':'decompiled Director Lingo from original game',
 'original_dcr_sha256':'7f2b439d1956b465016b62f6d95e083ed21dc322cb1b90ca3230e5ad9b7b63aa',
 'scripts':{key:{'path':'original_lingo/Scripts/'+name,'sha256':hashlib.sha256((S/name).read_bytes()).hexdigest()}
            for key,name in FILES.items()},
 'pilot_by_unit':pilot,
 'bot_sprite_art':{'BATTLEDOLL 2 BIG':doll_a,'BATTLEDOLL BIG':doll_b,'TALLGEESE BIG':[105]},
 'special_weapon_art':specials,
 'random3':{'1':'LASER','2':'SWORD','3':'GUN'},
 'unverified':['Original Director7 scheduling / automatic score advancement',
               'Director random(3) internal RNG state',
               'Native palette/ink film-loop rendering and audio timing',
               'Screen output and Android hardware parity']}
js='/* CP168 source-extracted static data, verified against original .ls files. */\nwindow.WING_COMBAT_RULES_CP168=Object.freeze('+json.dumps(data,separators=(',',':'))+');\n'
(A/'combat_rules_cp168.js').write_text(js)
(ROOT/'CP168_RECOVERED_SOURCE_RULES.json').write_text(json.dumps(data,indent=2)+'\n')
print('CP168: extracted battle source rules, original file fingerprints, pilots, enemy graphics and weapon overrides.')

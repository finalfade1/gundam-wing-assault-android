global gGundamList, gBattleGun, gBattleBot

on new me
  nme = getAt(gGundamList, gBattleGun - 90)
  RealName = EMPTY
  if nme = "WING GUNDAM" then
    RealName = "HEERO"
  end if
  if nme = "DEATH SCYTHE" then
    RealName = "DUO"
  end if
  if nme = "HEAVY ARMS" then
    RealName = "TROWA"
  end if
  if nme = "SANDROCK" then
    RealName = "QUATRE"
  end if
  if nme = "SHENLONG" then
    RealName = "CHANG"
  end if
  set the member of sprite 26 to RealName
  nmeBig = nme && "big"
  set the member of sprite 3 to nmeBig
  put RealName into member "PilotName"
  if (gBattleBot = 98) or (gBattleBot = 99) or (gBattleBot = 100) or (gBattleBot = 104) or (gBattleBot = 106) then
    nmeBig = "BATTLEDOLL 2 BIG"
  end if
  if (gBattleBot = 96) or (gBattleBot = 97) or (gBattleBot = 101) or (gBattleBot = 102) or (gBattleBot = 103) then
    nmeBig = "BATTLEDOLL BIG"
  end if
  if gBattleBot = 105 then
    nmeBig = "TALLGEESE BIG"
  end if
  set the member of sprite 4 to nmeBig
  showAll()
end

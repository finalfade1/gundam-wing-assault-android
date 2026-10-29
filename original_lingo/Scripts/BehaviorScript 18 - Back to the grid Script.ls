global PreBattlePos, BotToGoBack, gBattleGun, gBattleBot, gArmorList, gTurn

on exitFrame
  go("GridPlay")
  updateStage()
  if (BotToGoBack = gBattleGun) and (getAt(gArmorList, gBattleBot - 90) > 0) then
    sendSprite(BotToGoBack, #startmoving, PreBattlePos)
  end if
  if (BotToGoBack = gBattleBot) and (getAt(gArmorList, gBattleGun - 90) > 0) then
    sendSprite(BotToGoBack, #startmoving, PreBattlePos)
  end if
  if (getAt(gArmorList, gBattleGun - 90) <= 0) or (getAt(gArmorList, gBattleBot - 90) <= 0) then
    if gTurn = -1 then
      Ozmove()
    end if
  end if
  x = 0
  repeat with i = 6 to 16
    if getAt(gArmorList, i) > 0 then
      x = 1
    end if
  end repeat
  if x = 0 then
    go("GundamWin")
  end if
  x = 0
  repeat with i = 1 to 5
    if getAt(gArmorList, i) > 0 then
      x = 1
    end if
  end repeat
  if x = 0 then
    go("BotWin")
  end if
end

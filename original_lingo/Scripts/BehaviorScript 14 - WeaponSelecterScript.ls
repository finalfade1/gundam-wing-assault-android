global gArmorList, gBattleGun, gBattleBot

on new me
  GunScore = getAt(gArmorList, gBattleGun - 90)
  BotScore = getAt(gArmorList, gBattleBot - 90)
  repeat with i = 0 to 5
    if GunScore <= i then
      sprite(i + 33).visible = 0
    end if
    if BotScore <= i then
      sprite(i + 39).visible = 0
    end if
  end repeat
end

on exitFrame
  sendAllSprites(#doyourthing)
  go(the frame)
end

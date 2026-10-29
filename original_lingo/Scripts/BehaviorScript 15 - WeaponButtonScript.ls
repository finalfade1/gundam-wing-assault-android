property sprt, opacity, DIRECTION
global gGundamWeapon, gBotWeapon, gGundamList, gBattleGun, gBattleBot

on new me
  opacity = 0
  sprt = me.spriteNum
  set the blend of sprite sprt to opacity
  DIRECTION = 0
  gGundamWeapon = EMPTY
  gBotWeapon = EMPTY
end

on mouseEnter me
  DIRECTION = 20
end

on mouseLeave me
  DIRECTION = -20
end

on doyourthing me
  opacity = opacity + DIRECTION
  if opacity > 100 then
    opacity = 100
  end if
  if opacity < 0 then
    opacity = 0
  end if
  set the blend of sprite sprt to opacity
end

on mouseDown me
  puppetSound(2, "click.aif ")
  gGundamWeapon = member(the memberNum of sprite sprt).name
  r = random(3)
  if r = 1 then
    gBotWeapon = "LASER"
  end if
  if r = 2 then
    gBotWeapon = "SWORD"
  end if
  if r = 3 then
    gBotWeapon = "GUN"
  end if
  put gGundamWeapon into member "GundamSlider"
  put gBotWeapon into member "BotSlider"
  set the member of sprite 5 to gGundamWeapon
  set the member of sprite 6 to gBotWeapon
  nme = getAt(gGundamList, gBattleGun - 90)
  if (nme = "DEATH SCYTHE") and (gGundamWeapon = "sword") then
    set the member of sprite 5 to "DEATH SCYTHE SWORD"
  end if
  if (nme = "SANDROCK") and (gGundamWeapon = "sword") then
    set the member of sprite 5 to "SANDROCK SWORD"
  end if
  if (nme = "SHENLONG") and (gGundamWeapon = "sword") then
    set the member of sprite 5 to "SHENLONG SWORD"
  end if
  if (nme = "HEAVY ARMS") and (gGundamWeapon = "GUN") then
    set the member of sprite 5 to "HEAVYARMS Gun"
  end if
  if (nme = "WING GUNDAM") and (gGundamWeapon = "LASER") then
    set the member of sprite 5 to "WING GUNDAM LASER"
  end if
  nme = getAt(gGundamList, gBattleBot - 90)
  if (nme = "TALLGEESE") and (gBotWeapon = "gun") then
    set the member of sprite 6 to "TALLGEESE Gun"
  end if
  sprite(5).visible = 1
  sprite(6).visible = 1
  go(the frame + 1)
end

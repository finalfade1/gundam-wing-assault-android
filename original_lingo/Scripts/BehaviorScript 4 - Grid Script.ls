property sprt
global gSelGundam, gTurn

on new me
  sprt = me.spriteNum
  state = 0
  sprite(sprt).locZ = 3
end

on mouseEnter me
  if the memberNum of sprite sprt = the number of member "Grid4" then
    if soundBusy(2) = 0 then
      puppetSound(3, "HexRoll")
    end if
    set the member of sprite the currentSpriteNum to member("Grid2")
    cursor(280)
  end if
  if the memberNum of sprite sprt = the number of member "Grid6" then
    cursor(258)
  end if
end

on mouseLeave me
  if the memberNum of sprite sprt = the number of member "Grid2" then
    puppetSound(3, "silence")
    set the member of sprite the currentSpriteNum to member("Grid4")
    cursor(0)
  end if
end

on mouseDown me
  if sprt = 32 then
    exit
  end if
  puppetSound(3, "silence")
  puppetSound(2, "click.aif ")
  if gTurn = -1 then
    exit
  end if
  if the memberNum of sprite sprt = the number of member "Grid1" then
    exit
  end if
  if the memberNum of sprite sprt = the number of member "Grid5" then
    exit
  end if
  sendSprite(gSelGundam, #startmoving, sprt)
end

on mouseUp me
  if the member of sprite sprt = the number of member "Grid2" then
    set the member of sprite the currentSpriteNum to member("Grid5")
  end if
end

on doyourthing me
  if rollOver(sprt) = 1 then
    mouseEnter()
  end if
  if rollOver(sprt) = 0 then
    mouseLeave()
  end if
end

property opacity, sprt, DIRECTION, state, Cycle
global gStratCycle, BotToGoBack, gBattleBot, gTurn

on new me
  state = 0
  Cycle = 0
  sprt = me.spriteNum
  opacity = 0
  DIRECTION = 0
end

on exitFrame me
  opacity = opacity + DIRECTION
  if opacity > 100 then
    opacity = 100
  end if
  if opacity < 0 then
    opacity = 0
  end if
  set the blend of sprite sprt to opacity
  if state = 1 then
    Cycle = Cycle + 1
    if Cycle > 30 then
      mouseDown()
    end if
  end if
end

on mouseEnter me
  DIRECTION = 10
  cursor(280)
end

on mouseLeave me
  DIRECTION = -10
  cursor(-1)
end

on mouseDown me
  puppetSound(2, "click.aif ")
  cursor(-1)
  if the memberNum of sprite sprt = the number of member "Checkbox2" then
    go("WeaponSelect")
  end if
  if the memberNum of sprite sprt = the number of member "Checkbox3" then
    if BotToGoBack = gBattleBot then
      gStratCycle = gStratCycle - 1
    end if
    gTurn = gTurn * -1
    go(the frame + 1)
  end if
end

on BattleOver me
  state = 1
  Cycle = 0
end

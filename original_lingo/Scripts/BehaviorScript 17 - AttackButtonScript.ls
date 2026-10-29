property sprt, opacity, DIRECTION
global GundamAttack, BotAttack

on new me
  opacity = 0
  sprt = me.spriteNum
  set the blend of sprite sprt to opacity
  DIRECTION = 0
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
  GundamAttack = member(the memberNum of sprite sprt).name
  Battle()
end

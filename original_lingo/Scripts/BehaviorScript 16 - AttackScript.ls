property pTimer
global GundamAttack, BotAttack

on new me
  pTimer = 0
  GundamAttack = "NONE"
end

on exitFrame
  timeit()
  sendAllSprites(#doyourthing)
  go(the frame)
end

on timeit me
  pTimer = pTimer + 1
  if pTimer > 20 then
    Battle()
  end if
end

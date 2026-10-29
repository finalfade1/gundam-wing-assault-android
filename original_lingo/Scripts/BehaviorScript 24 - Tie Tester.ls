global gGundamWeapon, gBotWeapon, GundamAttack

on exitFrame
  if gGundamWeapon = gBotWeapon then
    GundamAttack = "Defend"
    FindWinner()
    go("winner")
  end if
end

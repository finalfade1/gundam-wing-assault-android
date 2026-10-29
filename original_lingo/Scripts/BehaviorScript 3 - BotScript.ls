property PossibleL, sprt, state, grid, h1, h2, v1, v2, DISTANCE, speed, MOVECYCLE
global gGundamList, gArmorList, gGridList, gSelGundam, gBattleGun, gBattleBot, gTurn, MovieState, PreBattlePos, BotToGoBack

on new me
  sprt = me.spriteNum
  state = 0
  sprite(sprt).visible = 1
  if MovieState = 1 then
    set the loc of sprite sprt to the loc of sprite getAt(gGridList, sprt - 90)
    if getAt(gArmorList, sprt - 90) < 1 then
      sprite(sprt).visible = 0
    end if
    if sprite(sprt).visible = 1 then
      grid = FindGrid(sprt)
    end if
  end if
  sprite(sprt).locZ = the locV of sprite sprt
end

on doyourthing me
  if sprite(sprt).visible = 0 then
    exit
  end if
  if state = 0 then
    nothing()
  end if
  if state = 1 then
    MOVEIT()
  end if
end

on mouseEnter me
  nme = getAt(gGundamList, sprt - 90)
  Armor = getAt(gArmorList, sprt - 90)
  put nme into member "GundamName"
  put "Armor rating:" & Armor into member "GundamStats"
  sprite(90).visible = 0
end

on mouseLeave me
  put EMPTY into member "GundamName"
  put EMPTY into member "GundamStats"
  sprite(90).visible = 1
end

on CheckGrid me
  if sprite(sprt).visible = 0 then
    exit
  end if
  sprite(sprt).locZ = the locV of sprite sprt
  grid = FindGrid(sprt)
  set the member of sprite grid to "grid6"
  if sprite(sprt).visible = 0 then
    set the member of sprite grid to "grid1"
  end if
end

on startmoving me, dest
  puppetSound(4, "BotMove")
  grid = FindGrid(sprt)
  if the memberNum of sprite grid <> the number of member "Grid7" then
    set the member of sprite grid to "grid1"
  end if
  PreBattlePos = grid
  set the member of sprite grid to "grid1"
  h1 = the locH of sprite sprt
  v1 = the locV of sprite sprt
  h2 = the locH of sprite dest
  v2 = the locV of sprite dest
  H = h1 - h2
  V = v1 - v2
  DISTANCE = sqrt(power(H, 2) + power(V, 2)) / 10
  MOVECYCLE = 0
  state = 1
end

on MOVEIT me
  MOVECYCLE = MOVECYCLE + 1
  if MOVECYCLE < DISTANCE then
    if DISTANCE <> 0 then
      p2 = float(MOVECYCLE) / DISTANCE
    end if
    p1 = 1.0 - p2
    H = (h1 * p1) + (h2 * p2)
    V = (v1 * p1) + (v2 * p2)
    set the locH of sprite sprt to H
    set the locV of sprite sprt to V
    sprite(sprt).locZ = the locV of sprite sprt
  else
    sendAllSprites(#CheckGrid)
    set the loc of sprite sprt to point(h2, v2)
    state = 0
    set the member of sprite grid to "Grid1"
    grid = FindGrid(sprt)
    setAt(gGridList, sprt - 90, grid)
    sprite(sprt).locZ = the locV of sprite sprt
    if grid = 32 then
      go("BotWin")
      exit
    end if
    gTurn = 1
    Checkforbattle()
  end if
end

on Checkforbattle me
  repeat with i = 1 to 5
    if (getAt(gGridList, i) = grid) and (sprite(i + 90).visible = 1) then
      gBattleGun = i + 90
      gBattleBot = sprt
      BotToGoBack = sprt
      cursor(-1)
      go(the frame + 1)
      exit
    end if
  end repeat
end

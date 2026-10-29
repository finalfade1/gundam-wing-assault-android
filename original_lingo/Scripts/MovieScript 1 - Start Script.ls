global gGundamList, gArmorList, gGridList, MovieState, gBattleGun, gBattleBot, gGundamWeapon, gBotWeapon, GundamAttack, BotAttack, gTurn, PreBattlePos, BotToGoBack, PossibleL, gStratagy, gStratCycle

on prepareMovie
  if isShocked() then
    tellStreamStatus(1)
  end if
end

on isShocked
  return the runMode contains "Plugin"
end

on streamStatus url, state, bytesSoFar, bytesTotal, error
  if float(bytesSoFar) = float(bytesTotal) then
    member("percentageLoaded").text = "100"
    tellStreamStatus(0)
    go(the frame + 1)
  else
    percentDone = integer(float(bytesSoFar) / float(bytesTotal) * 100)
    percentText = string(percentDone)
    member("percentageLoaded").text = percentText
  end if
end

on startMovie
  MovieState = 0
end

on startit
  showAll()
  gGundamList = ["WING GUNDAM", "DEATH SCYTHE", "HEAVY ARMS", "SANDROCK", "SHENLONG", "MOBILE DOLL ALPHA", "MOBILE DOLL BRAVO", "MOBILE DOLL CHARLIE", "MOBILE DOLL DELTA", "MOBILE DOLL ECHO", "MOBILE DOLL FOXTROT", "MOBILE DOLL GOLF", "MOBILE DOLL HOTEL", "MOBILE DOLL INDIA", "TALLGEESE", "MOBILE DOLL JUPITER"]
  gArmorList = [4, 4, 4, 4, 4, 3, 3, 4, 4, 4, 3, 3, 3, 4, 5, 4]
  gGridList = []
  repeat with g = 1 to 16
    grid = FindGrid(g + 90)
    append(gGridList, grid)
  end repeat
  MovieState = 1
  gTurn = 1
  PreBattlePos = 0
  BotToGoBack = 0
  PossibleL = [1, -1, -10, -9, 9, 10]
  Stratagy1 = [96, 21, 102, 59, 103, 68, 100, 47, 98, 28, 97, 29, 101, 48, 103, 58, 99, 37, 99, 36, 99, 35, 99, 34, 99, 33, 99, 32, 98, 37, 98, 36, 98, 35, 98, 34, 98, 33, 98, 32, 100, 37, 100, 36, 100, 35, 100, 34, 100, 33, 100, 32, 101, 38, 103, 48, 101, 37, 101, 36, 101, 35, 101, 34, 101, 33, 101, 32, 97, 38, 97, 37, 97, 36, 97, 35, 97, 34, 97, 33, 97, 32, 103, 38, 103, 37, 103, 36, 103, 35, 103, 34, 103, 33, 103, 32, 102, 58, 102, 48, 96, 20, 96, 29, 102, 38, 102, 37, 102, 36, 102, 35, 102, 34, 102, 33, 102, 32, 96, 38, 96, 37, 96, 36, 96, 35, 96, 34, 96, 33, 96, 32]
  Stratagy2 = [101, 57, 101, 56, 101, 55, 101, 54, 102, 59, 96, 21, 101, 44, 101, 34, 101, 33, 101, 32, 103, 68, 103, 58, 99, 37, 99, 36, 99, 35, 99, 34, 99, 33, 99, 32, 98, 38, 97, 29, 96, 20, 98, 37, 98, 36, 98, 35, 98, 34, 98, 33, 98, 32, 103, 57, 96, 19, 103, 56, 96, 18, 103, 55, 96, 17, 96, 16, 96, 15, 96, 14, 96, 23, 96, 32, 103, 54, 103, 53, 103, 52, 103, 42, 103, 32, 102, 58, 100, 38, 102, 48, 100, 37, 100, 36, 100, 35, 100, 34, 100, 33, 100, 32, 97, 28, 102, 47, 97, 27, 102, 46, 97, 26, 102, 45, 97, 35, 97, 34, 97, 33, 97, 32, 102, 35, 102, 34, 102, 33, 102, 32]
  Stratagy3 = [98, 28, 100, 47, 101, 48, 97, 29, 102, 58, 103, 68, 103, 59, 96, 20, 99, 37, 98, 27, 100, 46, 99, 36, 98, 26, 100, 45, 99, 35, 100, 44, 98, 25, 99, 34, 99, 33, 99, 32, 100, 43, 100, 42, 100, 32, 98, 24, 98, 23, 98, 32, 101, 38, 102, 48, 103, 58, 101, 37, 101, 36, 101, 35, 101, 34, 101, 33, 101, 32, 102, 38, 103, 48, 102, 37, 102, 36, 102, 35, 102, 34, 102, 33, 102, 32, 97, 38, 96, 29, 96, 28, 103, 47, 97, 37, 97, 36, 97, 35, 97, 34, 97, 33, 97, 32, 96, 27, 96, 26, 96, 25, 96, 24, 96, 23, 96, 32, 103, 46, 103, 45, 103, 54, 103, 63, 103, 62, 103, 52, 103, 42, 103, 32]
  Stratagy4 = [101, 57, 102, 67, 103, 77, 97, 19, 96, 10, 103, 76, 99, 37, 99, 36, 99, 35, 99, 34, 99, 33, 99, 32, 96, 9, 96, 8, 96, 7, 96, 6, 96, 5, 96, 14, 96, 23, 96, 32, 103, 75, 103, 74, 103, 73, 103, 72, 103, 71, 103, 61, 103, 51, 103, 41, 103, 32, 101, 47, 97, 28, 102, 57, 101, 46, 97, 27, 101, 36, 101, 35, 101, 34, 101, 33, 101, 32, 97, 36, 97, 35, 97, 34, 97, 33, 97, 32, 102, 47, 102, 37, 102, 36, 102, 35, 102, 34, 102, 33, 102, 32, 98, 38, 98, 37, 98, 36, 98, 35, 98, 34, 98, 33, 98, 32, 100, 38, 100, 37, 100, 36, 100, 35, 100, 34, 100, 33, 100, 32]
  Stratagy5 = [102, 59, 103, 68, 96, 21, 98, 28, 100, 47, 99, 37, 98, 27, 100, 46, 100, 55, 100, 64, 98, 17, 98, 7, 99, 36, 99, 35, 99, 34, 99, 33, 99, 32, 98, 6, 98, 5, 98, 14, 98, 23, 98, 32, 100, 63, 100, 62, 100, 52, 100, 42, 100, 32, 97, 29, 101, 48, 96, 20, 103, 58, 97, 38, 97, 37, 97, 36, 97, 35, 97, 34, 97, 33, 97, 32, 96, 29, 101, 38, 101, 37, 103, 48, 102, 58, 102, 57, 102, 47, 101, 36, 101, 35, 101, 34, 101, 33, 101, 32, 102, 37, 102, 36, 102, 35, 102, 34, 102, 33, 102, 32, 103, 38, 103, 37, 103, 36, 103, 35, 103, 34, 103, 33, 103, 32, 96, 38, 96, 37, 96, 36, 96, 35, 96, 34, 96, 33, 96, 32]
  Stratagy6 = [98, 28, 100, 47, 97, 29, 96, 20, 101, 48, 102, 58, 103, 77, 103, 76, 103, 75, 103, 74, 103, 73, 98, 27, 98, 26, 100, 46, 100, 45, 100, 44, 98, 25, 98, 24, 103, 72, 100, 43, 100, 33, 100, 32, 98, 33, 98, 32, 103, 62, 103, 52, 103, 42, 103, 32, 101, 47, 97, 28, 99, 37, 97, 27, 101, 46, 99, 36, 97, 26, 101, 45, 99, 35, 97, 25, 101, 44, 99, 34, 97, 24, 101, 43, 99, 33, 99, 32, 97, 23, 97, 32, 101, 42, 101, 32, 102, 57, 96, 19, 102, 56, 96, 18, 102, 55, 96, 17, 102, 54, 102, 53, 102, 52, 102, 42, 102, 32, 96, 16, 96, 15, 96, 14, 96, 23, 96, 32]
  Stratagy7 = [96, 10, 96, 9, 96, 8, 96, 7, 96, 6, 96, 5, 96, 14, 96, 23, 96, 32, 103, 77, 103, 76, 103, 75, 103, 74, 103, 73, 103, 72, 103, 62, 103, 52, 103, 42, 103, 32, 99, 37, 99, 36, 99, 35, 99, 34, 99, 33, 99, 32, 102, 67, 102, 57, 102, 47, 102, 37, 101, 57, 101, 56, 102, 36, 101, 55, 102, 35, 101, 54, 102, 44, 101, 53, 102, 43, 101, 52, 102, 42, 102, 32, 101, 42, 101, 32, 98, 38, 97, 29, 98, 37, 100, 38, 98, 36, 98, 35, 98, 34, 98, 33, 98, 32, 100, 37, 100, 36, 100, 35, 100, 34, 100, 33, 100, 32, 97, 38, 97, 37, 97, 36, 97, 35, 97, 34, 97, 33, 97, 32]
  r = random(7)
  if r = 1 then
    gStratagy = Stratagy1
  end if
  if r = 2 then
    gStratagy = Stratagy2
  end if
  if r = 3 then
    gStratagy = Stratagy3
  end if
  if r = 4 then
    gStratagy = Stratagy4
  end if
  if r = 5 then
    gStratagy = Stratagy5
  end if
  if r = 6 then
    gStratagy = Stratagy6
  end if
  if r = 7 then
    gStratagy = Stratagy7
  end if
  Botmove = 1
  gStratCycle = 0
end

on stopMovie
  repeat with i = 1 to 20
    erase(member(i, "Strobes"))
  end repeat
end

on showAll
  repeat with i = 1 to 120
    sprite(i).visible = 1
  end repeat
end

on FindGrid g
  p1 = the loc of sprite g
  repeat with i = 3 to 78
    p2 = the loc of sprite i
    if (abs(p1.locH - p2.locH) < 15) and (abs(p1.locV - p2.locV) < 15) then
      set the loc of sprite g to p2
      grid = i
      if g < 96 then
        set the member of sprite i to "grid5"
      end if
      if g >= 96 then
        set the member of sprite i to "grid7"
      end if
      return grid
      exit repeat
    end if
  end repeat
end

on Battle
  put GundamAttack into member "gundamSlider"
  put "ATTACK" into member "BotSlider"
  nme = getAt(gGundamList, gBattleGun - 90)
  if GundamAttack = "DEFEND" then
    set the member of sprite 5 to nme && "shield"
  end if
  FindWinner()
  go(the frame + 1)
end

on FindWinner me
  winner = "bot"
  if gGundamWeapon = gBotWeapon then
    winner = "tie"
  end if
  if (gGundamWeapon = "laser") and (gBotWeapon = "sword") then
    winner = "Gundam"
  end if
  if (gGundamWeapon = "gun") and (gBotWeapon = "laser") then
    winner = "Gundam"
  end if
  if (gGundamWeapon = "sword") and (gBotWeapon = "gun") then
    winner = "Gundam"
  end if
  if GundamAttack = "NONE" then
    winner = "bot"
  end if
  gundampoints = 0
  botpoints = 0
  if (winner = "gundam") and (GundamAttack = "DEFEND") then
    botpoints = 0
  end if
  if (winner = "gundam") and (GundamAttack = "ATTACK") then
    botpoints = -2
  end if
  if (winner = "bot") and (GundamAttack = "ATTACK") then
    gundampoints = -2
  end if
  if (winner = "bot") and (GundamAttack = "DEFEND") then
    gundampoints = -1
  end if
  if (winner = "bot") and (GundamAttack = "NONE") then
    gundampoints = -3
  end if
  if winner = "tie" then
    gundampoints = 0
    botpoints = 0
  end if
  PilotName = member("PilotName").text
  BotName = getAt(gGundamList, gBattleBot - 90)
  if BotName = "TALLGEESE" then
    BotName = "TREIZE"
  else
    BotName = "MOBILE DOLL"
  end if
  if winner = "tie" then
    put "This battle is a draw" into member "WinnerTxt"
  end if
  if winner = "bot" then
    put "The winner is" && BotName & "." && PilotName && "loses" && gundampoints * -1 && "points." into member "WinnerTxt"
  end if
  if winner = "gundam" then
    put "The winner is" && PilotName & "." && BotName && "loses" && botpoints * -1 && "points." into member "WinnerTxt"
  end if
  NewGunScore = getAt(gArmorList, gBattleGun - 90) + gundampoints
  NewBotScore = getAt(gArmorList, gBattleBot - 90) + botpoints
  setAt(gArmorList, gBattleGun - 90, NewGunScore)
  setAt(gArmorList, gBattleBot - 90, NewBotScore)
  if NewGunScore <= 0 then
    sprite(46).visible = 0
    sprite(48).visible = 0
    sprite(50).visible = 0
    set the member of sprite 5 to "Explosions2"
    put PilotName && "has been neutralized" into member "WinnerTxt"
    gTurn = gTurn * -1
    if gTurn = -1 then
      gStratCycle = gStratCycle + 1
    end if
    repeat with i = 46 to 51
      sprite(i).visible = 0
    end repeat
    sendSprite(51, #BattleOver)
  end if
  if NewBotScore <= 0 then
    sprite(46).visible = 0
    sprite(48).visible = 0
    sprite(50).visible = 0
    set the member of sprite 6 to "Explosions2"
    gTurn = gTurn * -1
    if gTurn = -1 then
      gStratCycle = gStratCycle + 1
    end if
    put BotName && "has been neutralized" into member "WinnerTxt"
    repeat with i = 46 to 51
      sprite(i).visible = 0
    end repeat
    sendSprite(51, #BattleOver)
  end if
  repeat with i = 0 to 5
    if NewGunScore <= i then
      sprite(i + 33).visible = 0
    end if
    if NewBotScore <= i then
      sprite(i + 39).visible = 0
    end if
  end repeat
end

on Ozmove me
  x = 0
  repeat with i = 96 to 106
    if sprite(i).visible = 1 then
      x = 1
    end if
  end repeat
  if x = 0 then
    go("GundamWin")
    exit
  end if
  if GuardStation() <> 0 then
    exit
  end if
  gStratCycle = gStratCycle + 1
  if (gStratCycle * 2) > count(gStratagy) then
    RandomGuardMove()
    exit
  end if
  Bot = getAt(gStratagy, (gStratCycle * 2) - 1)
  if sprite(Bot).visible = 0 then
    Ozmove()
    exit
  end if
  dest = getAt(gStratagy, (gStratCycle * 2) - 0)
  sendSprite(Bot, #startmoving, dest)
  turn = 1
end

on GuardStation me
  threatenedL = []
  repeat with i = 104 to 106
    GuardActive = sendSprite(i, #GuardGrids)
    if GuardActive <> 0 then
      append(threatenedL, GuardActive)
    end if
  end repeat
  if threatenedL = [] then
    if ReturnGuards() = 0 then
      return 0
    end if
    if ReturnGuards() = 1 then
      return 1
    end if
    exit
  end if
  c = count(threatenedL)
  r = random(c)
  Bot = getAt(threatenedL, r)
  sendSprite(Bot, #protect)
  return 1
  turn = 1
end

on ReturnGuards me
  if (sprite(105).visible = 1) and (FindGrid(105) <> 39) then
    sendSprite(105, #BackToSpot, 39)
    return 1
    exit
  end if
  if (sprite(104).visible = 1) and (FindGrid(104) <> 30) then
    sendSprite(104, #BackToSpot, 30)
    return 1
    exit
  end if
  if (sprite(106).visible = 1) and (FindGrid(106) <> 49) then
    sendSprite(106, #BackToSpot, 49)
    return 1
    exit
  end if
  return 0
end

on RandomGuardMove me
  GuardsLeftL = []
  repeat with i = 104 to 106
    if sprite(i).visible = 1 then
      append(GuardsLeftL, i)
    end if
  end repeat
  r = random(count(GuardsLeftL))
  g = getAt(GuardsLeftL, r)
  if g = 104 then
    dest = 29
  end if
  if g = 105 then
    dest = 38
  end if
  if g = 106 then
    dest = 48
  end if
  sendSprite(g, #startmoving, dest)
end

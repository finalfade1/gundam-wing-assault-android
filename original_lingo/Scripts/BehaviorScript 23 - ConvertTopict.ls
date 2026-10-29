global gStobeN

on new me
  gStobeN = 0
end

on exitFrame
  gStobeN = gStobeN + 1
  mem = new(#bitmap)
  member(mem).picture = (the stage).picture
  n = the number of castMembers of castLib "Strobes" + 1
  move(member(mem), member(gStobeN, "Strobes"))
end

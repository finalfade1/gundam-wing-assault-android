global gHitPntsList

on exitFrame
  sendAllSprites(#doyourthing)
  go(the frame)
  if gHitPntsList = [] then
    InitPointList()
  end if
end

global MovieState

on exitFrame
  if MovieState = 0 then
    startit()
  end if
  sendAllSprites(#doyourthing)
  go(the frame)
end

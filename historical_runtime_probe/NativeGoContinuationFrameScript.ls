-- Attach as a FRAME script to frame 2 in an independent, 4-frame Director 7 test movie.
-- Attach NativeGoContinuationSpriteBehavior.ls to sprite 5 across frames 2-4.
-- Compare emitted order against an original Lingo reconstruction, not against expectations.
on exitFrame
  put "CP202|exitFrame|frame=" & the frame & "|ticks=" & the ticks
  if the frame = 2 then
    put "CP202|BEFORE_NESTED_GO|frame=" & the frame & "|ticks=" & the ticks
    sendSprite(5, #cp202Jump)
    put "CP202|AFTER_NESTED_GO|frame=" & the frame & "|ticks=" & the ticks
    go the frame
  end if
end

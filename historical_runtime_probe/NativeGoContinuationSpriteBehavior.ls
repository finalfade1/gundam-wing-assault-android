-- Behavior on sprite channel 5, frames 2-4.
on cp202Jump me
  put "CP202|SPRITE_BEFORE_GO|frame=" & the frame & "|ticks=" & the ticks
  go to frame 3
  put "CP202|SPRITE_AFTER_GO|frame=" & the frame & "|ticks=" & the ticks
end

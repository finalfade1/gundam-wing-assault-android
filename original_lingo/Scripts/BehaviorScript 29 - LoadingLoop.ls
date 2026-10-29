on exitFrame
  if not isShocked() then
    go(the frame + 1)
  else
    go(the frame)
  end if
end

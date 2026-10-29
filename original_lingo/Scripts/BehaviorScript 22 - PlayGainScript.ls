global MovieState

on mouseUp
  MovieState = 0
  go("grid")
  cursor(-1)
end

on mouseEnter me
  cursor(280)
end

on mouseLeave me
  cursor(-1)
end

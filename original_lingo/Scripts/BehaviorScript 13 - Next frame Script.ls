on mouseDown
  puppetSound(2, "click.aif ")
end

on mouseUp
  go(the frame + 1)
  cursor(-1)
end

on mouseWithin me
  cursor(280)
end

on mouseLeave me
  cursor(-1)
end

on endSprite me
  cursor(-1)
end

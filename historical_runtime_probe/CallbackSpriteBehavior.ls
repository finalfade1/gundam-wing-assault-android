-- Paste as a BEHAVIOR attached to a sprite whose span covers test frames 1-4.
on beginSprite me
  put "CP202|beginSprite|frame=" & the frame & "|ticks=" & the ticks & "|sprite=" & me.spriteNum
end
on prepareFrame me
  put "CP202|spritePrepareFrame|frame=" & the frame & "|ticks=" & the ticks & "|sprite=" & me.spriteNum
end
on enterFrame me
  put "CP202|spriteEnterFrame|frame=" & the frame & "|ticks=" & the ticks & "|sprite=" & me.spriteNum
end
on exitFrame me
  put "CP202|spriteExitFrame|frame=" & the frame & "|ticks=" & the ticks & "|sprite=" & me.spriteNum
end
on endSprite me
  put "CP202|endSprite|frame=" & the frame & "|ticks=" & the ticks & "|sprite=" & me.spriteNum
end

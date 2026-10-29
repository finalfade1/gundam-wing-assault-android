property sprt
global StratagyL, ActiveBot

on new me
  sprt = me.spriteNum
  StratagyL = []
  ActiveBot = 0
end

on mouseDown me
  append(StratagyL, sprt)
  set the loc of sprite ActiveBot to the loc of sprite sprt
  ActiveBot = 0
end

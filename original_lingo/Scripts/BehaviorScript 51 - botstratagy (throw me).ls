property sprt
global StratagyL, ActiveBot

on new me
  sprt = me.spriteNum
  StratagyL = []
  ActiveBot = 0
end

on mouseDown me
  ActiveBot = sprt
  append(StratagyL, sprt)
end

on gotoit me
  ActiveBot = 0
end

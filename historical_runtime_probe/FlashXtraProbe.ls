-- Director 7 Message window, with a Flash Xtra sprite active in sprite channel 5.
-- Read-only: run each line individually. Do not use this script on the only original file.
put "CP202|FLASH|scaleMode=" & the scaleMode of sprite 5
put "CP202|FLASH|loop=" & the loop of sprite 5
put "CP202|FLASH|directToStage=" & the directToStage of sprite 5
put "CP202|FLASH|quality=" & the quality of sprite 5
-- Then, on separate duplicated movies, change exactly ONE property and Save As:
-- set the scaleMode of sprite 5 to #showAll
-- set the scaleMode of sprite 5 to #exactFit
-- set the scaleMode of sprite 5 to #noBorder
-- set the scaleMode of sprite 5 to #noScale
-- set the loop of sprite 5 to TRUE
-- set the loop of sprite 5 to FALSE
-- set the directToStage of sprite 5 to TRUE
-- set the directToStage of sprite 5 to FALSE
-- set the quality of sprite 5 to #high
-- set the quality of sprite 5 to #low

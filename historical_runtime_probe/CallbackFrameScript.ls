-- Paste as a FRAME script on frames 1 through 4 of an independent D7 test movie.
-- Normal pass: start, let it run, stop. For same-frame case uncomment go the frame
-- only after first testing with a short bounded repeat counter, to avoid endless play.
on prepareFrame
  put "CP202|prepareFrame|frame=" & the frame & "|ticks=" & the ticks
end
on enterFrame
  put "CP202|enterFrame|frame=" & the frame & "|ticks=" & the ticks
end
on exitFrame
  put "CP202|exitFrame|frame=" & the frame & "|ticks=" & the ticks
  -- FOR CONTROLLED LOOP TEST ONLY, do not un-comment in normal experiment:
  -- if the frame = 2 then go the frame
end

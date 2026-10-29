-- Paste as a MOVIE script in a separate Director 7 test movie.
-- Log to Director's Message window; no file I/O, no assumptions about native networking.
on prepareMovie
  put "CP202|prepareMovie|frame=" & the frame & "|ticks=" & the ticks
end
on startMovie
  put "CP202|startMovie|frame=" & the frame & "|ticks=" & the ticks
end
on stopMovie
  put "CP202|stopMovie|frame=" & the frame & "|ticks=" & the ticks
end

tell application "Terminal"
    set windowCount to count windows
    set output to ""
    repeat with i from 1 to windowCount
        set tabCount to count tabs of window i
        repeat with j from 1 to tabCount
            set output to output & "Window " & i & " Tab " & j & ":\n" & (get contents of tab j of window i) & "\n---\n"
        end repeat
    end repeat
    return output
end tell

-- Insert Clink's active inline autosuggestion when pressing Tab at the end
-- of the line; otherwise fall back to normal Tab completion.

_tabby_saved_tab_bindings = _tabby_saved_tab_bindings or {}

local function capture_tab_binding(keymap)
    local cmd, btype = rl.getbinding([[\t]], keymap)
    if btype == "function" and cmd and cmd ~= "" and not cmd:match('^"?luafunc:') then
        _tabby_saved_tab_bindings[keymap] = cmd
    elseif not _tabby_saved_tab_bindings[keymap] then
        _tabby_saved_tab_bindings[keymap] = (keymap == "emacs") and "old-menu-complete" or "complete"
    end
end

function tabby_tab_complete_or_suggest(rl_buffer)
    local last_cmd = rl.getlastcommand and rl.getlastcommand() or ""
    local is_cycling = (
        last_cmd == "old-menu-complete"
        or last_cmd == "old-menu-complete-backward"
        or last_cmd == "menu-complete"
        or last_cmd == "menu-complete-backward"
    )
    local at_end = (rl_buffer:getcursor() > rl_buffer:getlength())

    if not is_cycling and at_end and rl_buffer.hassuggestion and rl_buffer:hassuggestion() then
        rl_buffer:insertsuggestion()
        return
    end

    local editing_mode = rl.getvariable and rl.getvariable("editing-mode") or "emacs"
    local keymap = (editing_mode == "vi") and "vi-insert" or "emacs"
    local fallback = _tabby_saved_tab_bindings[keymap] or "complete"
    rl.invokecommand(fallback)
end

if rl.describemacro then
    rl.describemacro([[luafunc:tabby_tab_complete_or_suggest]], "Insert suggestion if available, otherwise complete")
end

if rl.setbinding and rl.getbinding then
    capture_tab_binding("emacs")
    capture_tab_binding("vi-insert")
    rl.setbinding([[\t]], [["luafunc:tabby_tab_complete_or_suggest"]], "emacs")
    rl.setbinding([[\t]], [["luafunc:tabby_tab_complete_or_suggest"]], "vi-insert")
end

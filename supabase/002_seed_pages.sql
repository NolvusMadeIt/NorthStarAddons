insert into public.site_pages(section,slug,title,summary,body,hero_image,icon,sort,grp) values
('nsui','unlock-mode','Unlock Mode','One command and every frame can be dragged, snapped and nudged into place. Nothing is saved until you say so.','Type `/nsui unlock`, use the button on the General page, or press its key binding. A grid covers the screen and every NorthStarUI frame gets a mover.

-   Drag a frame and it snaps to the screen centre and edges, to the edges and centres of other frames, and to the grid lines while the grid is shown. Guide lines show what it snapped to.
-   Click a mover to select it and nudge it with the arrow keys.
-   Right-click a mover for its own menu.
-   The bar at the top saves or throws away your changes: **Save & Exit** keeps them, **Exit** puts every frame back.
-   Combat pauses Unlock Mode, and it comes back when combat ends.

Frame positions are saved in your current profile. The grid and snapping preferences are shared by all your characters.','/img/modules/unlock-mode-4.jpg','/icons/unlock-mode.svg',0,'setup-and-looks'),
('nsui','click-to-edit','Click to Edit','Hover any frame to see its name, click it, and its settings open right there.','Type `/nsui edit` or press its key binding. Hover any NorthStarUI frame that has settings and it is outlined with its name. Click it and the settings window opens straight at that frame''s settings.

Only the outline over the hovered frame takes clicks, so the rest of your screen and the settings window keep working while it is on. Right-click, Escape or Exit leaves, and combat ends it.','/img/modules/click-to-edit-4.jpg','/icons/click-to-edit.svg',1,'setup-and-looks'),
('nsui','profiles-import-export','Profiles and sharing','Your whole UI in one profile, a profile per spec if you want one, and text strings to share it.','## Profiles

-   A profile holds your whole UI. Each character picks a profile.
-   Each specialization can be given its own profile, and it switches in automatically when you change spec.
-   Create, copy, rename, delete and reset profiles from the Profiles page or from chat (`/nsui profile`).

## Import and export

-   Export a whole profile, or just one module, as a text string.
-   A whole profile imports as a new profile; a single module''s string replaces just that module in your current profile.
-   Strings carry settings only. The importer reads plain data and never runs code, so a string can''t do anything but set settings.','/img/modules/profiles-import-export-4.jpg','/icons/profiles.svg',2,'setup-and-looks'),
('nsui','unit-frames','Unit frames','Player, target, target of target, focus, focus target, pet and boss frames, with cast bars, auras, class power, indicators, visibility rules and player aura bars.','NorthStarUI''s unit frames replace the game''s own with frames you control piece by piece. Each frame has its own page in the settings window, a live preview and a reset.

## Frames

-   **Player**, **Target**, **Target of Target**, **Focus**, **Focus Target** and **Pet**.
-   **Boss 1 to 5**, sharing one set of settings, with their own spacing and the direction they grow.
-   Each frame is the game''s own secure unit button: left-click targets and right-click opens the unit menu, in combat too.
-   Settings shared by all frames: number and percent decimals, an extra decimal on boss frames, and hide with no target, while mounted or in a vehicle.

## Health, power and text

-   Width, health bar height and scale per frame.
-   Health fill by class or reaction colour, your own colour, or a colour that changes with health left; an optional gradient and its direction, fill and background opacity, reverse or vertical fill, and smooth animation.
-   Power bar attached, detached (with its own width and position) or hidden, with its own text.
-   Text slots on the frame and an optional text bar, each showing what you pick: name, level, the unit''s target, health and power as numbers or percentages, or your own text built from tags such as `[name]` and `[perhp]`. Each has its own size, position and colour.
-   Level text in difficulty colour and an elite and rare marker.

## Borders and shape

-   Square or rounded corners, a border of any size and colour, and separate rare and elite border colours.
-   Border styles: solid, a soft glow or a soft shadow, plus any border from shared media.
-   Lines between the health, power and text bars that take the border''s colour.

## Absorbs and heals

-   Damage shields on the health bar, with texture, colour and opacity, and an option to show the part of a shield that goes past missing health.
-   Heal absorbs and incoming heals, each with its own colour and opacity.

## Portraits

-   A class icon or the unit''s portrait, attached to either side, detached, or drawn inside the health bar.
-   Size, offsets, square or circle shape, zoom, flip and opacity.

## Cast bars

-   A cast bar on every frame, attached above or below or placed freely.
-   Spell icon, spell name and time left, each with its own size, and reverse fill.
-   Separate colours for casts, channels, casts that can''t be interrupted, and interrupted casts. The game''s own cast bar can be hidden.

## Buffs and debuffs

-   Icons per frame, placed below or above (from the left or the right) or on the left or right side.
-   Which buffs: all, cast by me, ones you can cast, stealable or purgeable, big defensives. Which debuffs: all, cast by me, ones you can dispel, crowd control. Order by the game''s order, time left or name.
-   Icon size, how many are shown and how many per row, spacing, time left, stack count, cooldown swipe, border size and colour, icon zoom, marks on stealable buffs, debuff borders in the debuff''s type colour, and tooltips that can stay on in combat.

## Class power

-   Combo points, holy power, chi, soul shards, arcane charges, essence and runes, and the stacking buffs some specs build, as NorthStarUI''s own pips, as the game''s own class bar moved onto the frame, or not at all.
-   Above or below the frame, offsets, width, height and the gap between pips; fill colour by resource, class or your own colour, and the colour and opacity of empty pips.
-   Hide when empty; rune recharge as a fill and ready runes first (Death Knight); a scale for the game''s bar.

## Indicators

-   Small icons on the frames: raid marker, leader and assist, role, in combat, resting, PvP flag, ready check, out of phase, resurrect and summon, and quest boss.
-   Each one is switched on or off, sized and placed per frame on any of nine points, with offsets.

## Visibility

-   When each frame shows: always, only in combat, only out of combat, only in a group, only in a party, only in a raid, only when solo, only on mouseover, or never. This works in combat.
-   Extra hide rules: hide with no target, hide while mounted, hide in a vehicle.
-   Fade when idle: the frame rests see-through at a faded opacity you choose and comes back to full in combat, with a target or on mouseover.

## Player aura bars

-   Your timed buffs and debuffs as bars stacked above or below the player frame. Each bar has its icon, name, time left and stacks, and empties as the aura runs out.
-   Buffs: cast by me or all. Debuffs: all or ones you can dispel. A longest-aura limit, order by time left, the game''s order or name, and the most buff and debuff bars shown.
-   Width, bar height, spacing, offsets, separate buff and debuff colours, debuff icons in their type colour, and background opacity.

## Good to know

-   Every value the game keeps hidden during combat goes straight into the game''s own bars and text, so the frames stay error-free in combat on Retail 12.x.
-   On WoW Forever the class power and player aura bars read the values the old game gives plainly.','/img/modules/unit-frames-4.jpg','/icons/unit-frames.svg',103,'frames-and-bars'),
('nsui','action-bars','Action bars','Up to eight action bars of our own, plus the pet and stance bars, with secure paging, flyouts, fade rules and hover-to-bind keys.','Our own action bars: each is a secure header holding our own secure buttons, so the game''s protected buttons are never reused or tainted. Each bar has its own page under Action Bars; the main page switches the module on and holds what all bars share.

## Bars

-   Action Bar 1 to 8 on Retail; 1 to 5 on WoW Forever, where the extra bars don''t exist.
-   Pet bar and stance bar, our own secure buttons.
-   Per bar: show it, buttons and buttons per row (1 makes a column), button size, spacing, scale, the direction buttons run, and where new rows go.
-   Lock buttons: hold the pick-up key (Shift by default) to drag an action off a button.

## Show and fade

-   When a bar is on screen: always, in combat, out of combat, with a target, in a group, never, or your own macro condition. Works in combat.
-   Hide in pet battles; opacity; mouseover fading with a faded opacity, and full in combat.

## Button look and text

-   Border size and colour, icon crop, an accent glow that breathes round a button when its spell procs, and an own border colour for equipped items.
-   Key bindings, macro names and counts or charges on the buttons, each with its own text size and outline (none, thin or thick). Show empty buttons always, or only while you drag something.
-   Cooldown numbers and cooldown darkness; colour out of range, not enough power and unusable; loss of control effects on the buttons they block, in their own colour.

## Paging and flyouts

-   Action Bar 1 pages with stances and forms (Cat, Bear, Stealth, warrior stances) and with a modifier (Shift, Ctrl or Alt), to a page you pick. Paging runs in the secure environment, so it works in combat.
-   Spell flyouts (portals, pets, totems, Polymorph variants) open from our buttons in the direction you choose per bar, in combat too.
-   Use the game''s vehicle bar in vehicles, or let bar 1 show the vehicle''s actions.

## Game pieces and key binding

-   The leave-vehicle button, the game''s extra action and zone ability buttons, the micro menu and the bag bar move onto NorthStarUI movers, each shown always, on mouseover or hidden.
-   Hide the game''s action bars; turning the module off brings them back after a `/reload`.
-   Bind keys by hovering: hover one of our buttons and press a key (with Shift, Ctrl or Alt), a mouse button or the wheel. Right-click clears, Escape or Done finishes. Also `/nsuikb`, and it joins the game''s Quick Keybind mode so one session binds both.

## Good to know

-   On WoW Forever there are no spell flyouts, and the vehicle bar, leave-vehicle button, extra action and zone ability buttons aren''t offered, so those parts are left out there. Hide in pet battles is Retail only.
-   Hover-to-bind works out of combat only; it closes when combat starts.
-   Size and place changes wait until combat ends.','/img/modules/action-bars-4.jpg','/icons/action-bars.svg',104,'frames-and-bars'),
('nsui','party-and-raid-frames','Party and raid frames','Party and raid frames from the game''s secure group headers, with absorbs, dispel highlights, auras and icons, arranged by group, role or class.','Your party and raid frames. The game''s secure group headers make, place, sort and show the frames, so they work in combat and follow roster changes on their own.

## Party

-   Show party frames; width, height, spacing and the direction they stack in.
-   Sort by role (tanks, then healers, then damage), group order, name or class.
-   Show your own frame, and show the party frames (just yours) while not in a group.

## Raid

-   Arrange by group (one column per raid group), by role, by class, or as one grid.
-   Order inside each group or grid; the direction units grow and groups grow; group spacing and units per column.

## Look

-   Bar texture; health colour by class, green to red by health, your own colour, or dark with the missing health in class colour; background opacity.
-   Power bar height (0 hides it), and power on healers only.
-   Border size and colour; an accent edge round your target; a red edge for anyone with high threat.
-   Name size, name position and class-coloured names; health text as percent, missing or current.
-   Fade people out of range (about 40 yards), to a faded opacity you choose.

## Absorbs, dispels and auras

-   Shields, heal absorbs and incoming heals.
-   Dispel highlight coloured by the debuff''s type (magic, curse, disease or poison), only what you can dispel or anything anyone could, as an edge, a tint or both, with an optional debuff icon.
-   Debuffs (all, raid, dispellable, mine) and buffs (mine, raid, big defensives), with how many and their size.
-   Icons: role (the damage role icon can be hidden), leader and assist, raid marker, ready check, incoming resurrection and incoming summon.

## Testing and the game''s frames

-   Test mode shows sample party and raid frames so you can see the layout; it is not saved.
-   Hide the game''s party and raid frames and the game''s raid manager sidebar.','/img/modules/party-and-raid-frames-4.jpg','/icons/party-raid.svg',105,'frames-and-bars'),
('nsui','nameplates','Nameplates','Our own nameplates on the game''s plates: threat colours, target highlight, interrupt-aware cast bars, debuffs and enemy buffs.','Plates over enemies and friends. The game still makes, places and scales every nameplate and takes the clicks; we draw them.

## Enemy plates

-   Width, height, name size; health text inside the bar as percent, current, both or none; level coloured by how hard the enemy is for you; class colours for enemy players.

## Friendly plates

-   Friendly plates outside dungeons and raids, with their own width, height and name size; name only (no bar), and class colours for friendly players'' bars and names.

## Bars, colours and threat

-   Bar texture, background opacity, border size and colour; hostile, neutral and friendly colours (enemies nobody can tag for you are grey).
-   Colour by threat in combat, as a tank or as damage or healer (automatic from your specialization), with your own colours for all good, changing hands and trouble.
-   Highlight your target with an accent edge and a line under it, make your target''s plate bigger, and fade the other plates while you have a target.

## Cast bars and auras

-   Cast bar with spell icon, spell name and time left; separate colours for casts you can interrupt and casts you can''t, and a grey shield on the icon for casts that can''t be interrupted.
-   Debuffs above the name (mine, all or crowd control) and enemy buffs (all, dispellable or important), with how many and their size.
-   Raid marker and an elite and rare dragon beside the bar.

## The game''s nameplate settings

-   Show enemy plates, friendly players and friendly NPCs, always show plates, stack enemy plates, and the opacity of plates behind walls, all set from this page. Uninstall puts your old values back.

## Good to know

-   Plates of friends inside dungeons and raids stay the game''s own; the game doesn''t let addons change them.
-   Inside some fights the game hides threat; then the normal colours show.','/img/modules/nameplates-4.jpg','/icons/nameplates.svg',106,'frames-and-bars'),
('nsui','resource-bars','Resource bars','Your health, power, extra mana and class resource as bars near your character, with charged combo points, tick marks and show rules.','Four bars near your character, each with its own page: **Health Bar**, **Power Bar**, **Extra Mana Bar** and **Class Resource**.

## Class resources

-   Combo points (with charged points marked in their own colour), holy power, chi, soul shards, arcane charges, essence, runes (in the spec''s colour) and stagger (coloured by level).
-   Spec resources read from a buff or a spell count: Icicles, Maelstrom Weapon, Tip of the Spear, Soul Fragments and Devourer.
-   The extra mana bar shows for classes that keep mana under another power: druids in forms, shadow priests, elemental and enhancement shamans.

## Per bar

-   Show this bar and reset this bar; length, thickness, the gap between pips, vertical bars that fill from the bottom, and fill backwards.
-   Fill colour: class colour or by health left for health, power type colour for power, the resource''s colour for class resources, or your own colour. Empty pip strength.
-   Text: none, automatic, percent, current, current / max, both, or count for the class resource; text size and position.
-   Tick marks at percentages you type, for example 20, 35 for execute ranges.

## When they show and look

-   Show always, in combat, in combat or with a target, or never; opacity out of combat; hide while mounted (out of combat) or in vehicles.
-   Bar texture, smooth fill, border size and colour, background colour and opacity.

## Good to know

-   On WoW Forever only combo points are shown as the class resource (rogues, and druids in cat form).','/img/modules/resource-bars-4.jpg','/icons/resource-bars.svg',107,'frames-and-bars'),
('nsui','cooldown-manager','Cooldown manager','Skins the game''s Cooldown Manager: cropped icons with our border, key bindings on cooldown icons, flat buff bars, and placement in Unlock Mode.','Restyles the game''s 12.x Cooldown Manager. You pick which spells it tracks in the game''s own Cooldown Manager settings; here you set how it looks and where it sits. Each of the four viewers has its own page: **Essential Cooldowns**, **Utility Cooldowns**, **Buff Icons** and **Buff Bars**.

## Icon viewers

-   Square or wide cropped icons with our border (size and colour) and icon crop.
-   Icon width and height, icons per row, spacing, rows centred or lined up from the left or right, and where new rows go.
-   Cooldown number size; stack and charge count size and which corner they sit in; the key of the first action bar slot that holds the spell, with its own size.

## Buff bars

-   Bar width and height, where new bars go, bar texture, bar colour (class colour or your own), background opacity, and an end spark.
-   Name, time and stack count sizes, and text outline.

## All viewers

-   Skin each viewer on or off, reset a viewer, and opacity out of combat (full in combat).
-   Place with Unlock Mode: each viewer follows its NorthStarUI mover. Off leaves placing to the game''s Edit Mode.

## Good to know

-   WoW Forever has no Cooldown Manager, so the module does nothing there.
-   Turning a skin off brings back the game''s look after a /reload.
-   We never call the viewers'' own code or write onto their frames, so the game''s own handling of hidden combat values keeps working.','/img/modules/cooldown-manager-4.jpg','/icons/cooldown-manager.svg',108,'frames-and-bars'),
('nsui','aura-reminders','Aura reminders','Icons for what you are missing: your raid buff, buffs your group can give, flask, food, augment rune and weapon oil.','Icons for what you are missing, so you notice before the pull.

## Remind me about

-   **My raid buff**: the buff your class gives, when you don''t have it.
-   **Buffs my group can give**: a buff someone in your group can cast is missing on you.
-   **Flask**, **Food** (no Well Fed buff), **Augment rune** and **Weapon oil or stone** (no temporary enchant on your main-hand weapon).

## Display

-   Where: in dungeons and raids, or everywhere.
-   Icon size, glow (the glow style from Fonts, Colours & Glows) and a word under each icon.
-   Preview shows the icons now so you can place them in Unlock Mode.

## Good to know

-   On WoW Forever the Augment rune reminder isn''t offered.
-   The game hides buffs from addons in combat, in keys and in encounters. The checks run out of combat, and the icons hide while checks aren''t possible; anything that can''t be read counts as present, so a reminder never fires falsely.','/img/modules/aura-reminders-4.jpg','/icons/aura-reminders.svg',109,'frames-and-bars'),
('nsui','chat','Chat','The game''s chat windows in our look: flat panels, slim tabs, clickable web links, class-coloured names, timestamps, short channel names and a copy window.','Restyles the game''s chat windows. The game still sends and stores every message.

## Text

-   Font and font size (0 keeps each window''s own size), outline and text shadow.

## Window and tabs

-   A flat panel behind each chat window, with background colour and opacity and a thin border.
-   Move with NorthStarUI: place the main chat window in Unlock Mode and set its width and height here; off leaves it to the game''s Edit Mode.
-   Tab text size, an accent line under the open tab, and idle tabs that fade to an opacity you choose.
-   Input box under the window or above the tabs, and whether arrow keys move the cursor or step through sent messages.

## Messages

-   Clickable web links: addresses in chat become links; click one to copy it.
-   Class-coloured player names in every chat type.
-   Timestamps, and short channel names (number or letters).
-   Fade old messages after a time you choose; scrolling brings them back.

## Extras

-   A copy chat button at the window''s top right opens its lines as text you can copy.
-   Hide the chat menu, channel, voice and social buttons by the chat.

## Good to know

-   Chat text can be hidden from addons in combat and encounters; those lines are left exactly as the game wrote them.','/img/modules/chat-4.jpg','/icons/chat.svg',210,'interface'),
('nsui','bags','Bags','One window for all your bags and one for the bank and warband bank, on the game''s own item buttons, with item levels, quality edges, search, sort and junk selling.','One window for all your bags, and one for the bank with its Bank and Warband sides. Your keybinds and the game''s bag buttons open it as usual. It uses the game''s own item buttons, so clicks, dragging, tooltips and using items work as in the game''s bags.

## Layout

-   Columns, slot size, slot spacing and scale; place the windows in Unlock Mode.
-   Reagent bag on its own labelled rows under your other bags.

## Items

-   Item level on weapons and armour, in the item''s quality colour, with its own size; stack count size.
-   Quality edges from a quality you choose (common, uncommon, rare or epic and up), gold for quest items.
-   Dim junk, and the new item glow.

## Sorting, selling and window

-   Sort to the last bag, and new items to the first bag.
-   Sell junk automatically at a merchant, or use the Sell junk button in the bag window.
-   Background, background colour and opacity, border; your gold at the bottom right and free slots at the bottom left.
-   Search, and the game''s sort.

## Bank

-   Use the NorthStarUI bank for your bank and warband bank tabs, with its own column count.

## Good to know

-   On clients without the bank tab calls, the game''s bank window is used.','/img/modules/bags-4.jpg','/icons/bags.svg',211,'interface'),
('nsui','minimap','Minimap','A square or round minimap with our zone text, clock and coordinates, each of the game''s buttons kept or tucked away, and a drawer for addon minimap buttons.','The minimap in NorthStarUI''s look. The game keeps its minimap, so zooming, pings, tracking, mail and the difficulty flag still work.

## Map

-   Square or round, any size, placed in Unlock Mode.
-   Border on or off, border size, and border colour (accent, class or custom).

## Text

-   Zone name inside at the top, above the map or hidden, with its own size, and only on hover if you like.
-   Clock with its own size, 24-hour clock and realm or computer time. Left-click it for the calendar, right-click for the alarm and stopwatch.
-   Coordinates with their own size and decimals.

## Game buttons

-   Each can stay or be tucked away: mail and crafting orders, instance difficulty, tracking, calendar, expansion summary, the addon list, and the zoom buttons (off: zoom with the mouse wheel).

## Button drawer

-   Addon minimap buttons (LibDBIcon ones and other named buttons) are gathered into a grid that opens from a small button on a corner of the minimap.
-   Drawer corner, columns, button size, close when the mouse leaves, and which buttons show.
-   NorthStarUI''s own button can go in the drawer or stay on the minimap edge where you drag it.
-   Find buttons looks for addon buttons again, for addons loaded late.','/img/modules/minimap-4.jpg','/icons/minimap.svg',212,'interface'),
('nsui','data-bars','Data bars','Experience, reputation and honor as slim bars you place in Unlock Mode, with rested and quest experience, renown, friendship and paragon.','Experience, reputation and honor as slim bars of our own, each placed in Unlock Mode. Hover a bar for its numbers.

## Per bar

-   Show the bar, width, height, and bar text: none, percent, current, current / max, remaining, or name, numbers and percent. Text only on hover, and a tooltip.
-   Bar colour and hide in combat.

## Experience and reputation

-   Rested experience as a lighter fill, in its own colour, and how far the experience from finished quests takes you, in a quest colour.
-   Hide the experience bar at max level.
-   At max level the reputation bar can show your watched reputation, with renown, friendship and paragon levels.
-   Reaction colours by standing, from red for hated to blue for exalted; renown and paragon get their own.

## Look

-   Bar texture, text size, border and background opacity; hide the game''s own experience and reputation bars.

## Good to know

-   Honor levels aren''t in WoW Forever, so the honor bar stays hidden there.','/img/modules/data-bars-4.jpg','/icons/data-bars.svg',213,'interface'),
('nsui','quest-tracker','Quest tracker','The game''s objective tracker in our look and where you want it, with its own fonts, colours and panel, fading rules, and auto accept and hand-in.','Restyles and places the game''s objective tracker. The game still fills it with your quests, achievements and world quests.

## Place and size

-   Move with NorthStarUI: place the tracker in Unlock Mode (it hangs from its top right); off leaves it to the game''s Edit Mode.
-   Height (0 keeps Edit Mode''s height) and scale.

## Text and background

-   Font, objective and header text sizes, and outline.
-   Colours for section headers, quest titles, objectives and finished objectives.
-   A flat panel behind the tracker, as tall as what it shows, with colour, opacity and border.

## Visibility

-   In combat and in instances (dungeons, raids, battlegrounds and arenas): show, fade or hide. Hide during boss fights.
-   Faded opacity, and a faded tracker that comes back on hover.

## Quests

-   Auto accept quests and auto hand in finished quests with no reward to choose; hold Shift to skip. Auto accept can leave grey (trivial) quests alone.

## Good to know

-   Position, height and scale changes wait for the end of combat.','/img/modules/quest-tracker-4.jpg','/icons/quest-tracker.svg',214,'interface'),
('nsui','damage-meters','Damage meter','Blizzard''s built-in damage meter in our look: bar texture, text size and outline, and our own header and background.','Skins Blizzard''s built-in damage meter. The game still owns the numbers.

-   Turn the meter on (the game''s own setting) when it is off.
-   Bar texture, and how dark the track behind each bar is.
-   Text size and text outline.
-   Our header instead of the game''s, with an accent line, and our background with its own opacity.

## Good to know

-   The meter''s size, bar height, text scale and when it shows stay in Edit Mode, so the two never fight.
-   Works on Retail and WoW Forever: WoW Forever loads the same Blizzard damage meter. Where the meter isn''t available, the module does nothing.
-   Amounts can be hidden from addons in combat, so we never read them ourselves.','/img/modules/damage-meters-4.jpg','/icons/damage-meters.svg',315,'groups-and-combat'),
('nsui','blizzard-skins','Blizzard skins','The game''s own windows in the NorthStarUI look, each with its own switch, from the character sheet to tooltips.','Puts the game''s common windows in the NorthStarUI look. Each window has its own switch, and switching one off puts the game''s art straight back. Only art is touched, so nothing protected changes, and it can be undone without a reload.

## Windows

Character, Inspect, Spellbook & talents, Skyriding & other trait trees, Collections, Achievements, Calendar, Social (friends), Guild & communities, Guild log, news filters & editor, Group finder & PvP, Ready checks & queue pops, Adventure guide, Professions, World map & quest log, Bank & warband bank, Auction house, Merchant, Mailbox, Quests & gossip, Trade, Dressing room, Macros, Game settings & keybindings, Game menu, AddOn list, Loot window, Group loot rolls, Pop-up dialogs and Tooltips.

## Look

-   Window opacity, an accent border instead of a faint line, hide portraits, restyle close buttons, and flat tabs with an accent line under the one you''re on.

## Good to know

-   Works on Retail and WoW Forever: each window is skinned wherever its frame exists. The one exception is the Group finder & PvP window, which WoW Forever does not have.
-   Windows that load later are skinned the moment the game loads them.','/img/modules/blizzard-skins-4.jpg','/icons/blizzard-skins.svg',216,'interface'),
('nsui','friends','Friends','The friends list, easier to read: class-coloured names, levels coloured against yours, friends in your zone picked out and offline rows dimmed.','Makes the friends list easier to read. It re-dresses each row right after the game fills it, so the game''s own list, menus and tooltips keep working.

-   Character names in their class colour (your custom class colours if you set them).
-   Levels coloured against yours, like quest levels, and keeping the class word after the level.
-   Text size.
-   Friends in your zone picked out with an accent-coloured zone, offline rows dimmed, and flat row backgrounds in the NorthStarUI colours.','/img/modules/friends-4.jpg','/icons/friends.svg',217,'interface'),
('nsui','group-finder','Group finder','Extras for the premade group list: the leader''s Mythic+ score and best key, a class strip of who is in, friends and guild marks, and double-click to sign up.','Extras for the premade group list (Group Finder, then Premade Groups). It adds its own text beside each row and never rewrites the game''s text.

-   **Leader''s Mythic+ score** beside the group name, in the game''s score colours.
-   **Leader''s best key here**: the highest key the leader has done in that dungeon, green when they timed it.
-   **Class strip**: a coloured mark for each player already in the group, tanks first.
-   **Mark groups with friends**: an accent line on groups with your friends or guild.
-   **Double-click to sign up**: double-click a group to open the sign-up box.

## Good to know

-   Retail only: WoW Forever does not have the premade group finder, so the module does nothing there.
-   Group finder data can be hidden from addons during chat lockdown; hidden values are skipped.','/img/modules/group-finder-4.jpg','/icons/group-finder.svg',318,'groups-and-combat'),
('nsui','mythic-plus-timer-and-kick-tracker','Mythic+ timer and kick tracker','A key timer with the +1/+2/+3 limits, affixes, deaths, enemy forces and bosses, and an interrupt tracker for your group.','Two Mythic+ tools, moved in Unlock Mode, each with a preview so you can see it outside a key.

## Key timer

-   Level, dungeon and affixes, and time against the +1, +2 and +3 limits.
-   Deaths and the time they cost, enemy forces (with the count, like 291/460), and each boss with the time it died.
-   Size, and hide the game''s timer block in the objective tracker.

## Interrupt tracker

-   One row per group member: their interrupt, its cooldown and how many casts they stopped this fight (from the game''s damage meter).
-   Size, only in a group, and only my interrupt.

## Good to know

-   In keys, raid encounters and rated PvP the game hides other players'' spell casts from addons, so only your own interrupt''s cooldown can be timed there; other rows say "hidden here" instead of guessing. Everyone''s interrupt counts still show.
-   Other players'' cooldowns start from their base cooldown; talents that shorten it aren''t known.
-   WoW Forever has no Mythic+, so the timer never shows on it.','/img/modules/mythic-plus-timer-and-kick-tracker-4.jpg','/icons/mythic-plus.svg',319,'groups-and-combat'),
('nsui','quality-of-life','Quality of life','Small helpers, each with its own switch: auto repair and sell junk, skip talking heads and movies, quiet errors, auto gossip, resurrections, duels and readouts.','Small conveniences, each with its own switch.

## Vendors

-   Repair automatically when you open a vendor that can, using guild funds first when the guild bank lets you.
-   Sell grey items when you open a vendor.

## Less on screen

-   Hide talking heads as they open, and quiet the red error text while you fight.
-   Skip movies you''ve seen and in-game cinematics that can be skipped; hold Shift to watch.

## Automatic

-   Pick a lone gossip option when an NPC offers only one and no quests; hold Shift to choose yourself.
-   Accept resurrections (out of combat only) and decline duels.

## Readouts

-   A low durability warning when any piece of gear gets low, at a level you choose.
-   A small FPS and latency readout, bottom right, moved in Unlock Mode.','/img/modules/quality-of-life-4.jpg','/icons/quality-of-life.svg',420,'extras-and-sharing'),
('nsui','fonts-colours-and-glows','Fonts, colours and glows','One place for the suite font on the game''s text, your own class colours, and the glow every module uses.','The fonts, colours and glows the whole suite reads. The font itself and its size are on the General page.

## Fonts

-   Use the suite font on the game''s text: tooltips, chat, quest text, buttons and the other game windows.
-   Game text size, bigger or smaller than the game''s sizes.
-   The suite font for damage numbers and names over heads (these take effect after you log out and back in).

## Class colours

-   Your own class colours for every NorthStarUI module, shared with other addons that read shared class colours if you like.

## Glow

-   One glow look for every module: running lines, a soft halo or a pulsing edge.
-   The accent colour or your own glow colour, how many lines run round, thickness and speed, with a live glow sample.','/img/modules/fonts-colours-and-glows-4.jpg','/icons/fonts-colours-glows.svg',21,'setup-and-looks'),
('nsui','setup-wizard','Setup wizard','A guided first-run setup in six steps: welcome, UI scale, layout, modules, profile and done. Nothing changes until Finish.','Shown once on the first login, and again with `/nsui setup` or the button on the General page. It has six steps: welcome, UI scale, layout, modules, profile and done. Nothing changes until you press Finish; closing it early leaves everything as it was.

## Steps

-   **UI scale**: the game''s own setting, pixel perfect, or your own size.
-   **Layout**: keep your positions, or a preset. _Standard_ puts every frame in its own default spot, _Centred_ pulls player and target in close to your character, _Healer_ puts party and raid frames in the middle below your character, and _Wide_ moves frames further out for wide and ultrawide screens.
-   **Modules**: pick the parts of NorthStarUI you want; the ones you leave off keep the game''s own look.
-   **Profile**: keep this profile, start a new one, or use another profile you made before.
-   **All set**: a list of what Finish will do.

Plugins can add spots for their own frames to the layout presets.','/img/modules/setup-wizard-4.jpg','/icons/setup-wizard.svg',22,'setup-and-looks'),
('nsui','settings-window','Settings window','One window for everything, with a search in the header and in each module, tabs, gear popups, and undo for the last 20 changes.','One window for everything, in the North Star shell: a night-sky header band with the logo, title and search, a sidebar of pages, and the page''s cards on the right. Open it with `/nsui`, the minimap button, the addons menu beside the minimap on Retail, or a key binding.

## Finding settings

-   The search in the header searches every page. Each module''s bar also has a search of that module alone.
-   Tabs on pages with a lot of settings, such as Unit Frames (General, Bars, Text, Auras).
-   Gear popups hold a setting''s extras, and inline colour swatches and eye buttons sit beside the switch they belong to.
-   A slider''s number can be typed in. A dot beside a setting means you changed it; right-click it to put it back to its default.

## Undo and reset

-   **Undo** takes back the last 20 changes made in the settings window; right-click it for the list. Quick repeats of the same setting count as one step.
-   **Reset module** puts every setting of that module back to its default, and Undo brings them back. Switching or resetting a whole profile clears the undo list.','/img/modules/settings-window-4.jpg','/icons/settings-window.svg',23,'setup-and-looks'),
('nsui','plugin-api','Plugin API','Other addons can add their own module to NorthStarUI, with a switch, settings in every profile, pages in the settings window and frames in Unlock Mode.','The Plugin API lets another addon add its own module to NorthStarUI.

## What a plugin gets

-   A switch on the Modules page, in the Plugins group, with a reload prompt if it needs one.
-   Settings saved in every profile, so they work with profile switching, spec profiles, export and import, WagoUI packs, Undo and Reset.
-   Pages in the settings window under Plugins, with tabs, search, gear popups, swatches and eye buttons.
-   Frames that move in Unlock Mode, open the plugin''s page from Click to Edit, and can have spots in the setup wizard''s layout presets.

## For developers

Register with `NorthStarUI.API:Register("MyPlugin", {...})` and add pages and movers with `P:AddPage` and `P:AddMover`. API version 1 stays the same for every version 1 plugin. The addon includes a guide (`docs/PLUGIN_API.md`) and a working example plugin, a combat timer (`docs/NorthStarUI_CombatTimer`).','/img/modules/plugin-api-4.jpg','/icons/plugin-api.svg',424,'extras-and-sharing'),
('nsui','wagoui-profiles','WagoUI profile support','NorthStarUI profiles for WagoUI packs: the addon provides the profile API WagoUI uses to install and switch profiles.','WagoUI, the in-game side of the Wago App''s UI packs, installs addon profiles through LibAddonProfiles, which calls an API table in each addon. NorthStarUI provides that table (`NorthStarUIAPI`), with every function from LibAddonProfiles'' implementation guide.

-   Export and import a profile by name, decode a profile string, switch profile, and list profiles and which character uses which.
-   Open and close the settings window from WagoUI.
-   The strings are NorthStarUI''s own profile strings (`!NSUI1!`), so a string from a pack also imports on the Import / Export page, and the other way round.
-   NorthStarUI never reloads inside these calls; WagoUI reloads once at the end of a pack''s setup.

## Good to know

-   WagoUI only offers addons that have a module in its LibAddonProfiles library. The addon includes a ready module (`docs/LibAddonProfiles_NorthStarUI.lua`); getting NorthStarUI listed there needs a request to WagoUI and isn''t done yet.','/img/modules/wagoui-profiles-4.jpg','/icons/wagoui.svg',425,'extras-and-sharing'),
('info','about','About','NorthStarUI is a complete World of Warcraft UI suite, made by Nolvus.','NorthStarUI replaces and restyles the parts of the game''s interface you use every day, from unit frames to the minimap, and keeps every one of them in a single settings window with the same look: Dusk navy grounds, fine hairlines and a teal accent you can change to your own colour.

## Made by

**Nolvus**.

## Credits

-   Polestar: window and theme design, via North Star.
-   Fonts: Inter, Fira Sans and Open Sans, under the SIL Open Font License.
-   Libraries: LibStub, CallbackHandler-1.0, LibSharedMedia-3.0 and LibDeflate, each under its own license (see the Libs folder in the addon).','','',10,''),
('info','faq','Frequently asked questions','Quick answers about installing, moving frames, profiles and sharing your setup.','#### Is NorthStarUI free?

Yes. It is free to download and use.

#### Which versions of the game does it run on?

Retail (Midnight, 12.x) and WoW Forever. One download covers both: the addon detects which game it is running in.

#### How do I open the settings?

Type /nsui (or /northstarui), click the NorthStarUI button on the minimap, or pick it from the addons menu beside the minimap on Retail. You can also bind a key to it under Key Bindings, in the AddOns section.

#### How do I move a frame?

Use Unlock Mode: /nsui unlock, the button on the General page, or its key binding. A grid covers the screen and every frame gets a mover. Drag to move (frames snap to each other, to the screen centre and edges, and to the grid), click one and use the arrow keys to nudge it, or right-click it for more options. Nothing is saved until you press Save & Exit. If combat starts, Unlock Mode pauses and comes back afterwards.

#### What is Click to Edit?

Type /nsui edit. Hover any NorthStarUI frame and it is outlined with its name; click it and the settings window opens right at that frame''s settings. Right-click or Escape leaves.

#### Can each specialization have its own layout?

Yes. A profile holds your whole UI. Each character picks a profile, and each specialization can be given its own profile that switches in automatically when you change spec. Set it on the Profiles page, or with /nsui spec(/nsui spec none clears it).

#### How do I share my setup or use someone else''s?

Open Import / Export in the settings, or type /nsui export to copy your whole profile as a text string (/nsui exportexports a single module). Paste a string with /nsui import. A whole profile is added as a new profile; a single module''s string replaces just that module in your current profile. Import strings only carry settings; importing one never runs code.

#### Can I turn off the parts I don''t want?

Yes. Every module has its own switch on the Modules page. From chat, /nsui modules lists them and /nsui moduleoff switches one off. Switching a module off may need a /reload to finish, and the addon tells you when it does.

#### Does it support pixel-perfect scaling?

Yes. On the General page, or with /nsui scale pixel. /nsui scale blizzard goes back to the game''s own UI scale, and /nsui scale 0.75 (any number from 0.4 to 1.15) sets your own.

#### Do the frames work in combat?

Yes. The unit frames are the game''s own secure unit buttons, so clicking to target and right-clicking for the unit menu work in combat. Settings that change protected frames during combat are applied as soon as combat ends.

#### How do I remove it completely?

/nsui restore puts back the game settings NorthStarUI changed. /nsui uninstall restores those and deletes all of NorthStarUI''s saved data. Then delete the NorthStarUI folder from AddOns.

#### Where do I report a bug?

See the Support page for where to report it and what to include.','','',10,''),
('info','support','Support','Get help, report a problem, or support development.','## Reporting a bug

A good report gets fixed fastest. Please include:

-   Which game you play it on: Retail or WoW Forever.
-   The output of `/nsui version`.
-   What you did, what you expected, and what happened instead.
-   The full text of any Lua error. To make the game show errors, type `/console scriptErrors 1`.
-   If it only happens with your setup, an export string from `/nsui export` helps reproduce it.

## Before you report

Try `/reload` first. If the problem is a frame in the wrong place, Unlock Mode (`/nsui unlock`) can move it back, and right-clicking any setting puts it back to its default. `/nsui profile reset` resets your current profile.','','',10,''),
('info','download','Download','Free to download and use. Install it like any other addon.','## Install

1.  Download the release **.zip** using the button above.
2.  Extract it and move the **NorthStarUI** folder into your game''s AddOns folder. For Retail that is `World of Warcraft/_retail_/Interface/AddOns`; for WoW Forever, use the AddOns folder of that game version.
3.  Start the game (or type `/reload` if it is already running) and make sure NorthStarUI is ticked in the AddOns list on the character screen.
4.  Open the settings with `/nsui`, the NorthStarUI button on the minimap, or the addons menu beside the minimap on Retail.

## Move things where you want them

Type `/nsui unlock` for Unlock Mode. Drag any frame, and it snaps to the screen centre and edges, to other frames and to the grid. Click a frame and use the arrow keys to nudge it one step at a time. **Save & Exit** keeps the changes; **Exit** puts everything back.

## Updating

Replace the NorthStarUI folder with the new one. Your settings are kept: they are stored in the game''s saved variables, not in the addon folder.

## Removing it

`/nsui restore` puts back the game settings NorthStarUI changed. `/nsui uninstall` goes further: it restores those settings and deletes all of NorthStarUI''s saved data. After either, delete the folder from AddOns.','','',10,''),
('info','privacy','Privacy','Short version: this site doesn''t track you.','This website is a set of static pages. It sets no cookies, runs no analytics or advertising, and has no accounts, forms or comments, so it collects nothing about you.

Links to other sites, such as GitHub or Discord, take you to services with their own privacy policies.

The NorthStarUI addon itself stores its settings only in the game''s own saved variables on your computer.','','',10,''),
('info','changelog','Changelog','What changed in every release, newest first.','## 0.1.0

### Core and settings

-   **Settings window**: one window for everything, with a search in the header and in each module, tabs, gear popups, inline swatches and eye buttons, typed-in slider numbers, a changed dot with right-click reset, Undo for the last 20 changes, Reset module and Reload UI.
-   **Setup wizard**: first-run setup in six steps, with UI scale, layout presets (Standard, Centred, Healer, Wide), modules and profile.
-   **Profiles and sharing**: profiles per character, a profile per specialization, and import and export strings for whole profiles or single modules.
-   **Unlock Mode** with grid, snapping, guide lines, nudging and Save & Exit, and **Click to Edit**.
-   **Plugin API** (version 1) with an example plugin, and **WagoUI profile support**.

### Unit frames

-   Player, Target, Target of Target, Focus, Focus Target, Pet and Boss 1 to 5.
-   Health and power bars, text slots and a text bar, borders and rounded corners, absorbs and incoming heals, portraits, cast bars, buffs and debuffs, class power, indicators, visibility rules and player aura bars.

### Modules

-   **Action bars**: up to eight bars, pet and stance bars, paging, flyouts, fade rules, loss of control and hover-to-bind keys.
-   **Party and raid frames**, **Nameplates**, **Resource bars** and **Cooldown Manager**.
-   **Aura reminders**, **Chat**, **Bags** (with bank and warband bank) and **Minimap** (with the button drawer).
-   **Data bars**, **Quest tracker**, **Damage meter**, **Blizzard skins**, **Friends**, **Group finder**, **Mythic+ timer and interrupt tracker**, **Quality of life** and **Fonts, colours and glows**.

### Commands

-   `/nsui` opens the settings; `/nsui help` lists every command, including `/nsui setup`, `/nsui unlock`, `/nsui edit`, `/nsui restore` and `/nsui uninstall`.

Runs on Retail (Midnight 12.x) and WoW Forever. Group finder, the Cooldown Manager and Mythic+ aren''t in WoW Forever, and a few parts of other modules differ there; each module page lists its limits.','','',10,''),
('nsui','overview','NorthStarUI','Unit frames, action bars, nameplates, raid frames and more, in one addon with one settings window. Move anything with Unlock Mode, click any frame to change it, and keep your whole setup in profiles you can share.','Each module has its own page in the settings window, its own on/off switch and its own reset. Open the settings with `/nsui` and turn modules on or off from the Modules page, or type `/nsui modules` to list them.','/img/hero.jpg','',0,''),
('guides','overview','North Star Guides','Step-by-step leveling guides with a waypoint arrow, walking routes and a built-in quest database.','North Star Guides walks you from one quest to the next: the guide window shows the current step, the arrow points the way, and the step advances by itself when you accept, finish or turn in a quest.

## What is in the box

- **Leveling guides** for Alliance and Horde, installed as their own folders (NorthStar_Guides_Alliance, NorthStar_Guides_Horde).
- **Waypoint arrow and walking routes** (NorthStar_Nav), so the arrow follows real paths instead of a straight line.
- **Quest and item database** (NorthStar_QuestDB, NorthStar_ItemDB) behind the steps, the tooltips and the Lookup window.
- **Lookup, Dungeons and Rares** (NorthStar_Codex).
- **Free mode** and the finished-quest guide (NorthStar_FreeMode).
- **Skins and guide window layouts** (NorthStar_Skins).
- **Nine languages**: German, Spanish (EU and MX), French, Korean, Portuguese, Russian, Simplified and Traditional Chinese.

## Install

1. Copy every NorthStar folder from the zip into `World of Warcraft/<client>/Interface/AddOns/`.
2. Quit the game completely and start it again. A /reload does not load new addon folders.

To update, delete the old NorthStar folders first (every NorthStar and NorthStar_ folder except NorthStar_Recorder).','','/icons/quest-tracker.svg',0,''),
('guides','leveling-routes','Leveling Routes','Faction routes that order every quest, hearth and flight for you.','Each route is a list of steps: accept, complete, turn in, travel, train, and set your hearth. The guide window always shows where you are in the route and what comes next, and the arrow points at the next objective.

- Alliance and Horde routes ship as separate folders, so the game only loads the one you use.
- Travel steps include flight paths and transit times along the route.
- Class quests and class trainers are part of the steps where they matter.','','/icons/data-bars.svg',1,''),
('guides','smart-zone-detection','Smart Zone Detection','The guide follows you when you change zones, level up or land from a flight.','North Star Guides listens for zone changes (entering a new area, moving indoors, landing from a taxi) and for level-ups. When one happens it re-checks where you are and updates the current step and the arrow, so you never have to pick the next step by hand after wandering off the route.','','/icons/minimap.svg',2,''),
('guides','guide-tracker','Guide Tracker','The guide window: current step, upcoming steps and quest objectives at a glance.','The guide window shows the active step with its objectives and the steps after it. Steps tick off by themselves as the game reports quest progress, and the window can be moved and restyled with the skins and layouts from Settings.','','/icons/quest-tracker.svg',3,''),
('guides','settings-and-themes','Settings & Themes','One settings window, skins and guide window layouts.','The settings window loads only when you open it, so it costs nothing while you play. Skins and guide window layouts live in NorthStar_Skins and load when you pick one. Fonts, colours and window placement are part of the same window.','','/icons/settings-window.svg',4,''),
('guides','creating-custom-guides','Creating Custom Guides','Share a guide as one line of text and import it in game.','A custom guide travels as an **import string**: one line that starts with `!PS1!`. A string is data, never code: the addon unpacks it, checks every field and only then adds the guide.

## Import a guide

1. Copy a guide string from the [Custom Guides](/guides) page.
2. In game, open Settings and go to **Import a guide**, or type `/northstar import`.
3. Paste the string and confirm. Imported guides are kept account-wide.

## Share your own

Sign in with Discord and use [Submit a Guide](/guides/submit): paste your string, add an intro screenshot and up to six more, and pick the tags. It goes live straight away.','','/icons/profiles.svg',5,''),
('showcase','northstarui','NorthStarUI','A complete UI suite: unit frames, action bars, nameplates, raid frames, bags, chat and more, all in one look.','/northstarui','/img/hero.jpg','/img/logo.png',0,''),
('showcase','north-star-guides','North Star Guides','Leveling guides with a waypoint arrow, walking routes and smart zone detection.','/north-star-guides','/img/modules/quest-tracker-4.jpg','/icons/quest-tracker.svg',1,''),
('showcase','presets','UI Presets','Import a whole NorthStarUI layout in one paste, at your resolution.','/presets','/img/modules/profiles-import-export-4.jpg','/icons/profiles.svg',2,''),
('showcase','custom-guides','Custom Guides','Guides written by players, shared as one import string.','/guides','/img/modules/wagoui-profiles-4.jpg','/icons/wagoui.svg',3,'')
on conflict (section,slug) do nothing;

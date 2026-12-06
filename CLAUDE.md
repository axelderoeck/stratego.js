# CLAUDE.md

Guidance for working in this repository. It describes the app as it is now.

## What this is

**Fogline** is a two-player online strategy game of hidden ranks, played in the
browser. Each player deploys an army on their back rows of a field ten
squares wide, with blocked areas between the armies: 40 pieces on four rows in
the classic army. You see your own army;
enemy pieces stay hidden in the fog until they fight. You win by taking the
enemy banner, or when your opponent has no piece left that can move.

Whoever starts a game picks one of 24 maps. Thirteen keep the classic 10 by 10
field with two blocked areas, each in its own landscape (meadow and ponds,
dunes, tundra, lava and more). Eleven special maps have other blocked areas or
12 or 14 rows.

The creator can also change the army under Rules: how many pieces of each
kind both sides get. Any count goes, as long as the army has a piece that can
move and fits the map: 40 pieces on most maps, 50 on five rows on the four
maps with open rows in front of the setup zones. Advanced rules are not built
yet.

Games are asynchronous, like daily correspondence play: the creator gives
each move 1 to 14 days, the clock starts over after every move, and whoever
runs out of time loses. When both players are online, moves still arrive live.
The app opens on a menu, like a game: big buttons for playing online (host
a game or join one) and playing the computer, the device's games (the ones
waiting for the player first), and smaller ones for setups, the rules and
the settings. Every other screen has a back button.

Players can also play the computer: a simple opponent that runs in the
server, so it costs nothing and needs no API key. It sees only what a player
in its seat would see, sets up at once, answers every move within seconds and
always agrees to a rematch. Games against the computer have no clock.

The armies are red and blue. The creator picks their color (red unless they
choose blue); the opponent, or the computer, gets the other. Every move slides
across the board, fights included.

Players can save setups on their device and load one whenever they set up a
game. A saved setup is for one army and fits every game with that army, on
either side.

There are no accounts. A game is a 5 character code. The creator sends an invite
link; whoever opens it first takes the second seat. Each seat has a secret token
that the browser keeps, so a player can close the tab and come back.

Phone-first (portrait). A game fills the screen, with the map's ground
running on around the board. In landscape (tablets, laptops) the board is as
tall as the screen with a column beside it, and a full screen button hides
the browser and the app header where the browser allows it. English and
Dutch, light and dark.

Fogline is an original game in the genre of classic hidden-rank board games: its
own name, logo, art, piece names and look. Never use the name, logo, fonts or
artwork of an existing board game. The previous version of this repository used
them; it lives on the `old` branch only and is not to be merged back.

## Stack

React 19, TypeScript, Vite 8, Tailwind CSS 4, shadcn/ui on Base UI, react-router,
i18next (en/nl), Zustand, vite-plugin-pwa, lucide-react, Barlow and Barlow
Condensed (Fontsource). The server is Express 5 plus `ws` for WebSockets, with
SQLite through the built-in `node:sqlite`. Tests with Vitest.

Only `express`, `ws` and `dotenv` are `dependencies`. Every frontend library is a
`devDependency` because Vite bundles it, which keeps the Docker image small.
Versions are pinned exactly. TypeScript stays on 6.0.x because typescript-eslint
does not support 6.1 yet.

## Commands

```bash
npm run dev         # Vite on 5173 and the API on 3001 together; /api and /ws are proxied
npm run build       # build the app into dist (with the service worker)
npm start           # production server: serves dist, the API and /ws on API_PORT
npm test            # Vitest once; test:watch to keep watching
npm run typecheck   # app, server, Vite config and the portable shared code
npm run lint        # ESLint
npm run format      # Prettier
```

Node 26 is recorded in `.nvmrc`; anything from 22.18 runs the server.

## Architecture

```
shared/              all game logic, plain TypeScript: no framework, DOM or Node
  data/army.json     the army: kind, strength, count (strongest first)
  data/maps.json     the maps: layouts, styles and the list of maps
  engine/            the rules, pure functions (board, maps, army, setup,
                     moves, battle, game, clock, view) with tests; testing.ts
                     has test helpers
  room.ts            a room's flow (pure): act() applies one action,
                     expire() applies the clock, viewOf() is what one player
                     may see, summaryOf() a game in a list, upgradeRoom()
  bot/               the computer (pure): its setup, its move choice and
                     memory, and what it does in a room
  client/            what every client needs: the setup draft, saved setups
                     (templates), the game connection, seat list, game
                     helpers, time left, the status and order of a games
                     list, code parsing
  colors.ts          the army colors (red, blue) and each side's color
  protocol.ts        WebSocket messages, GameView, code alphabet, NAME_MAX,
                     BOT_SIDE
types/runtime.d.ts   the globals shared/ may use (timers)
server/              runs as TypeScript, no build step
  index.ts           entry: starts the server, closes it on SIGINT/SIGTERM
  config.ts          env vars (API_PORT, DATA_DIR) and the dist path
  server.ts          startServer(): HTTP, WebSocket upgrade on /ws, timers
                     (heartbeat, clocks, pruning), the computer
  app.ts             Express: /api routes, static dist, SPA fallback
  hub.ts             WebSocket connections: join, actions, per-side broadcasts
                     after every change to a room, heartbeat
  rooms.ts           Rooms: create, join and act on stored rooms, with codes
                     and seat tokens; loads rooms with their clock applied,
                     tick(), summaries(), subscribe(), and the computer's
                     turns (botWaiting, playBot)
  bot.ts             BotPlayer: plays the computer's seat after every change
  messages.ts        parse and check client messages and API bodies, clean
                     names, maps and days (a "random" map is picked here)
  store.ts           RoomStore: write-through cache over the rooms table
  db.ts              node:sqlite, versioned forward-only migrations
src/
  main.tsx           i18n, CSS, theme sync, service worker, router
  router/            routes (see Menus and screens), each with its parent
  views/             one component per route
  components/ui/     shadcn primitives (restyled)
  components/common/ Panel, PageTitle, Loading, ConfirmButton,
                     SegmentedControl, TimeLeft, TILE (a choice in a grid)
  components/menu/   MenuButton and MenuTile (the menu's choices),
                     MenuScreen (a screen below the menu), YourGames
  components/brand/  LogoMark, FogMark, the field beside the menu
  components/game/   GameScreen (the layout), Board, PieceToken, setup and
                     battle boards and panels, ArmyTray (the tray and its
                     tools, shared with the setup editor), PlayerBar,
                     Headline, FullscreenButton, DuelOverlay, GameOverDialog
  components/templates/ saved setups: TemplatePreview, TemplateNameField,
                     LoadTemplate and SaveTemplate (buttons with dialogs)
  components/maps/   Obstacles (the blocked areas on a board), Scenery (more
                     of them beside the field in a game), MapPreview,
                     MapPicker (the new game choice and its dialog)
  components/army/   ArmyPicker (the new game rules and their dialog),
                     ArmyTable (an army with ranks and abilities), ArmyInfo
                     (the army of a custom game, from the info row)
  components/layout/ RootLayout (safe areas, skip link, toaster), AppHeader
                     (the back button above every screen but the menu)
  hooks/             useDocumentTitle, useSeatName, useFullscreen, useNow
                     (the clock for time left), useYourGames, useDraft (a
                     setup draft in component state), useChosenMap,
                     useArmyColors (each side's color, from a context),
                     useBack (where back leads)
  stores/            Zustand: settings, game, setup, templates
  utils/             connection (the shared connection on a browser
                     WebSocket), seats (localStorage), api, update, theme,
                     back (the rule for the back button), cn
  i18n/              en.json, nl.json, setup
  data/scenery.json  where the scenery lies beside the field
  index.css          design tokens, the board, obstacle patterns, game layout
  maps.css           the palette of every map style
```

### How a game runs

1. `POST /api/games {name, map, days, army, bot, color}` creates a room and
   returns `{code, side: "a", token}`. With `bot: true` the computer takes
   seat b at once (see The computer). An unknown map becomes the default
   (meadow), unknown days the default (3), an unknown color red, and an army that cannot play or does not fit
   the map the classic army (`cleanRules`). The app stores the seat in `localStorage`
   (`fogline:seats`, last 30) and opens `/play/CODE` in place of the new
   game screen.
2. The page opens one WebSocket to `/ws` (`shared/client/connection.ts`, wired
   to the browser in `utils/connection.ts`). The server says
   `hello {version}`; the client sends `join {code, name, token?}`. A token gets
   the player their own seat back; without one they take seat b if it is free.
   The server answers `joined {side, token}` and then `state {view}`.
3. Every change sends each connected player their own `GameView`, a clock
   that ran out included. Actions: `ready {setup}`, `unready`,
   `move {from, to}`, `resign`, `rematch`, `ping`.
4. Errors: `not-found` and `full` end the visit (the page explains why);
   `invalid`, `setup` and `move` refuse one action, show a toast, and the server
   resends the state.

The connection reconnects with backoff (0.5 s doubling to 8 s), pings every 25 s,
and the server drops sockets that miss a heartbeat (30 s).

The menu and the games screen send the device's seats to `POST /api/games/summaries
{seats: [{code, token}]}` and gets `{games, gone}`: a `GameSummary` per game
the token holds a seat in, and the codes of games that are gone, which the app
forgets. It asks on load, every minute and when the page comes back into view.

### Hidden information

The server holds the whole game and only sends what a player may see:
`boardFor()` hides the kind of every enemy piece until it is revealed by a fight,
and reveals everything once the game is over. There are no piece ids, so nothing
can be tracked across views, and nothing says whether a hidden piece has moved:
remembering that is part of the game. `boardFor()` builds each piece's view
field by field, so nothing else a stored piece carries reaches the player
(rooms from older versions still mark the pieces that moved). During setup the client only learns whether the
opponent is ready; it then draws fog over their whole zone, which leaks nothing:
the fog covers the empty squares of a smaller army too.

### Rules (shared/engine)

- Every field is 10 squares wide (`COLS`) and 10, 12 or 14 rows long. A
  `Field` is `{rows, blocked, zoneRows}`; every rule function takes it first.
  Squares are numbered row by row from 0. Row 0 is side b's back row; side b
  sets up on the first `zoneRows` rows, side a (the creator) on the last ones.
  Side b sees the
  board turned round (`displayIndex`). `squareName` gives map names as side a
  reads them (A1 is the first square of the last row).
- Blocked squares come from the map. On the classic field: C5, D5, C6, D6 and
  G5, H5, G6, H6.
- An `Army` is a count per kind (`shared/engine/army.ts`); `CLASSIC_ARMY` (40)
  comes from `army.json`, and the room stores the army of its game.
  `fieldFor(field, army)` gives the game's field: four rows per zone, or more
  for a bigger army (`zoneRowsFor`). `setupError`, `trayCounts` and
  `randomFill` take the army. `armyError` refuses an army with no piece that
  can move, or one without room. Without a banner a side loses only when it
  cannot move; with more banners, taking any one wins.
- Pieces move one square straight; scouts run over empty squares and may attack
  at the end. Mines and the banner never move.
- Fights: higher strength wins, equal both fall. The spy beats the commander only
  when the spy attacks. Only the sapper survives attacking a mine. A survivor is
  revealed.
- A piece may not move back and forth between the same two squares on more than
  three turns in a row (`isRepetition`, last three moves per side).
- The game ends when a banner is taken, when the side to move cannot move (the
  other side wins), when neither can move (draw), on resign, or when the side
  to move runs out of time.
- Who moves first is random. A rematch starts when both players ask; each gets
  their previous setup as a starting point.

### Time per move

- The creator picks the days per move (`DAYS_PER_MOVE` in
  `shared/engine/clock.ts`: 1, 2, 3, 5, 7 or 14, default 3). A room stores
  `days` and `since`, when its clock started; the deadline is
  `since + days`. `since` is null while the clock stands still: before the
  second player joins, and once the game is over.
- The clock starts when seat b is taken (the time to set up), when the battle
  starts, after every move and when a rematch starts. Time left over is not
  kept.
- `expire()` in `shared/room.ts` applies the clock. When the time to set up
  runs out, whoever is not ready gets their previous setup or a random one and
  the battle starts at the deadline. When a move runs out of time, the side to
  move loses (`reason: "time"`). It catches up on everything that ran out
  while nobody looked.
- The server applies it lazily: `Rooms` loads every room through `expire()`
  (join, act, summaries), and every 30 s for the rooms someone is connected to
  (`tick`). Every saved change reaches the connected players through
  `Rooms.subscribe`, which the hub listens to.
- `GameView` and `GameSummary` carry `days` and `deadline`. Clients show the
  time left with `timeParts()` (two units, minutes rounded up) and warn about
  their own clock under `isLow()` (a quarter of the time per move, at most a
  day). `PlayerBar` shows the time of whoever has to act; the dot beside it
  says whether that player is online (the computer gets none).
- Rooms from before the clock (v2) get 14 days, and their clock starts with
  their next move.
- Games against the computer have no clock: `since` stays null.

### The computer

- A game against the computer is a room with `bot` set. The computer holds
  seat b (`BOT_SIDE` in `shared/protocol.ts`) with an empty token, which no
  join can claim (`sideOf` in `server/rooms.ts` ignores empty tokens), and
  an empty name. Clients call it Computer (`isComputer` in
  `shared/client/game.ts`); `GameView`, `GameSummary` and `NewGame` carry
  `bot`.
- It plays fair: it decides on `viewOf(room, "b")`, the view a player in its
  seat gets, plus `room.bot.moved`, the enemy pieces it saw move. `act()`
  keeps that memory up to date from every move (`remember`).
- `shared/bot/` holds all of it, pure, with its randomness passed in:
  - `setup.ts`: banners on the back row with mines around them, some scouts
    in front, the rest at random.
  - `play.ts`: `chooseMove` looks one move ahead and scores every legal move:
    the expected result of an attack from the odds of each hidden kind (mines
    and banners only among pieces that never moved), a bonus for probing
    with a cheap piece, moving forward, hunting pieces it knows it beats,
    getting away from danger, and a little chance.
  - `turn.ts`: `botTurn` says whether it has something to do (set up, move,
    agree to a rematch), `botAction` what, `afterFight` whether a fight just
    happened.
- The server plays it: `BotPlayer` (`server/bot.ts`) hears every room change
  and calls `Rooms.playBot` after `BOT_DELAY` (900 ms), four times
  that right after a fight so the player sees the fight first. The
  30 s tick wakes it too, which picks games up again after a restart.
  `startServer({ botDelay })` shortens the pause in tests.

### Maps

- `shared/data/maps.json` holds three lists. `layouts` gives the rows between
  the two setup zones, from side b's end, as strings (`#` blocked, `.` open);
  `fieldOf` turns them into a `Field`. `styles` gives each style's obstacle
  kind (water, ice, lava, rock, forest, chasm). `maps` pairs an id with a
  layout and a style; the order is the order in the picker.
- `shared/engine/maps.ts` builds `MAPS` with each map's field and its blocked
  areas (`blockedAreas`: touching squares grouped by bounding box). A map is
  special when its layout is not `classic`. `mapOf` falls back to meadow.
- Tests keep every layout fair: point symmetric (both sides get the same
  field), blocked areas are rectangles, nothing blocked in a setup zone, every
  open square reachable, 40 squares per zone.
- A map's `capacity` is the biggest army it has room for: a zone may grow into
  the open rows in front of it (`maxZoneRows`), keeping two rows between the
  armies. That is 40 on most maps and 50 on caravanRoad, jungleRiver,
  twinRivers and glacierPass; `MAX_ARMY` is the biggest. The map picker
  disables maps without room for the army.
- The creator's choice is a setting (`map`, or `random`, which `cleanRules`
  in `server/messages.ts` resolves to a map with room for the army when the
  game is created). The room stores the map id; `GameView`
  carries it, and a rematch keeps it.
- Drawing: the board gets `data-map-style` and `data-obstacle`. `maps.css`
  maps a style's `--map-*` colors to the board tokens (`--field`, `--frame`,
  `--obstacle` and so on); styles with a dark ground also lighten the marks.
  The dark theme shows the same map at dusk by mixing every color with
  `--dusk` in oklab. `Obstacles` draws one element per blocked area over the
  grid; its pattern per obstacle kind lives in `index.css`, sized in `cqi` of
  the board.
- Adding a map: add it to `maps.json` (and a layout or style if new), give it
  a name in `maps.names` (en and nl), a new layout a line in `maps.layouts`,
  and a new style a palette in `maps.css`. Tests check all of these.

### Game layout

`GameScreen` draws the game page, `.game-scene`, and places five areas
(head, enemy, board, you, panel) on the grid `.game-layout` inside it, both
in `index.css`:

- The scene carries the map style, so the map's ground fills the page around
  the field: a shade darker than the field (`--terrain`, in relative color
  syntax), with contour lines and a vignette toward the screen edges. The
  field has no frame, only a thin line. Everything with text (the headline,
  both bars, the panels, the info row) sits on a card, so it reads on every
  map.
- `Scenery` puts more of the map's blocked areas on that ground: lakes,
  groves, rocks, ice, lava or craters, drawn by the same `.obstacle` rules in
  organic shapes. It covers the board's grid area; one side box lies left of
  the field and one right of the column (`--beside`), each as wide as the
  field and a container, so the patterns (in `cqi`) match the field's.
  `data/scenery.json` places the features in percent of the field (distance
  out, from the top, size); every map turns the arrangement its own way
  round (flipped, sides swapped). On a phone both sides fall off the screen;
  `overflow-x: clip` on the scene cuts them off without breaking the sticky
  board.
- `GameScreen` sets `--rows` from the map, and the board's width follows it:
  a longer field makes a narrower board, so it still fits the height.
- Portrait: head, enemy bar, board, your bar, panel, stacked, with ground
  above and below the board. The width is capped so the headline, both bars
  and the board fit on a short screen.
- Landscape from 40rem wide: the board on the left, `--stage-height` tall
  (the screen below the header), sticky so it stays in view when the column
  is longer than the screen. The column has the enemy bar at the top and your
  bar at the bottom, level with the board's edges, and the head and panel in
  between.
- `.app-shell` holds `--header-height`. `RootLayout` marks the game route
  with `data-route="game"` and leaves its padding to the scene, which keeps
  the side and bottom safe areas. In full screen (`:root:fullscreen`) the
  game route hides the header, the scene takes the top safe area and the
  height goes to the board.
- `useFullscreen` toggles full screen on the whole document, so dialogs and
  toasts stay visible. `FullscreenButton` hides itself where the browser does
  not allow it (iPhone) and leaves full screen when the game unmounts.
- The setup tray counts its columns from the panel's width (container
  queries): 3, 4 or 6, so the 12 kinds of the classic army fill whole rows.
  It shows only the kinds in the game's army.

### Colors and moves

- `shared/colors.ts`: `ARMY_COLORS` (red, blue), `DEFAULT_COLOR` (red).
  The room stores the creator's `color`; `colorsFor(color)` gives each
  side's color, the same object every time. `GameView.colors` carries it.
- The `ArmyColors` context (`hooks/useArmyColors.ts`) tells `PieceToken`,
  `PlayerBar` and `MapPreview` which color a side has. `RootLayout` provides
  the player's choice for new games (side a stands for the player);
  `GameScreen` provides the game's own colors, its dialogs included.
- The tokens are `--army-red` and `--army-blue`, with `-edge` and `-ink`, in
  `index.css`; `.token[data-color]` picks one. The logo keeps its own
  copper and cobalt.
- `arrivalOf(last, baseMove)` in `shared/client/game.ts` gives the last move
  to animate: every move after `baseMove`, with the pieces that fell in its
  fight. `Board` slides the piece on the target square in from where it
  came (`--slide`, from `slideMs`: longer for a longer run, at most 600 ms).
  A defender that fell stays on the square as a ghost (`data-fell`) until
  the attacker arrives; an attacker that fell slides in as a ghost all the
  same. Both then fade.
- `DuelOverlay` waits for the slide (`--duel-wait`) before it shows the
  fight. Under `prefers-reduced-motion` nothing slides and no ghosts show.

### Menus and screens

- `/` is the menu (`MenuView`), without a header: Play online, Play the
  computer, Your games (only once the device has a game, with the count
  waiting for the player), and tiles for Setups, How to play and Settings.
  First-time players also get a line on what the game is.
- `/online` chooses between `/online/host` and `/online/join`. Hosting
  (`HostView`) and `/computer` (`ComputerView`) share the new game form in
  `NewGameView`; joining takes a code or an invite link. `/games` lists the
  device's games; then `/play/:code`, `/setups` (with `/setups/new` and
  `/setups/:id`), `/rules`, `/settings` and a 404.
- Each route's `handle` names its parent (`up` in `router/index.ts`).
  `AppHeader` shows a back button to it on every screen but the menu,
  named after the screen it leads to.
- Links inside the app leave `{from}` in the history state (`useFromHere`).
  A screen that has it goes back through history (`navigate(-1)`), so the
  browser's back stays in step and a game opened from Your games goes back
  there; a screen opened from outside the app goes up to its parent
  (`backOf` in `utils/back.ts`). `useGoBack` leaves a screen the same way
  after saving (the setup editor).
- A new or joined game replaces the screen that started it in history, so
  back from the game leads to the menu.

### Client state

- `stores/settings.ts`: theme, language, name, and the color, map, days
  per move and army (null for the classic army) for
  new games, persisted as `fogline:settings`. Settings are per device on purpose: there
  are no accounts.
- `stores/game.ts`: connection status, the current view, a failure, and two move
  numbers: `seenMove` (last fight shown in the duel overlay) and `baseMove` (moves
  before this visit or battle are not animated or replayed).
- `stores/setup.ts`: the setup draft, saved per game as `fogline:draft:CODE`
  until the battle starts, with the game's army and field (`gameField`). Pick a kind, then
  tap squares; tap a placed piece to move, swap or send it back. The rules of
  the draft are pure functions in `shared/client/setup.ts`.
- `stores/templates.ts`: the saved setups, persisted as `fogline:templates`,
  the last saved first. Broken entries are left out when it loads
  (`isTemplate`), so every template can be placed as it is.
- Battle selection lives in `BattleBoard` state, tied to the move number, so it
  clears itself when a move comes in.
- `hooks/useNow.ts` is one clock for every time display: the time in 15 s
  steps through `useSyncExternalStore`, ticking only while something shows it,
  so only `TimeLeft` re-renders.

### Saved setups

- A template (`shared/client/templates.ts`) keeps the kinds as the player sees
  their own rows: front row first (the row facing the enemy), each row from
  left to right, null for an empty square. It has the rows of its army's zone
  (`zoneRowsFor`), and `armyOf(kinds)` gives the army.
  `placementsOf(field, side, kinds)` puts it on the field of any game with that
  army, for either side; side b's pieces land mirrored on the board because b
  sees it turned around, so the setup looks the same to both. `kindsOf` turns
  a full setup back into kinds, null until the whole army stands.
- `/setups` lists them with a preview (edit, delete after a confirm) and marks
  custom armies. `/setups/new` and `/setups/:id` edit one on
  `templateField(army)`, only the rows of that army, which side a fills, with
  the game's tray (`ArmyTray`) and a draft in `useDraft`. A new template gets
  the army for new games from the settings; a saved one keeps its own. Leaving
  with unsaved changes asks first (`useBlocker`).
- In a game, the setup panel loads a template over the draft
  (`setupActions.use`; it lists only templates of the game's army) and saves
  the setup as a new template once the whole army stands, also after the
  player is ready.
- Templates stay on the device, like the settings: there are no accounts.

### Updates

The server tells every connection its version. When it differs from the build the
page runs, the client updates the service worker and reloads, once per server
version (`utils/update.ts`), so an installed app never keeps an old build.

### Shared code and other clients

All game logic lives in `shared/` so a second client, such as a React Native
app, can use it as it is and play against the web app on the same server.

- `shared/` is plain TypeScript: no DOM, no Node, no framework. `npm run
typecheck` checks it with `tsconfig.shared.json`, which knows only ES2023
  and the timers in `types/runtime.d.ts`, so `localStorage` or `node:crypto`
  there fails the check.
- The server owns the game: it applies `shared/room.ts` and keeps the hidden
  information. A client only renders views and sends actions.
- What a client brings is small: a socket, storage and its UI.
  `GameConnection` takes them through `ConnectionHost`; the web app's version
  is `src/utils/connection.ts`. React, CSS, translations, the service worker
  and the map palettes stay in `src/`.
- Older clients keep working while the server moves on (an app store update
  lags behind a web deploy): add to the protocol, never rename or remove
  fields or messages.

## Data and API

- `DATA_DIR/fogline.db` (SQLite). Table `rooms (code, data, updated_at)` holds
  each room as JSON; `meta` holds the schema version. Migrations live in
  `server/db.ts`: append a new step, never edit an old one. The room JSON carries
  `v` (`ROOM_VERSION` in `shared/room.ts`, now 6: version 2 added `map`, 3
  added `days` and `since`, 4 added `army`, 5 added `bot`, 6 added `color`,
  red in older rooms); `upgradeRoom`
  brings older shapes up to date in `RoomStore.get`.
- Rooms untouched for 30 days are removed at start-up and once a day.
- `GET /api/health` returns `{ok, version}`. `POST /api/games` creates a game,
  against the computer with `bot: true`.
  `POST /api/games/summaries` sums up the games of a list of seats (a POST, so
  the tokens stay out of URLs and logs; at most 50 games). Other `/api` paths
  answer 404 JSON. WebSocket messages are typed in
  `shared/protocol.ts`.
- Hashed files under `/assets` are cached for a year; everything else, including
  the SPA fallback, is `no-cache`.

## Environment

| Variable       | Default                     | Used by                                       |
| -------------- | --------------------------- | --------------------------------------------- |
| `API_PORT`     | `3001`                      | server port (not `PORT`, which tools may set) |
| `DATA_DIR`     | `./data`, `/data` in Docker | where `fogline.db` lives                      |
| `PUID`, `PGID` | `1000`                      | Docker entrypoint: owner of `/data`           |
| `PORT`         | `3001`                      | docker-compose: host port                     |
| `PATH_APPDATA` | none                        | docker-compose: host folder for `/data`       |

All of them are listed in `.env.example`.

## Deploy

- `Dockerfile`: multi-stage on `node:26-alpine`. The build stage builds `dist`
  and prunes dev dependencies; the runtime stage holds `package.json`,
  `node_modules`, `dist`, `server` and `shared`, and runs
  `node server/index.ts` directly (Node strips the types). Port 3001,
  `VOLUME /data`, a `HEALTHCHECK` on `/api/health`.
- `docker-entrypoint.sh` starts as root, chowns `/data` to `PUID:PGID` and drops
  to that user with `su-exec`.
- `docker-compose.yml` uses `ghcr.io/axelderoeck/fogline:latest`.
- `.github/workflows/ci.yml`: typecheck, lint, test and build on every push and
  pull request.
- `.github/workflows/docker.yml`: builds amd64 and arm64 on native runners and
  merges them. A push to `main` publishes `main` and `sha-...`; a `v*` tag
  publishes `X.Y.Z` and `latest`.

## Conventions

- The server and `shared/` run without a build: relative imports end in `.ts`,
  JSON is imported `with { type: "json" }`, and `erasableSyntaxOnly` forbids enums,
  namespaces and parameter properties.
- The app imports with `@/` (src) and `@shared/` (shared); `shared/` itself uses
  relative imports only.
- Every user-facing string is in `src/i18n/en.json` and `nl.json`; a test keeps
  their keys equal and free of em dashes. Piece kinds, sides and results stay
  English keys in data; only the display is translated.
- Design tokens (colors, fonts, radius, shadow, board and army colors) live in
  `src/index.css`, the map palettes in `src/maps.css`. Components use the
  tokens, never hex values. Literal colors exist only in `public/*.svg` and
  the manifest colors in `vite.config.ts`.
- Tests sit next to the code as `*.test.ts`. Engine, server, stores and utils are
  covered; trivial UI is not.
- Commits follow Conventional Commits; releases bump `package.json` and get a
  `vX.Y.Z` tag, pushed at once with `git push origin vX.Y.Z`. Only a pushed
  tag publishes the `X.Y.Z` and `latest` images; push one tag at a time, never
  an older one after a newer one (each tag push moves `latest`).

## Gotchas

- To try the clock in dev, move a room's `since` back in `data/fogline.db` and
  touch a file in `server/`: the API restarts and reads the room again. While
  it runs, the store's cache wins over the database.
- `--header-height` in `index.css` must match the header (h-14 plus its
  border plus the top safe area). The game layout sizes the board from it.
- `.game-layout` is its own stacking context (`isolation: isolate`): the
  scenery (`z-index: -2`) and the vignette (its fixed `::before`, `-1`) paint
  behind its cards. Put new game content inside the layout, and text on a
  card: the ground changes with every map and theme, so text straight on it
  cannot keep its contrast.
- Do not give `.cell` a `container-type` or anything else that creates a stacking
  context: the arriving piece slides across neighbouring cells and must paint
  above them.
- The shadcn CLI cannot resolve `@/` because the root `tsconfig.json` only holds
  references. It then writes into a literal `@/` folder and installs stray
  packages (`cn`, `next-themes`). Move the files to `src/components/ui`, point
  imports at `@/utils/cn`, and uninstall the strays.
- The app icons were generated once from `public/logo.svg` with
  `@vite-pwa/assets-generator` (minimal-2023 preset, background `#0b1511`, run
  outside the project). Regenerate them when the logo changes.
- Mix colors with `color-mix(in oklab, ...)`, not `in oklch`: oklch blends the
  hues, so grass mixed with the blue dusk turns teal.
- Vitest turns every CSS import into an empty string, `?raw` included.
  `vite.config.ts` lets `maps.css` through (`test.css.include`) for the test
  that checks every style has a palette.
- `npm audit` reports moderate issues in workbox-build's `glob`/`minimatch`. They
  only run at build time; the runtime image does not contain them.
- In dev, a second player needs separate storage: open the game on
  `http://127.0.0.1:5173` next to `http://localhost:5173`, or use a private
  window. Same-origin tabs share the seat token and rejoin as the same player.
  Where only one origin is open (a test browser), seat the opponent from the
  console: a `WebSocket` to `/ws` that sends `join` without a token takes
  seat b, and `ready` with a setup makes it ready.

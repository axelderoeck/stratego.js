<div align="center">

<img src="public/logo.svg" width="112" alt="Fogline logo" />

# Fogline

**Hidden ranks. One banner.** A strategy game for two, played in the browser.
Deploy forty pieces in secret, probe the enemy lines and take their banner
before they take yours.

<p align="center">
  <img src="https://img.shields.io/badge/React-19-b14c00?logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-6-2a61b1?logo=typescript&logoColor=white" alt="TypeScript 6" />
  <img src="https://img.shields.io/badge/Vite-8-b14c00?logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-2a61b1?logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/Node-26-b14c00?logo=nodedotjs&logoColor=white" alt="Node 26" />
  <img src="https://img.shields.io/badge/SQLite-node%3Asqlite-2a61b1?logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/PWA-installable-b14c00?logo=pwa&logoColor=white" alt="PWA" />
  <img src="https://img.shields.io/badge/Docker-self--hosted-2a61b1?logo=docker&logoColor=white" alt="Docker" />
</p>

</div>

---

## What it is

Fogline is a game of hidden information for two players. Both armies line up on
a field with lakes, rocks or rivers in the middle. You see your own pieces; the
enemy's stay in the fog until two pieces meet in a fight. Then both are turned over, the
higher rank wins, and the winner stays revealed.

Bluff with your setup, find the enemy's strong pieces with your weak ones, and
take the banner. You also win when your opponent has no piece left that can
move.

Play at your own pace: whoever starts a game gives each move 1 to 14 days, so
a game can run for weeks between other things. Or play it in one sitting, with
moves arriving the moment they are made. No one to play with right now? Play
the computer instead.

There are no accounts and nothing to install: start a game, send the link, and
play in any browser, on a phone or a laptop. You can add it to your home screen
if you like.

## How to start

1. Open Fogline and choose **Play online** and then **Host a game**, or
   **Play the computer**. Pick your color, red or blue, and a map (and,
   against a friend, your name and the days per move), change the army under
   **Rules** if you like, and start the game.
2. Playing a friend? Send them the invite link, or the five-letter code they
   enter under **Play online**, **Join a game**. The computer joins by itself.
3. Deploy your army, piece by piece or with a setup you saved. The battle
   starts when both sides are ready, and the game picks who moves first.

New to this kind of game? **How to play** in the app explains the rules in two
minutes.

## Features

- **Play at your own pace.** Each move gets 1, 2, 3, 5, 7 or 14 days, and the
  clock starts over after every move. Run out of time and you lose.
- **Your games at a glance.** The menu shows how many games are waiting for
  you, and **Your games** lists them all, the ones waiting for you on top,
  with how much time is left in each.
- **Live when you are both there.** Moves arrive instantly. Close the tab and
  come back later: your seat is kept on your device.
- **Play the computer.** No one around? The computer sets up at once and
  answers every move in a moment, without a clock. It only knows what a player
  in its seat would know.
- **Red or blue.** Whoever starts the game picks a color; the opponent plays
  the other one.
- **Moves you can follow.** Every move slides across the board, so you always
  see which piece went where.
- **Real hidden information.** The server only sends what you may see, so the
  enemy's ranks cannot be read from the network either.
- **Quick setup.** Place pieces one by one, swap them around, or fill the rest at
  random. Your setup is saved while you work on it, and a rematch starts from
  your last one.
- **Saved setups.** Keep the armies you like and load one in any game with the
  same pieces, on any map. Build them on the **Setups** page or save the one
  you just placed.
- **Your own army.** Set how many pieces of each kind both players get when you
  start a game: fewer for a quick game, or up to 50 each on the biggest maps.
- **24 maps.** Play the classic field in a meadow, the dunes, the tundra, a
  lava field and more, or pick a special map: one big lake, a river with two
  crossings, or two or four extra rows between the armies. Can't choose? Let
  the game pick one at random.
- **Fights you can follow.** Both pieces are shown face up for a moment, and the
  losses of both sides are listed beside the board.
- **Fair play.** A piece cannot shuffle back and forth between two squares
  forever.
- **Made for phones,** and just as good on a tablet or laptop. The board takes
  the screen and the map's landscape runs on around it, with more of its
  lakes, woods or rocks beside the board where the screen has room. Go full
  screen for an even bigger board. Play with the keyboard too: the arrow keys
  walk the board.
- **English and Dutch, light and dark.**
- **Self-hosted** in one small Docker container. Games are kept for 30 days
  after the last move.

## Screenshots

<p align="center">
  <img src="docs/screenshots/battle.jpg" width="640" alt="A battle in progress, with the enemy army hidden in fog" />
</p>
<p align="center">
  <img src="docs/screenshots/home.jpg" width="420" alt="The menu in the light theme" />
  <img src="docs/screenshots/setup-phone.jpg" width="200" alt="Setting up the army on a phone" />
</p>
<p align="center">
  <img src="docs/screenshots/maps.jpg" width="320" alt="The map picker with all 24 maps" />
</p>

## Self-hosting

Fogline runs as one container that serves the app and the game server. Create a
`docker-compose.yml`:

```yaml
services:
  fogline:
    container_name: fogline
    image: ghcr.io/axelderoeck/fogline:latest
    ports:
      - ${PORT:-3001}:3001
    environment:
      - PUID=${PUID:-1000}
      - PGID=${PGID:-1000}
    volumes:
      - ${PATH_APPDATA}:/data
    restart: unless-stopped
```

and a `.env` next to it:

```bash
PATH_APPDATA=/path/to/fogline   # where the games are stored
PORT=3001                       # the port on your server
PUID=1000                       # owner of the data folder
PGID=1000
```

Then run `docker compose up -d` and open `http://your-server:3001`. The image
runs on `amd64` and `arm64`, so it works on most NAS devices too.

To play with people outside your home network, put Fogline behind a reverse
proxy with HTTPS. The proxy has to pass WebSocket connections on `/ws`.

## FAQ

**Do players need an account?**
No. A game is a link. Whoever opens it first becomes your opponent; after that
the game is full.

**How much time do I have for a move?**
Whoever starts the game picks 1, 2, 3, 5, 7 or 14 days per move. The time left
shows next to the name of the player who has to move, and the clock starts over
after every move. Whoever runs out of time loses the game.

**What happens if someone does not set up in time?**
Setting up gets the same time as a move. Whoever is not ready by then gets
their setup from the last game, or a random one, and the battle starts.

**What if I close the tab or lose my connection?**
The game waits for you, as long as your time lasts. Open the link again, or
pick the game under **Your games** in the menu.

**Can I switch devices during a game?**
Not yet. Your seat belongs to the browser you joined with.

**How long are games kept?**
30 days after the last move. Your name, theme, language, saved setups and the
choices for new games stay on your device.

**Can I reuse a setup?**
Yes. Save it while you set up a game, or build one on the **Setups** page, then
load it whenever you set up another game. A saved setup fits every game with the
same pieces, and you can still change it before you are ready. Setups stay on the device you saved
them on.

**Why does the board not show which enemy pieces have moved?**
Remembering that is part of the game: a piece that moved is never a mine or the
banner. The server does not send it either.

**Can we play with other pieces?**
Yes. When you start a game, open **Rules** and set how many pieces of each kind
there are. Both players get the same army. Most maps have room for 40 pieces
each; four special maps fit 50, on five rows.

**Do the maps change the rules?**
No. Every field is ten squares wide and each army sets up on its own four back
rows. A map changes the landscape, where the blocked squares are and, on some
special maps, how much room lies between the armies.

**Can I play against the computer?**
Yes. Choose **The computer** as your opponent when you start a game. It runs on
the Fogline server itself: no account, no API key and nothing to pay, whether
you use a hosted Fogline or run your own. It plays fair, seeing only what a
player in its seat would see, and it is a simple opponent that looks one move
ahead: good for practice and for learning the game. These games have no clock.

**Can someone cheat by looking at the network traffic?**
No. The server never sends the rank of a piece you are not allowed to see.

## For developers

You need Node 26 (see `.nvmrc`).

```bash
npm install
npm run dev
```

This starts the app on http://localhost:5173 with the game server on port 3001.
`npm test`, `npm run typecheck`, `npm run lint` and `npm run build` check and
build everything; `npm start` runs the production server. `CLAUDE.md` describes
the architecture, the rules engine and the protocol.

## Disclaimer

Fogline is an original game inspired by classic hidden-rank board games. It is
not affiliated with or endorsed by the makers of any of them, and it does not use
their names, artwork or logos.

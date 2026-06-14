# 🎵 Discord Music Bot — Node.js (Termux-Compatible)

An advanced, feature-rich Discord music bot built with **discord.js v14** + **DisTube**.
Runs perfectly on **Termux (Android)** — zero native modules, 100% pure JavaScript.

---

## ✨ Features

| Category | Features |
|----------|----------|
| **Playback** | YouTube, Spotify, SoundCloud, direct URLs, search with results picker |
| **Controls** | Play, Skip, Pause, Resume, Stop, Seek, Volume (0–150) |
| **Queue** | View (paginated), Remove, Move, Jump, Clear, Shuffle |
| **Repeat** | Off / Repeat Track / Repeat Queue |
| **Filters** | Bass Boost, Nightcore, Vaporwave, 8D, Karaoke, Pop, Soft, Radio, Slow, Fast, Treble |
| **Now Playing** | Live progress bar, auto-updating every 5 seconds, thumbnail |
| **Controls UI** | Interactive buttons: ⏮ ⏯ ⏭ ⏹ 🔀 + filter toggle buttons |
| **Lyrics** | Genius-powered lyrics fetching |
| **Playlists** | Save, Load, List, Delete — persistent JSON storage |
| **DJ Role** | Restrict admin commands to a specific role |
| **Auto-Leave** | Disconnects when voice channel is empty (configurable timeout) |
| **History** | View recently played tracks |
| **Autoplay** | Auto-play related songs when queue ends |

---

## 📱 Termux Setup (Android)

### 1. Install Termux
Get it from **F-Droid** (not Play Store — the Play Store version is outdated).

### 2. Update & Install Dependencies
```bash
pkg update && pkg upgrade -y
pkg install nodejs-lts -y
pkg install git -y
pkg install ffmpeg -y
```

> **ffmpeg** is required for audio streaming. This is the only system dependency.

### 3. Clone / Transfer the Bot
```bash
# If using git:
cd ~/ && git clone <your-repo-url> discord-music-bot && cd discord-music-bot

# Or if you transferred the files:
cd ~/discord-music-bot
```

### 4. Install Node Packages
```bash
npm install
```
All packages are pure JavaScript — **no compilation needed**, no native modules.

### 5. Configure
```bash
cp .env.example .env
nano .env
```
Set at minimum:
- `DISCORD_TOKEN` — your bot token from [Discord Developer Portal](https://discord.com/developers/applications)

Optional:
- `SPOTIFY_CLIENT_ID` + `SPOTIFY_CLIENT_SECRET` — for Spotify playback
- `GENIUS_ACCESS_TOKEN` — for `/lyrics` command

### 6. Run
```bash
node index.js
```

### 7. Keep Running in Background (Termux)
```bash
# Using nohup:
nohup node index.js > output.log 2>&1 &

# Using tmux (recommended):
pkg install tmux -y
tmux new -s bot
node index.js
# Press Ctrl+B then D to detach. Reattach with: tmux attach -t bot

# Using pm2:
npm install -g pm2
pm2 start index.js --name music-bot
pm2 save
pm2 startup
```

---

## 💻 Desktop / VPS Setup

```bash
# Requires Node.js 18+ and ffmpeg
git clone <your-repo-url> && cd discord-music-bot
npm install
cp .env.example .env
# Edit .env with your token
node index.js
```

---

## 🛠 Discord Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click **New Application** → give it a name
3. Go to **Bot** → Copy the **Token** → paste in `.env`
4. Enable **Message Content Intent** and **Server Members Intent** under Bot
5. Go to **OAuth2 → URL Generator**:
   - Scopes: `bot`, `applications.commands`
   - Permissions: `Connect`, `Speak`, `Use Voice Activity`, `Send Messages`, `Embed Links`, `Use External Emojis`, `Add Reactions`, `Manage Messages`
6. Invite the bot using the generated URL

---

## 📁 Project Structure

```
discord-music-bot/
├── index.js              # Entry point — boots bot, connects DisTube
├── package.json          # Dependencies (all pure JS)
├── .env.example          # Configuration template
├── commands/             # Slash command files
│   ├── play.js           # /play — Play a song
│   ├── skip.js           # /skip — Skip current track
│   ├── pause.js          # /pause — Pause playback
│   ├── resume.js         # /resume — Resume playback
│   ├── stop.js           # /stop — Stop & clear queue
│   ├── nowplaying.js     # /nowplaying — Show current track
│   ├── seek.js           # /seek — Seek to position
│   ├── volume.js         # /volume — Set volume
│   ├── repeat.js         # /repeat — Repeat mode
│   ├── shuffle.js        # /shuffle — Shuffle queue
│   ├── queue.js          # /queue — View queue (paginated)
│   ├── remove.js         # /remove — Remove from queue
│   ├── move.js           # /move — Move track in queue
│   ├── jump.js           # /jump — Jump to track
│   ├── clear.js          # /clear — Clear queue
│   ├── filter.js         # /filter — Toggle filter
│   ├── filters.js        # /filters — List filters
│   ├── history.js        # /history — Recent tracks
│   ├── lyrics.js         # /lyrics — Fetch lyrics
│   ├── join.js           # /join — Join voice
│   ├── leave.js          # /leave — Leave voice
│   ├── autoplay.js       # /autoplay — Toggle autoplay
│   ├── playlist-save.js  # Save queue as playlist
│   ├── playlist-load.js  # Load saved playlist
│   ├── playlist-list.js  # List playlists
│   ├── playlist-delete.js# Delete playlist
│   ├── djrole.js         # /djrole — Set DJ role
│   └── help.js           # /help — Command reference
├── handlers/
│   └── events.js         # DisTube + Discord event handlers
├── utils/
│   ├── embeds.js         # Embed builders, progress bars, buttons
│   ├── musicManager.js   # Filter presets, repeat mode, DJ logic
│   ├── db.js             # JSON file persistence
│   └── loader.js         # Command loader & registrar
└── data/
    └── bot_data.json     # Auto-generated persistent data
```

---

## 🎛 Commands Quick Reference

| Command | Description |
|---------|-------------|
| `/play <query>` | Play a song (YouTube, Spotify, SoundCloud, URL) |
| `/skip` | Skip current track |
| `/pause` | Pause playback |
| `/resume` | Resume playback |
| `/stop` | Stop and clear queue |
| `/nowplaying` | Show current track with progress |
| `/seek <time>` | Seek (e.g. `2:30` or `120`) |
| `/volume <0-150>` | Set volume |
| `/repeat <off\|track\|queue>` | Repeat mode |
| `/shuffle` | Shuffle the queue |
| `/queue [page]` | View queue (paginated buttons) |
| `/remove <pos>` | Remove track from queue |
| `/move <from> <to>` | Move track to new position |
| `/jump <pos>` | Jump to specific track |
| `/clear` | Clear entire queue |
| `/filter <preset>` | Toggle audio filter |
| `/filters` | List all filter presets |
| `/history` | Recently played tracks |
| `/lyrics <title>` | Fetch song lyrics |
| `/autoplay` | Toggle autoplay |
| `/playlist-save <name>` | Save queue as playlist |
| `/playlist-load <name>` | Load saved playlist |
| `/playlist-list` | List your playlists |
| `/playlist-delete <name>` | Delete a playlist |
| `/djrole [role]` | Set DJ role |
| `/join` | Join voice channel |
| `/leave` | Leave voice channel |
| `/help` | Full command reference |

---

## 🎧 Audio Filter Presets

| Preset | Effect |
|--------|--------|
| `bassboost` | Enhanced bass + normalization |
| `nightcore` | Pitched up + faster tempo |
| `vaporwave` | Slowed down + pitched up |
| `8d` | 3D rotating audio effect |
| `karaoke` | Vocal removal |
| `pop` | Pop music EQ boost |
| `soft` | Soft/dynamic compression |
| `radio` | Radio-like echo + lowpass |
| `slow` | 0.75x speed |
| `fast` | 1.5x speed |
| `treble` | Treble frequency boost |

---

## ⚙️ Environment Variables

See `.env.example` for all options. Key ones:

| Variable | Default | Description |
|----------|---------|-------------|
| `DISCORD_TOKEN` | — | **Required.** Bot token |
| `SPOTIFY_CLIENT_ID` | — | Spotify client ID (optional) |
| `SPOTIFY_CLIENT_SECRET` | — | Spotify client secret (optional) |
| `GENIUS_ACCESS_TOKEN` | — | Genius lyrics token (optional) |
| `DEFAULT_VOLUME` | 75 | Default playback volume |
| `MAX_QUEUE_SIZE` | 500 | Maximum tracks in queue |
| `LEAVE_ON_EMPTY_TIMEOUT` | 300 | Seconds before auto-leave |
| `DJ_ROLE_NAME` | DJ | DJ role name |
| `EMBED_COLOR` | 5865F2 | Embed color (hex) |

---

## 🔧 Troubleshooting (Termux)

| Issue | Solution |
|-------|----------|
| `EACCES` permission error | Run `termux-setup-storage` first |
| ffmpeg not found | `pkg install ffmpeg` |
| Bot won't play audio | Ensure ffmpeg is installed and bot has Connect + Speak permissions |
| Spotify not working | Set `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET` in `.env` |
| Commands don't show up | Bot needs `applications.commands` OAuth scope |
| Bot disconnects | Increase `LEAVE_ON_EMPTY_TIMEOUT` in `.env` |
| High CPU on Termux | Normal for audio decoding; use `tmux` to monitor |
| npm install fails | Try `npm cache clean --force` then `npm install` again |

---

## 📄 License

MIT
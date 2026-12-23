# Merry Christmas — Interactive ASCII Winter Tree

A zero-dependency HTML, CSS, and JavaScript webpage featuring:
- **Cinematic tech-style intro screen** with subtle film grain, hairline frame, slow cipher-decoded **Merry Christmas** title, and an animated rotating-border **Enter** button (unlocking browser audio playback on click).
- **Interactive glowing ASCII Christmas tree** that grows from the trunk upward with sweeping golden-white light, live mouse-tracking glow, click ripple shockwaves, spiraling comet trail, warm ground glow, and an anamorphic star flare.
- **Progressive interactive reveal** (no static clutter, no wish counters!):
  1. Click the glowing **star / tree** (or bottom pill) → sends a light ripple through the tree and slowly decodes **`Merry Christmas`** in the night sky.
  2. Click again → sends another pulse and decodes a personal **Christmas wish** written for that visit.
  3. Keep clicking to reveal fresh wishes (never repeating consecutively via `localStorage`).
- **Background MP3 music** — built-in `<audio>` player wired to `music.mp3` with smooth fade-in and Pause/Resume sync.
- **Controls:**
  - **Replay** (`R`) — restarts the build animation and resets the interactive reveals
  - **Theme** (`T`) — cycles `Classic`, `Warm Gold`, `Aurora`, and `Candy`
  - **Pause / Resume** (`Space`) — pauses or resumes both the animation and music
  - Click open sky anywhere for crystalline ASCII frost bursts

## How to Add Your MP3 Music
1. Copy your Christmas song into this folder right next to `index.html`.
2. Name it **`music.mp3`** (or open `index.html` and change `src="music.mp3"` on the `<audio id="bg-music">` tag to match your filename, e.g. `src="assets/jingle.mp3"`).
3. Refresh the page and click **Enter** — your song fades in automatically! (If no MP3 is present yet, the page still works cleanly with zero errors.)

## How to Run Locally
Open `index.html` in any modern browser — no build step required.

## How to Publish on GitHub Pages
1. Create a new repository on GitHub and upload `index.html`, `style.css`, `app.js`, `README.md`, and your `music.mp3`.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, pick `main` / `/ (root)`, and click **Save**.

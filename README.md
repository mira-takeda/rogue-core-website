# ROGUE CORE — Official Website

Official public landing page for **Rogue Core**, an independent 2.5D horizontal space-combat action roguelite built in Unity 6 by **Satoru Takeda** (Mexico).

Hosted via **GitHub Pages** from an independent public repository (`mira-takeda/rogue-core-website`). The game's Unity source code and internal production files remain private.

## Enabling Trailer & Demo Links

External buttons with unavailable destinations are hidden automatically. Once live, edit [`js/site-config.js`](js/site-config.js):

```js
window.ROGUE_CORE_CONFIG = {
  youtubeTrailerId: "YOUR_YOUTUBE_ID",
  itchDemoUrl: "https://your-page.itch.io/rogue-core"
};
```

- Setting `youtubeTrailerId` activates the privacy-enhanced `youtube-nocookie.com` embed and external watch button in the Trailer section.
- Setting `itchDemoUrl` reveals the itch.io download button in the Hero and Demo sections.

## Local Preview

Serve the repository root with any static HTTP server:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Credits

- **Rogue Core** — Created by Satoru Takeda (Independent Developer, Mexico)
- Developed with Unity 6 (URP Forward+)

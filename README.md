# Ayah Studio — Copyright-Safe Quran Video Creator

A modern, zero-build static web app for creating customizable Quran verse videos for **YouTube Shorts (9:16)**, **YouTube Landscape (16:9)**, and **Square Posts (1:1)** — rebuilt to solve the three major issues in the original Ayah Studio:

1. **Full Independent Font & Color Controls**
   - Separate sliders for **Arabic font size** (`36–112px`) and **Translation font size** (`20–64px`)
   - Independent **Arabic & Translation color pickers** with hex codes and curated preset swatches
   - Independent **line spacing**, **font families** (`Amiri Quran`, `Scheherazade New`, `Noto Naskh Arabic`, `Lateef`, `DM Sans`, `Inter`, `Lora`, `Playfair Display`, `Noto Nastaliq Urdu`), **accent/reference color**, **text shadow**, **vertical offset**, and optional **translucent glass backdrop card**
   - Built-in live contrast ratio check (WCAG luminance)

2. **Expanded Copyright-Free Backgrounds (15 Built-In + Custom Upload)**
   - **7 original, locally bundled scenic photographic backgrounds** (Mosque Twilight, Golden Lanterns, Desert Stars, Misty Peaks, Golden Forest, Ocean Dusk, Aurora Lake) — zero stock-photo claims and zero CORS canvas-export errors
   - **8 geometric Islamic pattern themes** (Emerald Sanctuary, Midnight Indigo, Desert Dusk, Olive Garden, Obsidian Gold, Royal Plum, Ocean Abyss, Warm Sand)
   - Upload your own JPG/PNG/WebP background, plus **Shade**, **Blur**, and subtle **Ken Burns zoom** controls

3. **Copyright-Safe Audio System for YouTube & Social Platforms**
   - Removed heavily Content-ID-claimed commercial reciters (**Alafasy** and **As-Sudais**) that commonly trigger copyright claims on YouTube
   - **Tier 1 · CC0 1.0 Public Domain (Zero Claim Risk):** [Copyright Free Sadaqah](https://copyright-free-sadaqah.github.io/) full-surah FLAC recordings for **22 Surahs** (`1, 93–95, 97–114`)
   - **Tier 2 · Your Own Voice / Upload (100% Yours):** Built-in per-ayah microphone recorder or single audio file upload
   - **Tier 3 · Classic Archive & Educational (Low Risk · All 114 Surahs):** Mahmoud Khalil Al-Husary (Murattal, Mujawwad, Muallim), Mohamed Siddiq El-Minshawi (Murattal, Mujawwad), Abdul Basit 'Abd us-Samad (Murattal, Mujawwad, QuranExplorer Classic), Ayman Sowaid, Muhammad Ayyoub, Ibrahim Al-Akhdar, Abdullah Basfar via [EveryAyah](https://everyayah.com/)
   - **Tier 4 · Silent Export:** Export without audio to add your own voice or YouTube Audio Library tracks later

> **Honest copyright note:** No third-party recording online can guarantee 100% immunity from false automated Content ID claims. For absolute zero-claim confidence, use **CC0 1.0 Public Domain (Copyright Free Sadaqah)** or **your own microphone recording**.

## Additional Features
- Multi-format export: **9:16**, **16:9**, and **1:1** (`MP4` when supported by your browser, `WebM` otherwise) + high-res **PNG** download
- Load **1–10 verses** or an entire short Surah in one click
- **7 translations**: Saheeh International, Muhammad Asad, Pickthall, Yusuf Ali, Jalandhry (Urdu), Ahmed Ali (Urdu), Suhel Farooq Khan (Hindi)
- Subtle live **audio waveform visualizer** rendered into the video
- One-click **YouTube description & attribution** copy button
- Local browser draft auto-save + JSON project export/import

## Running Locally
Because this is a pure static site with local JSON data files, serve it over HTTP:

```bash
# Python 3
python -m http.server 8000

# or Node.js
npx serve .
```

Then open `http://localhost:8000`.

## Deploying
Deploy directly with zero build step on **GitHub Pages**, **Netlify**, or **Vercel**.

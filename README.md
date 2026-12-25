# Ayah Studio — Quran Video Creator

A modern, zero-build static web app for creating customizable Quran verse videos for **YouTube Shorts (9:16)**, **YouTube Landscape (16:9)**, and **Square Posts (1:1)**.

## Key Features

1. **Sticky Live Preview Beside Every Section**
   - On laptops and desktops, the live canvas preview stays pinned right beside every section as you scroll through backgrounds, Arabic styling, translation styling, and layout settings — sized cleanly to fit the viewport height.

2. **Full Independent Font & Color Controls**
   - Separate sliders for **Arabic font size** (`36–112px`) and **Translation font size** (`20–64px`)
   - Independent **Arabic**, **Translation**, and **Accent/Reference** color pickers with hex codes and curated preset swatches
   - Independent **line spacing**, **font families** (`Amiri Quran`, `Scheherazade New`, `Noto Naskh Arabic`, `Lateef`, `DM Sans`, `Inter`, `Lora`, `Playfair Display`, `Noto Nastaliq Urdu`) with explicit Arabic glyph-subset loading so font changes reflect immediately on the live canvas, plus **text shadow**, **vertical offset**, and an optional **translucent glass backdrop card**
   - Live font sample previews inside each card and WCAG-style contrast ratio badges

3. **15 Built-In Backgrounds + Custom Upload**
   - **7 original, locally bundled scenic photographic backgrounds** (`assets/backgrounds/`) — zero stock-photo claims and zero CORS canvas-export errors
   - **8 geometric Islamic pattern themes**
   - Upload your own JPG/PNG/WebP background, plus **Shade**, **Blur**, and subtle **Ken Burns zoom** controls

4. **Classic Archive & Educational Audio (All 114 Surahs)**
   - Heavily claimed mainstream commercial reciters (**Alafasy** and **As-Sudais**) are excluded
   - Includes **Al-Husary** (Murattal, Mujawwad, Muallim), **El-Minshawi** (Murattal, Mujawwad), **Abdul Basit** (Murattal, Mujawwad, QuranExplorer Classic), **Ayman Sowaid** (Educational Tajweed), **Muhammad Ayyoub**, **Ibrahim Al-Akhdar**, and **Abdullah Basfar** via [EveryAyah](https://everyayah.com/)
   - Also supports **Silent video** export (with per-verse duration controls) if you prefer adding audio later in an editor
   - Optional spoken translation (`English · Ibrahim Walk`, `Urdu · Shamshad Ali Khan`)

5. **Extra Upgrades**
   - Multi-format export: **9:16**, **16:9**, and **1:1** (`MP4` when supported by your browser, `WebM` otherwise) + high-res **PNG** download
   - Load **1–10 verses** or an entire short Surah in one click
   - **7 translations**: Saheeh International, Muhammad Asad, Pickthall, Yusuf Ali, Jalandhry (Urdu), Ahmed Ali (Urdu), Suhel Farooq Khan (Hindi)
   - Subtle live **audio waveform visualizer** rendered into the video
   - One-click **YouTube description & credits** copy button
   - Local browser draft auto-save + JSON project export/import

## Running Locally
Serve over HTTP (required for local JSON data files):

```bash
python -m http.server 8000
# or
npx serve .
```

Then open `http://localhost:8000`.

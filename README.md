# Anatomy World — The Veiled Corpus

A mysterious, top-down 2D adventure game inspired by classic *The Legend of Zelda* exploration, villages, and quests—built to help you learn and master **human anatomy** directly from your own study notes.

## Features

- **Study Notes & Diagrams Upload + AI Archivist Agent**:
  - Upload `.docx`, `.md`, `.html`, `.txt`, `.csv`, `.pdf`, or diagram images (`.png`, `.jpg`, `.webp`, `.gif`, `.svg`), drag-and-drop multiple files, or paste screenshots (`Cmd+V` / `Ctrl+V`) directly at the Archivist's Desk.
  - **Automatic Diagram Extraction & Display**: Extracts images embedded inside `.docx`, `.html`, Markdown (`![alt](...)`), and `.pdf` files, lets you review/label diagrams before starting, and displays zoomable anatomy diagrams right inside NPC encounters and the Anatomical Codex.
  - **Smart Local Analyzer** works instantly with zero setup or API keys—extracting anatomical concepts and linking diagrams to matching (or visual-identification) multiple-choice riddles, hints, and note-grounded explanations.
  - **Optional Live Multimodal AI Agent Mode**: Connect your own **Gemini 2.5 Flash** or **OpenAI GPT-4o-mini** API key (stored only in your browser session) so the AI visually inspects your study notes and diagrams to craft in-world encounters.
  - **Built-in Anatomy Codex**: Play immediately with 24 handcrafted human anatomy questions across major body systems.
- **Mysterious Multi-Village World (*The Veiled Corpus*)**:
  - **Crossroads Haven**: Lantern-lit sanctuary featuring Elder Veyra, Apothecary Soren, and Wandering Archivist Mael.
  - **Osseon Ridge** *(North)*: Pale limestone arches and skeletal/muscular trials leading to the **Guardian of Structure**.
  - **Cardia Harbor** *(East)*: Crimson-lit canals and circulatory/respiratory quests leading to the **Guardian of Flow**.
  - **Synapse Hollow** *(West)*: Bioluminescent twilight forest and nervous-system riddles leading to the **Guardian of Signal**.
- **Zelda-Inspired Progression & Learning Tools**:
  - Unlock the **Lantern of Clarity** (`L`) to push back the fog and reveal hints during encounters.
  - Earn all **3 Seals of Mastery** to lift the mist across the island and receive a full study mastery report.
  - **Spaced-Repetition Review**: Any missed question is recorded in **Archivist Mael's** review ledger so you can master weak concepts later.
  - **Anatomical Codex** (`C`) & **World Map** (`M`) with automatic `localStorage` save/load.

## How to Run

No build step or server required!

1. Open `index.html` directly in any modern browser—or serve the folder with any static web server (e.g., `python3 -m http.server 8000` or GitHub Pages).
2. Upload/paste your anatomy study notes (or click **Load Sample Notes** / **Play with Built-in Anatomy Codex**).
3. Explore the villages with **WASD / Arrow keys**, talk to characters with **E / Space**, toggle your lantern with **L**, and check your **Codex (`C`)** and **Map (`M`)**.

## Project Structure

- `game.md` — Original game design plan and milestones
- `index.html` — Application shell, Archivist's Desk setup screen, HUD, and modals
- `css/styles.css` — Mysterious twilight theme and responsive layout
- `js/fallbackBank.js` — Built-in anatomy question bank, system taxonomy, and sample study notes
- `js/noteAnalyzer.js` — AI study-note analyzer (Gemini / OpenAI / Smart Local parser) and dynamic encounter assigner
- `js/worldData.js` — Tilemaps, warp portals, quests, and NPC definitions for all 4 regions
- `js/audio.js` — Procedural Web Audio API atmospheric soundscape and sound effects
- `js/engine.js` — 60fps HTML5 Canvas top-down game engine, dynamic lantern lighting, collision, and persistence
- `js/main.js` — UI wiring, dialogue/question modal, Anatomical Codex, World Map, and touch controls

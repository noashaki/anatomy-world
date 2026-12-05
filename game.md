# Anatomy World — Game Plan

## Goal

Create a mysterious, top-down 2D adventure game inspired by classic *The Legend of Zelda* exploration, villages, and quests, designed to help players learn and master human anatomy. At the start of a playthrough, the player can upload their own anatomy study notes; an AI agent analyzes the notes and transforms them into in-world questions asked by villagers, healers, archivists, and shrine guardians across the world.

All characters, regions, lore, art, and audio will be original—capturing the sense of wonder, discovery, and quest-driven exploration of classic action-adventure games without using any copyrighted franchise assets.

---

## Setting & Mysterious Theme

The game takes place in **The Veiled Corpus**, an ancient, mist-shrouded archipelago whose geography and forgotten ruins subtly echo the systems of the human body. Long ago, the Great Codex of Life shattered, leaving the island's villages shrouded in fog and its inhabitants afflicted by strange mysteries that can only be solved through anatomical knowledge.

- **Atmosphere**: Twilight skies, flickering lantern light, drifting fog, moss-covered statues, whispered rumors, cryptic stone inscriptions, and hidden paths that open as the fog recedes.
- **Villages & Regions** (each linked to an anatomical domain):
  1. **Crossroads Haven (Starting Village)** — A lantern-lit sanctuary with the Archivist's Hall, quest board, and general anatomy trials. Also houses uncategorized questions from the player's notes.
  2. **Osseon Ridge (Skeletal System)** — Pale limestone cliffs, bone-white bridges, and stonemasons seeking lost structural knowledge.
  3. **Cardia Harbor (Circulatory System)** — A misty port of crimson lanterns, canals, and tidal locks controlled by rhythmic sluice gates.
  4. **Synapse Hollow (Nervous System)** — A glowing twilight forest of bioluminescent roots, signal shrines, and quiet seers.
  5. **Alveola Spire (Respiratory System)** — Wind-carved towers and misty highlands where bellows-keepers tend the breath of the island.
  6. **Myo Grove (Muscular System)** — Deep timberlands and ancient smithies focused on tension, leverage, and movement.

*(Regions beyond Crossroads Haven can be unlocked progressively or mapped dynamically based on the topics found in the player's uploaded notes.)*

---

## Study Notes Upload & AI Agent Pipeline

At the beginning of a new game, the player visits the **Archivist's Desk** screen:

1. **Upload Study Notes**:
   - Accept `.txt`, `.md`, `.pdf`, or pasted text (with future support for images/slides).
   - Provide an optional **"Play with Built-in Anatomy Pack"** mode so the game is immediately playable without uploading notes.
2. **AI Agent Analysis**:
   - Reads and chunks the uploaded study notes.
   - Identifies key anatomical structures, locations, functions, pathways, and clinical/physiological relationships.
   - Categorizes each concept into an anatomical system (skeletal, circulatory, nervous, respiratory, muscular, digestive, general/other).
3. **Question Generation**:
   - Converts extracted concepts into a structured JSON question deck containing:
     - **Question types**: Multiple-choice, true/false with reasoning, fill-in-the-blank/identification, and short scenario riddles.
     - **Difficulty tiers**: Novice (village introductions), Adept (side quests & locks), Master (shrine guardians & boss trials).
     - **In-character framing**: Prompts adapted so NPCs ask them naturally as riddles, medical dilemmas, or ancient inscriptions.
     - **Hints & Explanations**: A subtle clue (unlocked with lantern/hints) and a clear explanation grounded directly in the player's notes.
4. **Dynamic World Assignment**:
   - Questions are distributed to NPCs and shrines matching their anatomical system.
   - If the player's notes focus heavily on one topic (e.g., cranial nerves or upper limb muscles), the agent automatically populates the active villages and shrines primarily with those notes so every encounter stays relevant to what the player is studying.

---

## Core Gameplay Loop

1. **Explore**: Move freely in top-down 2D across villages, forest paths, bridges, and ancient shrines using keyboard (WASD / Arrow keys) or touch/pointer controls. Interact with NPCs, signs, chests, and glowing runes (`E` / `Space` / Click).
2. **Talk & Accept Quests**: Villagers share mysterious rumors and assign main quests and side quests (e.g., *Restore the Canal Valves in Cardia Harbor*, *Calm the Flickering Lanterns of Synapse Hollow*, *Recover the Torn Pages of the Codex*).
3. **Knowledge Encounters**:
   - NPCs weave the AI-generated anatomy questions into dialogue.
   - **Correct answers** advance quests, lift local fog, grant **Codex Fragments**, restore Vitality Hearts, or reward exploration tools.
   - **Incorrect answers** reduce temporary focus/vitality without harsh dead ends, display a concise explanation tied to the player's notes, and schedule that concept in a **spaced-repetition queue** so a Wandering Archivist or later shrine revisits it until mastered.
4. **Unlock Relics & Areas**:
   - **Lantern of Clarity**: Reveals hidden inscriptions and grants hints during difficult questions.
   - **Aether Compass**: Points toward active quests and unmastered shrines.
   - **Seals of Mastery**: Earned by clearing village shrine trials (multi-question guardian encounters) to open new bridges and uncover the island's central mystery.
5. **Track Mastery**: Open the **Anatomical Codex** (in-game journal) at any time to view quests, map regions, unlocked lore, and mastery progress per topic from the uploaded notes.

---

## Characters & Quest Types

- **Village Elders**: Provide main storyline quests and region lore.
- **Healers & Apothecaries**: Offer side quests based on clinical/functional questions and brew Hint Elixirs.
- **Gatekeepers & Bridge Watchers**: Guard shortcuts and new regions with quick 1–3 question riddles.
- **Shrine Guardians**: Mysterious masked spirits inside dungeons/shrines that test the player with a multi-question trial to earn a Seal of Mastery.
- **Wandering Archivists**: Roaming scholars who gently re-test previously missed concepts for bonus rewards (spaced repetition).

---

## Visual & Audio Direction

- **Visuals**:
  - Atmospheric top-down 2D art (crisp pixel art or clean illustrated tiles on HTML5 Canvas).
  - Deep twilight greens, slate blues, warm amber lantern light, and subtle region-specific accents (pale ivory, muted crimson, soft cyan glow).
  - Environmental storytelling: fog layers that clear as mastery rises, animated lanterns, floating motes, expressive NPC dialogue portraits, and a clean Zelda-inspired HUD (Vitality Hearts, Codex progress, active item, mini-objective).
- **Audio**:
  - Subtle, mysterious ambient soundscapes per region (soft wind, low harmonic drones, gentle chimes for discoveries and correct answers, muffled gong for shrine trials).
  - Synthesized via Web Audio API or lightweight audio files, starting only after user input, with a visible mute toggle.

---

## Technical Architecture

- **Frontend (Game Client)**:
  - Web-based top-down 2D engine built with HTML5 Canvas + TypeScript/JavaScript (responsive for desktop and tablet/mobile viewports).
  - Modular systems: tilemap & collision, player controller, NPC/dialogue engine, quest state machine, spaced-repetition scheduler, Codex/HUD UI, and local save persistence (`localStorage`).
- **AI Agent Service (Note Analyzer & Question Generator)**:
  - Lightweight backend endpoint (or configurable API integration) that parses uploaded notes (`.txt`, `.md`, `.pdf`) and invokes an LLM agent with a strict JSON schema to output validated anatomy questions, tags, hints, explanations, and dialogue lines.
  - Graceful fallback: if no API key/network is available, load a curated local anatomy question bank or client-side note-to-flashcard parser.
- **Data Model**:
  - `StudyDeck`: Metadata about uploaded notes + list of `QuestionItem` records (id, topic, system, difficulty, prompt, npcDialogue, options/answer, hint, explanation, masteryState).
  - `SaveState`: Player position, unlocked regions, completed quests, inventory relics, Vitality Hearts, and per-question spaced-repetition history.

---

## Development Milestones

### Phase 1 — Vertical Slice (MVP)
- Study notes upload screen (`.txt`, `.md`, pasted text) + built-in fallback anatomy pack.
- AI agent pipeline converting notes into structured JSON anatomy questions.
- Playable starting village (**Crossroads Haven**) with top-down movement, collision, 4–5 interactive NPCs, dialogue box, and 1 mini-shrine trial.
- Basic quest tracker, Vitality Hearts HUD, explanation feedback on wrong answers, and local save/load.

### Phase 2 — World Expansion & Learning Depth
- Add additional themed villages (**Osseon Ridge**, **Cardia Harbor**, **Synapse Hollow**) connected by an overworld map.
- Dynamic topic-to-village routing based on the player's uploaded notes.
- Spaced-repetition Wandering Archivist, Lantern of Clarity hint mechanic, and full **Anatomical Codex** mastery dashboard.
- Support `.pdf` study note uploads.

### Phase 3 — Atmosphere & Polish
- Remaining regions (**Alveola Spire**, **Myo Grove**) and finale shrine resolving the island's mystery.
- Fog-of-war clearing tied to topic mastery, lantern lighting effects, particle ambiance, and NPC portraits.
- Ambient Web Audio soundscape, accessibility options (reduced motion, readable contrast, keyboard-only navigation), and exportable mastery summary.

---

## Acceptance Criteria

- A player can start a new game by uploading study notes (or choosing the built-in pack) and see generated anatomy questions appear in NPC dialogue.
- Every generated question includes a clear answer, hint, and explanation grounded in the uploaded notes.
- The player can explore at least one village and connected area, talk to NPCs, accept and complete quests, unlock a sealed shrine/path, and view progress in the Anatomical Codex.
- Incorrect answers teach rather than punish, scheduling missed concepts for later review.
- Game progress and the active study deck persist across page reloads.
- Controls work reliably with keyboard and pointer/touch input across desktop and smaller screens.

---

## Out of Scope (Initial Release)

- Real-time multiplayer, online leaderboards, or user accounts.
- Complex action-combat mechanics that overshadow the anatomy learning loop (encounters center on exploration, puzzles, and knowledge trials).
- Reproducing copyrighted *Legend of Zelda* characters, names, maps, sprites, or music.

(function () {
  window.AnatomyWorld = window.AnatomyWorld || {};

  const SAVE_KEY = "anatomy_world_save_v1";

  class GameEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.cb = callbacks || {};

      const WD = window.AnatomyWorld.WorldData;
      this.tileSize = WD.TILE_SIZE;
      this.cols = WD.MAP_COLS;
      this.rows = WD.MAP_ROWS;
      this.width = this.cols * this.tileSize;
      this.height = this.rows * this.tileSize;
      this.canvas.width = this.width;
      this.canvas.height = this.height;

      this.sound = new window.AnatomyWorld.SoundEngine();
      this.keys = {};
      this.touchDir = { x: 0, y: 0 };

      this.running = false;
      this.paused = false;
      this.lastTime = 0;
      this.elapsed = 0;
      this.stepSoundCooldown = 0;
      this.warpCooldown = 0;
      this.zoneFade = 0;
      this.bannerText = null;
      this.bannerTimer = 0;
      this.reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Ambient particles
      this.motes = Array.from({ length: 34 }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.4 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 14,
        vy: -5 - Math.random() * 10,
        phase: Math.random() * Math.PI * 2
      }));

      // Theme-specific decorative backdrop shapes (matching reference mockup)
      this.pinkClouds = Array.from({ length: 14 }, (_, i) => ({
        x: ((i * 137) % (this.width + 240)) - 120,
        y: ((i * 89 + 40) % (this.height - 60)) + 30,
        rx: 78 + (i % 4) * 26,
        ry: 42 + (i % 3) * 18,
        speed: 4 + (i % 3) * 2.5,
        alpha: 0.34 + (i % 3) * 0.08
      }));

      this.oceanBubbles = Array.from({ length: 26 }, (_, i) => ({
        x: ((i * 97 + 35) % this.width),
        y: ((i * 73 + 20) % this.height),
        r: 14 + ((i * 19) % 38),
        vy: 5 + (i % 4) * 2.4,
        phase: i * 0.9,
        alpha: 0.24 + (i % 3) * 0.1
      }));

      this.sparkles = [];
      this.state = null;
      this.nearbyTarget = null;
    }

    getTheme() {
      const WD = window.AnatomyWorld.WorldData;
      const themeId = (this.state && this.state.mapTheme) || "forest";
      return (WD.MAP_THEMES && WD.MAP_THEMES[themeId]) || WD.MAP_THEMES.forest;
    }

    setMapTheme(themeId) {
      const WD = window.AnatomyWorld.WorldData;
      if (!WD.MAP_THEMES || !WD.MAP_THEMES[themeId]) return;
      if (!this.state) return;
      this.state.mapTheme = themeId;
      const theme = WD.MAP_THEMES[themeId];
      const zoneDef = WD.ZONES[this.state.zone];
      if (zoneDef) {
        this.showZoneBanner(`${theme.name} — ${zoneDef.name}`, theme.tagline);
      }
      this.saveProgress();
      this.emitStateUpdate();
    }

    createFreshState(deck, mapTheme = "forest") {
      const WD = window.AnatomyWorld.WorldData;
      const { assignments, questionMap } = window.AnatomyWorld.NoteAnalyzer.assignDeckToEncounters(
        deck,
        WD.NPCS_BY_ZONE
      );

      return {
        deckMeta: {
          deckName: deck.deckName,
          modeUsed: deck.modeUsed,
          createdAt: deck.createdAt,
          totalDeckQuestions: deck.questions.length,
          deckIds: deck.questions.map((q) => q.id)
        },
        mapTheme: WD.MAP_THEMES && WD.MAP_THEMES[mapTheme] ? mapTheme : "forest",
        questionMap,
        npcAssignments: assignments,
        zone: "crossroads",
        player: {
          x: 12 * this.tileSize,
          y: 11.4 * this.tileSize,
          dir: "up",
          moving: false,
          walkCycle: 0
        },
        hints: 2,
        hasLantern: false,
        lanternActive: false,
        seals: [], // ["seal_structure", "seal_flow", "seal_signal"]
        completedNpcs: [],
        completedQuests: [],
        victoryTriggered: false,
        // mastery[questionId] = { attempts, correct, mastered, needsReview }
        mastery: {},
        reviewQueue: [],
        visitedZones: ["crossroads"]
      };
    }

    startNewGame(deck, mapTheme = "forest") {
      this.state = this.createFreshState(deck, mapTheme);
      this.keys = {};
      this.touchDir = { x: 0, y: 0 };
      this.warpCooldown = 0;
      this.saveProgress();
      this.running = true;
      this.paused = false;
      const theme = this.getTheme();
      this.showZoneBanner(`${theme.name} — Crossroads Haven`, theme.tagline);
      this.startLoop();
      this.emitStateUpdate();
    }

    loadSavedGame() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.player || !parsed.questionMap || !parsed.zone) return false;
        const WD = window.AnatomyWorld.WorldData;
        if (!WD.ZONES[parsed.zone]) {
          parsed.zone = "crossroads";
          parsed.player.x = 12 * this.tileSize;
          parsed.player.y = 11.4 * this.tileSize;
        }
        if (!parsed.mapTheme || !WD.MAP_THEMES[parsed.mapTheme]) parsed.mapTheme = "forest";
        this.state = parsed;
        this.keys = {};
        this.touchDir = { x: 0, y: 0 };
        this.warpCooldown = 0;
        this.running = true;
        this.paused = false;
        const zoneDef = WD.ZONES[this.state.zone];
        const theme = this.getTheme();
        if (zoneDef) this.showZoneBanner(`${theme.name} — ${zoneDef.name}`, zoneDef.subtitle);
        this.startLoop();
        this.emitStateUpdate();
        return true;
      } catch (_) {
        return false;
      }
    }

    hasSavedGame() {
      try {
        return Boolean(localStorage.getItem(SAVE_KEY));
      } catch (_) {
        return false;
      }
    }

    clearSavedGame() {
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch (_) {}
    }

    saveProgress() {
      if (!this.state) return;
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
      } catch (_) {
        // If embedded study images exceed localStorage quota, save a lightweight copy without large data URLs
        try {
          const lightQuestionMap = {};
          for (const [id, q] of Object.entries(this.state.questionMap || {})) {
            if (q && q.imageUrl && q.imageUrl.startsWith("data:") && q.imageUrl.length > 40000) {
              lightQuestionMap[id] = { ...q, imageUrl: null };
            } else {
              lightQuestionMap[id] = q;
            }
          }
          localStorage.setItem(SAVE_KEY, JSON.stringify({ ...this.state, questionMap: lightQuestionMap }));
        } catch (_) {}
      }
    }

    startLoop() {
      if (this._rafId) cancelAnimationFrame(this._rafId);
      this.lastTime = performance.now();
      this.render();
      const loop = (now) => {
        const dt = Math.min(0.05, (now - this.lastTime) / 1000);
        this.lastTime = now;
        if (this.running) {
          this.update(dt);
          this.render();
          this._rafId = requestAnimationFrame(loop);
        }
      };
      this._rafId = requestAnimationFrame(loop);
    }

    stopLoop() {
      this.running = false;
      if (this._rafId) cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }

    setPaused(paused) {
      this.paused = Boolean(paused);
      if (paused) {
        this.keys = {};
        this.touchDir = { x: 0, y: 0 };
      }
    }

    toggleLantern() {
      if (!this.state || !this.state.hasLantern) return false;
      this.state.lanternActive = !this.state.lanternActive;
      this.sound.playLantern();
      this.spawnSparkles(this.state.player.x, this.state.player.y, "#ffd27a", 12);
      this.saveProgress();
      this.emitStateUpdate();
      return this.state.lanternActive;
    }

    showZoneBanner(title, subtitle) {
      this.bannerText = { title, subtitle };
      this.bannerTimer = 3.2;
    }

    spawnSparkles(x, y, color, count = 16) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 25 + Math.random() * 65;
        this.sparkles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0.7 + Math.random() * 0.5,
          maxLife: 1.2,
          color,
          r: 2 + Math.random() * 2.5
        });
      }
    }

    emitStateUpdate() {
      if (this.cb.onStateChange && this.state) {
        try {
          this.cb.onStateChange(this.state, this.getObjectiveSummary());
        } catch (err) {
          if (typeof console !== "undefined" && console.error) console.error(err);
        }
      }
    }

    getObjectiveSummary() {
      if (!this.state) return "";
      if (!this.state.hasLantern) {
        return "Speak with Elder Veyra near the Obelisk in Crossroads Haven.";
      }
      if (this.state.seals.length < 3) {
        const missing = [];
        if (!this.state.seals.includes("seal_structure")) missing.push("Osseon Ridge (North)");
        if (!this.state.seals.includes("seal_flow")) missing.push("Cardia Harbor (East)");
        if (!this.state.seals.includes("seal_signal")) missing.push("Synapse Hollow (West)");
        return `Claim the remaining Seals (${this.state.seals.length}/3): ${missing.join(", ")}.`;
      }
      if (!this.state.victoryTriggered) {
        return "All 3 Seals reclaimed! Return to Elder Veyra in Crossroads Haven to lift the mist.";
      }
      if (this.state.reviewQueue.length > 0) {
        return `The Veiled Corpus is restored! Visit Archivist Mael to review ${this.state.reviewQueue.length} concept(s).`;
      }
      return "The Veiled Corpus is illuminated! Continue exploring or create new questions.";
    }

    getMasteryStats() {
      if (!this.state) return { mastered: 0, total: 0, needsReview: 0, attempts: 0, correct: 0 };
      const ids = this.state.deckMeta.deckIds || Object.keys(this.state.questionMap);
      let mastered = 0;
      let needsReview = 0;
      let attempts = 0;
      let correct = 0;

      for (const id of ids) {
        const m = this.state.mastery[id];
        if (m) {
          if (m.mastered) mastered++;
          if (m.needsReview) needsReview++;
          attempts += m.attempts || 0;
          correct += m.correct || 0;
        }
      }
      // Also count extra attempts on fallback questions if any
      for (const [id, m] of Object.entries(this.state.mastery)) {
        if (!ids.includes(id)) {
          attempts += m.attempts || 0;
          correct += m.correct || 0;
        }
      }
      return { mastered, total: ids.length, needsReview, attempts, correct };
    }

    recordAnswer(questionId, isCorrect, selfRating) {
      if (!this.state) return;
      const cur = this.state.mastery[questionId] || {
        attempts: 0,
        correct: 0,
        mastered: false,
        needsReview: false,
        lastRating: null,
        bestRating: null
      };
      cur.attempts += 1;
      if (Number.isFinite(selfRating)) {
        cur.lastRating = selfRating;
        cur.bestRating = cur.bestRating === null ? selfRating : Math.max(cur.bestRating, selfRating);
      }
      if (isCorrect) {
        cur.correct += 1;
        cur.mastered = true;
        cur.needsReview = false;
        this.state.reviewQueue = this.state.reviewQueue.filter((id) => id !== questionId);
        this.sound.playCorrect();
      } else {
        cur.needsReview = true;
        if (!this.state.reviewQueue.includes(questionId)) {
          this.state.reviewQueue.push(questionId);
        }
        this.sound.playWrong();
      }
      this.state.mastery[questionId] = cur;
      this.saveProgress();
      this.emitStateUpdate();
    }

    useHint() {
      if (!this.state) return false;
      if (this.state.hints > 0) {
        this.state.hints -= 1;
        this.sound.playLantern();
        this.saveProgress();
        this.emitStateUpdate();
        return true;
      }
      return false;
    }

    completeNpcEncounter(npc) {
      if (!this.state) return { victoryNow: false, sealAwarded: null };
      const firstTime = !this.state.completedNpcs.includes(npc.id);
      if (firstTime) {
        this.state.completedNpcs.push(npc.id);
      }

      let sealAwarded = null;
      let victoryNow = false;

      if (npc.id === "npc_elder_veyra") {
        if (!this.state.hasLantern) {
          this.state.hasLantern = true;
          this.state.lanternActive = true;
          this.state.hints += 2;
          this.sound.playLantern();
          this.spawnSparkles(this.state.player.x, this.state.player.y, "#ffd27a", 24);
        } else if (this.state.seals.length >= 3 && !this.state.victoryTriggered) {
          this.state.victoryTriggered = true;
          if (!this.state.completedQuests.includes("main_seals")) {
            this.state.completedQuests.push("main_seals");
          }
          victoryNow = true;
          this.sound.playSealUnlocked();
          this.spawnSparkles(12 * this.tileSize, 7.5 * this.tileSize, "#ffe38c", 42);
        }
      } else if (npc.role === "healer") {
        if (firstTime) {
          this.state.hints += 2;
          if (npc.questId && !this.state.completedQuests.includes(npc.questId)) {
            this.state.completedQuests.push(npc.questId);
          }
        } else if (this.state.hints < 2) {
          this.state.hints = 2;
        }
        this.sound.playLantern();
        this.spawnSparkles(this.state.player.x, this.state.player.y, "#8ef0c2", 18);
      } else if (npc.role === "guardian" && npc.sealId) {
        if (!this.state.seals.includes(npc.sealId)) {
          this.state.seals.push(npc.sealId);
          sealAwarded = npc.sealName;
          this.sound.playSealUnlocked();
          this.spawnSparkles(npc.x * this.tileSize, npc.y * this.tileSize, "#ffe38c", 32);
        }
      } else if (firstTime) {
        this.state.hints += 1;
        if (npc.questId && !this.state.completedQuests.includes(npc.questId)) {
          this.state.completedQuests.push(npc.questId);
        }
        this.spawnSparkles(npc.x * this.tileSize, npc.y * this.tileSize, "#96e8ff", 18);
      }

      this.saveProgress();
      this.emitStateUpdate();
      return { victoryNow, sealAwarded };
    }

    isSolidTile(zoneDef, col, row) {
      if (col < 0 || row < 0 || col >= this.cols || row >= this.rows) return true;
      const ch = zoneDef.map[row][col];
      return window.AnatomyWorld.WorldData.SOLID_TILES.has(ch);
    }

    canMoveTo(px, py) {
      const zoneDef = window.AnatomyWorld.WorldData.ZONES[this.state.zone];
      const radius = 11;
      const points = [
        [px - radius, py - radius],
        [px + radius, py - radius],
        [px - radius, py + radius],
        [px + radius, py + radius]
      ];
      for (const [cx, cy] of points) {
        const col = Math.floor(cx / this.tileSize);
        const row = Math.floor(cy / this.tileSize);
        if (this.isSolidTile(zoneDef, col, row)) return false;
      }
      // Collide softly with NPCs
      const npcs = window.AnatomyWorld.WorldData.NPCS_BY_ZONE[this.state.zone] || [];
      for (const npc of npcs) {
        const nx = npc.x * this.tileSize;
        const ny = npc.y * this.tileSize;
        const dist = Math.hypot(px - nx, py - ny);
        if (dist < 24) return false;
      }
      return true;
    }

    findNearbyTarget() {
      const p = this.state.player;
      const npcs = window.AnatomyWorld.WorldData.NPCS_BY_ZONE[this.state.zone] || [];
      let best = null;
      let bestDist = 58;

      for (const npc of npcs) {
        const nx = npc.x * this.tileSize;
        const ny = npc.y * this.tileSize;
        const d = Math.hypot(p.x - nx, p.y - ny);
        if (d < bestDist) {
          bestDist = d;
          best = { type: "npc", data: npc, x: nx, y: ny };
        }
      }

      if (!best) {
        const zoneDef = window.AnatomyWorld.WorldData.ZONES[this.state.zone];
        for (const sign of zoneDef.signs || []) {
          const sx = (sign.x + 0.5) * this.tileSize;
          const sy = (sign.y + 0.5) * this.tileSize;
          const d = Math.hypot(p.x - sx, p.y - sy);
          if (d < 54) {
            best = { type: "sign", data: sign, x: sx, y: sy };
            break;
          }
        }
      }

      if (!best) {
        const zoneDef = window.AnatomyWorld.WorldData.ZONES[this.state.zone];
        for (const w of zoneDef.warps || []) {
          if (!w.isDoor && !w.isExit) continue;
          const wx = (w.x + w.w / 2) * this.tileSize;
          const wy = (w.y + w.h / 2) * this.tileSize;
          const d = Math.hypot(p.x - wx, p.y - wy);
          if (d < 62) {
            best = { type: "door", data: w, x: wx, y: wy };
            break;
          }
        }
      }

      return best;
    }

    interact() {
      if (!this.state || this.paused) return;
      const target = this.findNearbyTarget();
      if (!target) return;
      if (target.type === "door") {
        this.triggerWarp(target.data);
        return;
      }
      this.sound.playInteract();
      if (target.type === "npc" && this.cb.onNpcInteract) {
        this.cb.onNpcInteract(target.data);
      } else if (target.type === "sign" && this.cb.onSignRead) {
        this.cb.onSignRead(target.data.text);
      }
    }

    triggerWarp(w) {
      if (!w || !this.state) return;
      this.state.zone = w.targetZone;
      this.state.player.x = w.targetX * this.tileSize;
      this.state.player.y = w.targetY * this.tileSize;
      this.state.player.dir = w.dir || this.state.player.dir;
      this.warpCooldown = 0.25;
      if (!this.state.visitedZones.includes(w.targetZone)) {
        this.state.visitedZones.push(w.targetZone);
      }
      this.zoneFade = 1;
      const nextZone = window.AnatomyWorld.WorldData.ZONES[w.targetZone];
      if (nextZone) {
        this.showZoneBanner(nextZone.name, nextZone.subtitle);
      }
      this.sound.playZoneTransition();
      this.saveProgress();
      this.emitStateUpdate();
    }

    checkWarps() {
      if (this.warpCooldown > 0) return;
      const zoneDef = window.AnatomyWorld.WorldData.ZONES[this.state.zone];
      const col = this.state.player.x / this.tileSize;
      const row = this.state.player.y / this.tileSize;

      for (const w of zoneDef.warps || []) {
        if (col >= w.x && col <= w.x + w.w && row >= w.y && row <= w.y + w.h) {
          this.triggerWarp(w);
          return;
        }
      }
    }

    update(dt) {
      this.elapsed += dt;
      if (this.warpCooldown > 0) this.warpCooldown = Math.max(0, this.warpCooldown - dt);
      if (this.zoneFade > 0) this.zoneFade = Math.max(0, this.zoneFade - dt * 2.4);
      if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);

      // Update ambient motes & themed clouds/bubbles
      if (!this.reducedMotion) {
        for (const m of this.motes) {
          m.x += (m.vx + Math.sin(this.elapsed + m.phase) * 6) * dt;
          m.y += m.vy * dt;
          if (m.y < -10) {
            m.y = this.height + 10;
            m.x = Math.random() * this.width;
          }
          if (m.x < -10) m.x = this.width + 10;
          if (m.x > this.width + 10) m.x = -10;
        }
        for (const cl of this.pinkClouds) {
          cl.x += cl.speed * dt;
          if (cl.x - cl.rx > this.width + 40) cl.x = -cl.rx - 40;
        }
        for (const b of this.oceanBubbles) {
          b.y -= b.vy * dt;
          if (b.y + b.r < -20) {
            b.y = this.height + b.r + 20;
          }
        }
      }

      // Update sparkles
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const sp = this.sparkles[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.96;
        sp.vy *= 0.96;
        sp.life -= dt;
        if (sp.life <= 0) this.sparkles.splice(i, 1);
      }

      if (this.paused || !this.state) return;

      let dx = this.touchDir.x;
      let dy = this.touchDir.y;
      if (this.keys["ArrowUp"] || this.keys["KeyW"]) dy -= 1;
      if (this.keys["ArrowDown"] || this.keys["KeyS"]) dy += 1;
      if (this.keys["ArrowLeft"] || this.keys["KeyA"]) dx -= 1;
      if (this.keys["ArrowRight"] || this.keys["KeyD"]) dx += 1;

      const p = this.state.player;
      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
        const speed = 158;
        const nextX = p.x + dx * speed * dt;
        const nextY = p.y + dy * speed * dt;

        if (Math.abs(dx) > Math.abs(dy)) {
          p.dir = dx < 0 ? "left" : "right";
        } else {
          p.dir = dy < 0 ? "up" : "down";
        }

        let moved = false;
        if (this.canMoveTo(nextX, p.y)) {
          p.x = nextX;
          moved = true;
        }
        if (this.canMoveTo(p.x, nextY)) {
          p.y = nextY;
          moved = true;
        }

        p.moving = moved;
        if (moved) {
          p.walkCycle += dt * 9;
          this.stepSoundCooldown -= dt;
          if (this.stepSoundCooldown <= 0) {
            this.sound.playStep();
            this.stepSoundCooldown = 0.28;
          }
          this.checkWarps();
        }
      } else {
        p.moving = false;
      }

      this.nearbyTarget = this.findNearbyTarget();
    }

    render() {
      if (!this.state) return;
      const ctx = this.ctx;
      const zoneDef = window.AnatomyWorld.WorldData.ZONES[this.state.zone];
      const theme = this.getTheme();
      const ts = this.tileSize;
      const lightSources = [];

      // 1a. Draw Ground Base + Themed Backdrop (or cozy dark surround for interiors)
      if (zoneDef.isInterior) {
        ctx.fillStyle = theme.id === "bubblegum" ? "#1c1326" : theme.id === "ocean" ? "#0f172b" : "#11161d";
        ctx.fillRect(0, 0, this.width, this.height);
      } else {
        ctx.fillStyle = theme.ground.base;
        ctx.fillRect(0, 0, this.width, this.height);
        this.drawThemeBackdrop(ctx, theme);
      }

      // 1b. Draw Non-Cottage Tiles & collect cottage clusters (RRRR spans)
      const cottages = [];
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const ch = zoneDef.map[r][c];
          const x = c * ts;
          const y = r * ts;
          if (zoneDef.isInterior) {
            this.drawInteriorTile(ctx, theme, ch, x, y, c, r, lightSources);
          } else {
            if (ch === "R" && (c === 0 || zoneDef.map[r][c - 1] !== "R")) {
              let span = 0;
              while (c + span < this.cols && zoneDef.map[r][c + span] === "R") span++;
              let doorCol = c + 1;
              if (r + 2 < this.rows) {
                for (let dc = c; dc < c + span; dc++) {
                  if (zoneDef.map[r + 2][dc] === "d") {
                    doorCol = dc;
                    break;
                  }
                }
              }
              cottages.push({ col: c, row: r, span, doorCol });
            }
            this.drawTile(ctx, zoneDef, theme, ch, x, y, c, r, lightSources);
          }
        }
      }

      // 2. Draw Signpost markers (outdoors) or subtle glowing study-note sparkles (indoors)
      for (const sign of zoneDef.signs || []) {
        const sx = sign.x * ts + ts / 2;
        const sy = sign.y * ts + ts / 2;
        if (zoneDef.isInterior) {
          const pulse = 0.55 + Math.sin(this.elapsed * 3.5 + sx) * 0.3;
          ctx.save();
          ctx.globalAlpha = pulse;
          ctx.fillStyle = "#ffe58a";
          ctx.beginPath();
          ctx.arc(sx, sy - 2, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          lightSources.push({ x: sx, y: sy, r: 42, color: "rgba(255, 224, 130, 0.28)" });
        } else {
          ctx.fillStyle = "#5c422c";
          ctx.fillRect(sx - 3, sy - 2, 6, 14);
          ctx.fillStyle = "#8a6642";
          ctx.fillRect(sx - 11, sy - 11, 22, 11);
          ctx.strokeStyle = "#2b1d12";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(sx - 11, sy - 11, 22, 11);
          ctx.fillStyle = "#f2e4c8";
          ctx.fillRect(sx - 7, sy - 8, 14, 2);
          ctx.fillRect(sx - 5, sy - 4, 10, 2);
        }
      }

      // 3. Draw Pointed-Roof Cottages (reference-style), NPCs & Player sorted by Y
      const npcs = window.AnatomyWorld.WorldData.NPCS_BY_ZONE[this.state.zone] || [];
      const drawables = [];
      for (const cot of cottages) {
        drawables.push({
          kind: "cottage",
          y: (cot.row + 3) * ts - 4,
          cot
        });
      }
      for (const npc of npcs) {
        drawables.push({
          kind: "npc",
          y: npc.y * ts,
          npc
        });
      }
      drawables.push({ kind: "player", y: this.state.player.y });
      drawables.sort((a, b) => a.y - b.y);

      for (const item of drawables) {
        if (item.kind === "cottage") {
          this.drawCottageCluster(ctx, item.cot, theme, lightSources);
        } else if (item.kind === "npc") {
          this.drawNpc(ctx, item.npc, lightSources);
        } else {
          this.drawPlayer(ctx, lightSources);
        }
      }

      // 4. Ambient floating motes
      for (const m of this.motes) {
        const alpha = 0.35 + 0.35 * Math.sin(this.elapsed * 2 + m.phase);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = theme.moteColor;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. Crisp Theme Lighting & Subtle Atmosphere
      const sealsFactor = this.state.victoryTriggered ? 1 : this.state.seals.length / 3.4;
      this.drawAtmosphere(ctx, zoneDef, theme, lightSources, sealsFactor);

      // 6. Sparkles above atmosphere
      for (const sp of this.sparkles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
        ctx.fillStyle = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 7. Interactive prompt pill above nearby NPC, Sign, or Enterable Door
      if (this.nearbyTarget && !this.paused) {
        const tx = this.nearbyTarget.x;
        const ty = this.nearbyTarget.y - 34;
        let label = zoneDef.isInterior ? "[E] Inspect Notes" : "[E] Read Sign";
        if (this.nearbyTarget.type === "npc") {
          label = `[E] ${this.nearbyTarget.data.name}`;
        } else if (this.nearbyTarget.type === "door") {
          const w = this.nearbyTarget.data;
          if (w.isExit) {
            const target = window.AnatomyWorld.WorldData.ZONES[w.targetZone];
            label = `[E] Exit to ${target ? target.name : "Outside"}`;
          } else {
            label = `[E] Enter ${w.doorLabel || "House"}`;
          }
        }
        ctx.save();
        ctx.font = "600 12px system-ui, -apple-system, sans-serif";
        const w = ctx.measureText(label).width + 18;
        ctx.fillStyle = "rgba(12, 18, 28, 0.9)";
        this.roundRect(ctx, tx - w / 2, ty - 13, w, 24, 12);
        ctx.fill();
        ctx.strokeStyle = "#e6b85c";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = "#f7eed7";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, tx, ty - 1);
        ctx.restore();
      }

      // 8. Zone edge exit arrows (high-contrast pill cues)
      this.drawWarpHints(ctx, zoneDef, theme);

      // 9. Region Title Banner
      if (this.bannerTimer > 0 && this.bannerText) {
        const alpha = Math.min(1, this.bannerTimer, (3.2 - this.bannerTimer) * 3.5);
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = "rgba(12, 18, 28, 0.84)";
        this.roundRect(ctx, this.width / 2 - 230, 22, 460, 56, 12);
        ctx.fill();
        ctx.strokeStyle = "rgba(230, 184, 92, 0.65)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "#f5dfb0";
        ctx.font = "700 17px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(this.bannerText.title, this.width / 2, 44);
        ctx.fillStyle = "#c9dce8";
        ctx.font = "500 12px system-ui, sans-serif";
        ctx.fillText(this.bannerText.subtitle, this.width / 2, 64);
        ctx.restore();
      }

      // 10. Zone transition fade
      if (this.zoneFade > 0) {
        ctx.fillStyle = `rgba(6, 10, 16, ${this.zoneFade})`;
        ctx.fillRect(0, 0, this.width, this.height);
      }
    }

    drawThemeBackdrop(ctx, theme) {
      if (theme.backdropEffect === "bubblegum-clouds") {
        // Large overlapping translucent hot-pink cloud ellipses (matching Bubblegum Sky mockup)
        ctx.save();
        for (const cl of this.pinkClouds) {
          ctx.fillStyle = `rgba(255, 102, 204, ${cl.alpha})`;
          ctx.beginPath();
          ctx.ellipse(cl.x, cl.y, cl.rx, cl.ry, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (theme.backdropEffect === "ocean-bubbles") {
        // Overlapping translucent pale-blue/silver bubbles of varied sizes (matching Water Ocean mockup)
        ctx.save();
        for (const b of this.oceanBubbles) {
          const sway = this.reducedMotion ? 0 : Math.sin(this.elapsed * 0.9 + b.phase) * 5;
          ctx.fillStyle = `rgba(210, 224, 240, ${b.alpha})`;
          ctx.beginPath();
          ctx.arc(b.x + sway, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          // Subtle inner bubble glint
          ctx.fillStyle = `rgba(255, 255, 255, ${b.alpha * 0.45})`;
          ctx.beginPath();
          ctx.arc(b.x + sway - b.r * 0.3, b.y - b.r * 0.3, Math.max(2, b.r * 0.22), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else {
        // Forest sunlit lime-green meadow dapples
        ctx.save();
        for (let i = 0; i < 12; i++) {
          const dx = ((i * 173 + 60) % this.width);
          const dy = ((i * 119 + 45) % this.height);
          ctx.fillStyle = "rgba(155, 238, 65, 0.24)";
          ctx.beginPath();
          ctx.ellipse(dx, dy, 75 + (i % 3) * 28, 36 + (i % 2) * 18, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    drawSingleHouse(ctx, x, bottomY, wallW, wallH, roofH, wallColor, roofColor, theme, showDoor, lightSources) {
      const topY = bottomY - wallH;
      const overhang = 5;

      // Soft ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
      this.roundRect(ctx, x + 3, bottomY - 5, wallW, 10, 5);
      ctx.fill();

      // Clean flat grey house body with softly rounded bottom corners (matching reference image)
      ctx.fillStyle = wallColor;
      ctx.beginPath();
      ctx.moveTo(x, topY);
      ctx.lineTo(x + wallW, topY);
      ctx.lineTo(x + wallW, bottomY - 6);
      ctx.quadraticCurveTo(x + wallW, bottomY, x + wallW - 6, bottomY);
      ctx.lineTo(x + 6, bottomY);
      ctx.quadraticCurveTo(x, bottomY, x, bottomY - 6);
      ctx.closePath();
      ctx.fill();

      // Subtle cozy door or glowing window on front cottages
      if (showDoor) {
        const doorW = Math.min(18, wallW * 0.28);
        const doorH = Math.min(24, wallH * 0.42);
        ctx.fillStyle = theme.house.door;
        this.roundRect(ctx, x + wallW / 2 - doorW / 2, bottomY - doorH, doorW, doorH, 4);
        ctx.fill();
        // Warm window above/beside
        if (wallH >= 48) {
          ctx.fillStyle = theme.house.windowGlow;
          this.roundRect(ctx, x + wallW / 2 - 7, topY + 12, 14, 12, 3);
          ctx.fill();
          lightSources.push({ x: x + wallW / 2, y: topY + 18, r: 44, color: theme.lantern.glow });
        }
      }

      // Tall crisp pointed triangular roof (signature shape of all 3 reference maps!)
      ctx.fillStyle = roofColor;
      ctx.beginPath();
      ctx.moveTo(x + wallW / 2, topY - roofH);
      ctx.lineTo(x + wallW + overhang, topY + 1);
      ctx.lineTo(x - overhang, topY + 1);
      ctx.closePath();
      ctx.fill();
    }

    drawCottageCluster(ctx, cot, theme, lightSources) {
      const ts = this.tileSize;
      const baseX = cot.col * ts;
      const baseW = cot.span * ts;
      const bottomY = (cot.row + 3) * ts - 2;

      if (cot.span >= 4) {
        // Two overlapping/side-by-side pointed-roof houses matching the reference banners!
        if (theme.id === "bubblegum") {
          this.drawSingleHouse(ctx, baseX + baseW * 0.48, bottomY - 6, baseW * 0.46, 56, 48, theme.house.backWall, theme.house.backRoof, theme, false, lightSources);
          this.drawSingleHouse(ctx, baseX + 4, bottomY, baseW * 0.46, 62, 52, theme.house.frontWall, theme.house.frontRoof, theme, false, lightSources);
          this.drawSingleHouse(ctx, baseX + baseW * 0.34, bottomY + 2, baseW * 0.34, 28, 38, theme.house.frontWall, theme.house.frontRoof, theme, false, lightSources);
        } else if (theme.id === "ocean") {
          this.drawSingleHouse(ctx, baseX + baseW * 0.48, bottomY - 4, baseW * 0.46, 60, 48, theme.house.backWall, theme.house.backRoof, theme, false, lightSources);
          this.drawSingleHouse(ctx, baseX + 4, bottomY, baseW * 0.42, 34, 42, theme.house.frontWall, theme.house.frontRoof, theme, false, lightSources);
        } else {
          this.drawSingleHouse(ctx, baseX + baseW * 0.46, bottomY - 6, baseW * 0.48, 60, 52, theme.house.backWall, theme.house.backRoof, theme, false, lightSources);
          this.drawSingleHouse(ctx, baseX + 4, bottomY, baseW * 0.48, 62, 54, theme.house.frontWall, theme.house.frontRoof, theme, false, lightSources);
        }
      } else {
        this.drawSingleHouse(ctx, baseX + 4, bottomY, baseW - 8, 56, 46, theme.house.frontWall, theme.house.frontRoof, theme, false, lightSources);
      }

      // Draw clearly aligned, warm glowing enterable doorway + welcome mat directly on the cottage's 'd' tile
      const doorCenterX = (cot.doorCol !== undefined ? cot.doorCol + 0.5 : cot.col + 1.5) * ts;
      const doorW = 24;
      const doorH = 28;
      // Welcome mat / stepping stone
      ctx.fillStyle = "rgba(255, 232, 165, 0.35)";
      this.roundRect(ctx, doorCenterX - 15, bottomY - 2, 30, 8, 3);
      ctx.fill();
      // Wooden arched doorframe
      ctx.fillStyle = theme.house.door;
      this.roundRect(ctx, doorCenterX - doorW / 2, bottomY - doorH, doorW, doorH, 6);
      ctx.fill();
      // Warm cozy interior light peeking inside the door
      ctx.fillStyle = "rgba(255, 226, 130, 0.55)";
      this.roundRect(ctx, doorCenterX - doorW / 2 + 4, bottomY - doorH + 4, doorW - 8, doorH - 6, 4);
      ctx.fill();
      // Brass doorknob
      ctx.fillStyle = "#ffe596";
      ctx.beginPath();
      ctx.arc(doorCenterX + 5, bottomY - 12, 2.2, 0, Math.PI * 2);
      ctx.fill();
      // Warm window above door if room allows
      ctx.fillStyle = theme.house.windowGlow;
      this.roundRect(ctx, doorCenterX - 7, bottomY - doorH - 18, 14, 11, 3);
      ctx.fill();
      lightSources.push({ x: doorCenterX, y: bottomY - 8, r: 54, color: theme.lantern.glow });
    }

    drawInteriorTile(ctx, theme, ch, x, y, c, r, lightSources) {
      const ts = this.tileSize;
      if (ch === "#") return;

      // Theme-harmonized cozy indoor palette
      const rugMain = theme.id === "bubblegum" ? "#8b3f82" : theme.id === "ocean" ? "#2e4b8a" : "#2e5c4a";
      const rugTrim = theme.id === "bubblegum" ? "#f0a6e8" : theme.id === "ocean" ? "#a6d2ff" : "#e6b85c";
      const wallMain = theme.id === "bubblegum" ? "#5a3d6b" : theme.id === "ocean" ? "#34466b" : "#5c422c";
      const wallTop = theme.id === "bubblegum" ? "#77528c" : theme.id === "ocean" ? "#4a6191" : "#78573b";

      // Base warm oak floorboard for all walkable tiles & furniture bases
      const plankAlt = (c + r) % 2 === 0;
      ctx.fillStyle = plankAlt ? "#6b4c33" : "#63462e";
      ctx.fillRect(x, y, ts, ts);
      ctx.fillStyle = "rgba(32, 18, 8, 0.22)";
      ctx.fillRect(x, y + ts - 2, ts, 2);
      ctx.fillRect(x + (r % 2 === 0 ? 18 : 8), y, 1.5, ts);

      if (ch === "F") return;

      if (ch === "C") {
        // Cozy woven rug
        ctx.fillStyle = rugMain;
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = rugTrim;
        ctx.globalAlpha = 0.22;
        ctx.fillRect(x + 4, y + 4, ts - 8, ts - 8);
        ctx.globalAlpha = 1;
        return;
      }

      if (ch === "E") {
        // Exit doorway threshold & welcome mat
        ctx.fillStyle = "#3a2718";
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = "#e6b85c";
        ctx.globalAlpha = 0.35 + Math.sin(this.elapsed * 3) * 0.1;
        this.roundRect(ctx, x + 3, y + 6, ts - 6, ts - 12, 6);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#ffe199";
        ctx.lineWidth = 1.5;
        this.roundRect(ctx, x + 4, y + 7, ts - 8, ts - 14, 5);
        ctx.stroke();
        lightSources.push({ x: x + ts / 2, y: y + ts / 2, r: 65, color: "rgba(255, 224, 140, 0.35)" });
        return;
      }

      if (ch === "W") {
        // Cozy timber/stone room wall
        ctx.fillStyle = wallMain;
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = wallTop;
        ctx.fillRect(x, y, ts, 10);
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.fillRect(x, y + ts - 5, ts, 5);
        return;
      }

      if (ch === "B") {
        // Tall bookshelf filled with colorful anatomy volumes
        ctx.fillStyle = "#472d1b";
        this.roundRect(ctx, x + 2, y + 2, ts - 4, ts - 4, 4);
        ctx.fill();
        ctx.fillStyle = "#2b190d";
        ctx.fillRect(x + 5, y + 6, ts - 10, 12);
        ctx.fillRect(x + 5, y + 21, ts - 10, 12);
        const bookColors = ["#d9534f", "#57d9d2", "#e6b85c", "#9b6dff", "#4fd19b", "#f0a06c"];
        for (let rowIdx = 0; rowIdx < 2; rowIdx++) {
          const by = rowIdx === 0 ? y + 7 : y + 22;
          for (let i = 0; i < 5; i++) {
            ctx.fillStyle = bookColors[(c + r + rowIdx * 3 + i) % bookColors.length];
            ctx.fillRect(x + 6 + i * 5.5, by, 4.2, 10);
          }
        }
        return;
      }

      if (ch === "T") {
        // Wooden study desk with parchment scroll & inkwell
        ctx.fillStyle = "#8a5c38";
        this.roundRect(ctx, x + 3, y + 5, ts - 6, ts - 10, 5);
        ctx.fill();
        ctx.strokeStyle = "#4d311c";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Open anatomy parchment
        ctx.fillStyle = "#f5e9cf";
        ctx.fillRect(x + 9, y + 11, 15, 16);
        ctx.fillStyle = "#9c8260";
        ctx.fillRect(x + 11, y + 14, 10, 2);
        ctx.fillRect(x + 11, y + 18, 9, 2);
        ctx.fillRect(x + 11, y + 22, 7, 2);
        // Inkpot
        ctx.fillStyle = "#232a36";
        ctx.beginPath();
        ctx.arc(x + 29, y + 15, 3, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      if (ch === "H") {
        // Stone fireplace hearth with animated warm crackling fire!
        ctx.fillStyle = "#626a75";
        this.roundRect(ctx, x + 1, y + 2, ts - 2, ts - 4, 5);
        ctx.fill();
        ctx.fillStyle = "#231a18";
        this.roundRect(ctx, x + 7, y + 10, ts - 14, ts - 14, 4);
        ctx.fill();
        const flicker = Math.sin(this.elapsed * 9 + c * 2) * 2.2;
        ctx.fillStyle = "#ff7828";
        ctx.beginPath();
        ctx.arc(x + 20, y + 24, 8 + flicker * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffe375";
        ctx.beginPath();
        ctx.arc(x + 20, y + 26, 4.5 + flicker * 0.2, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x: x + 20, y: y + 22, r: 145 + flicker * 4, color: "rgba(255, 175, 80, 0.45)" });
        return;
      }

      if (ch === "P") {
        // Apothecary / anatomical specimen shelf
        ctx.fillStyle = "#4d3522";
        this.roundRect(ctx, x + 3, y + 4, ts - 6, ts - 8, 5);
        ctx.fill();
        // Glowing flasks & specimen jars
        ctx.fillStyle = "#57d9d2";
        ctx.beginPath();
        ctx.arc(x + 12, y + 16, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ff7eb6";
        ctx.beginPath();
        ctx.arc(x + 21, y + 22, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffe082";
        ctx.beginPath();
        ctx.arc(x + 29, y + 15, 4, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x: x + 20, y: y + 18, r: 58, color: "rgba(120, 230, 220, 0.25)" });
        return;
      }

      if (ch === "l") {
        // Indoor brass floor candelabra
        ctx.fillStyle = "#a67d38";
        ctx.beginPath();
        ctx.arc(x + 20, y + 28, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(x + 18, y + 12, 4, 16);
        const flicker = Math.sin(this.elapsed * 6 + c * 3) * 0.1 + 0.92;
        ctx.fillStyle = "#ffe58a";
        ctx.beginPath();
        ctx.arc(x + 20, y + 11, 6 * flicker, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x: x + 20, y: y + 14, r: 120 * flicker, color: "rgba(255, 218, 120, 0.42)" });
      }
    }

    drawTile(ctx, zoneDef, theme, ch, x, y, c, r, lightSources) {
      const ts = this.tileSize;
      const checker = (c + r) % 2 === 0;

      // Subtle tile variation only on Forest meadow so Bubblegum clouds & Ocean bubbles shine cleanly
      if (theme.id === "forest" && checker && (ch === "." || ch === "t" || ch === "f")) {
        ctx.fillStyle = "rgba(145, 224, 58, 0.16)";
        ctx.fillRect(x, y, ts, ts);
      }

      // Cottage tiles (R, h, d) are drawn cohesively in drawCottageCluster
      if (ch === "R" || ch === "h" || ch === "d") {
        return;
      }

      if (ch === ".") {
        if ((c * 7 + r * 13) % 6 === 0) {
          ctx.fillStyle = theme.ground.grassTuft;
          ctx.fillRect(x + 10, y + 16, 3, 7);
          ctx.fillRect(x + 15, y + 19, 3, 5);
        }
        return;
      }

      if (ch === "p") {
        // Clean cool silver-grey path (matches the grey strip along the bottom of all 3 reference banners!)
        ctx.fillStyle = theme.path.fill;
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = theme.path.edge;
        ctx.fillRect(x + 5, y + 7, 10, 5);
        ctx.fillRect(x + 22, y + 24, 11, 5);
        ctx.fillStyle = theme.path.pebble;
        ctx.fillRect(x + 20, y + 9, 8, 4);
        return;
      }

      if (ch === "s") {
        // Shrine plaza tile
        ctx.fillStyle = theme.shrine.fill;
        ctx.fillRect(x, y, ts, ts);
        ctx.strokeStyle = theme.shrine.border;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2);
        return;
      }

      if (ch === "b") {
        // Bridge / pier boardwalk
        ctx.fillStyle = theme.bridge.fill;
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = theme.bridge.plank;
        for (let i = 0; i < ts; i += 8) {
          ctx.fillRect(x, y + i, ts, 2);
        }
        ctx.fillStyle = theme.bridge.highlight;
        ctx.fillRect(x + 2, y + 2, ts - 4, 3);
        return;
      }

      if (ch === "w") {
        const wave = Math.sin(this.elapsed * 2.2 + c * 0.8 + r * 0.5) * 0.5 + 0.5;
        ctx.fillStyle = theme.water.fill;
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = theme.water.ripple;
        ctx.fillRect(x + 5, y + 10 + wave * 4, 18, 3);
        ctx.fillRect(x + 16, y + 25 - wave * 3, 15, 2.5);
        return;
      }

      if (ch === "t") {
        // Stylized reference-image tree: chunky dark rounded trunk + overlapping translucent bubble circles!
        ctx.fillStyle = "rgba(0, 0, 0, 0.14)";
        ctx.beginPath();
        ctx.ellipse(x + 20, y + 35, 13, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Rounded chunky trunk (matching top banner tree)
        ctx.fillStyle = theme.tree.trunk;
        this.roundRect(ctx, x + 13, y + 18, 14, 18, 4);
        ctx.fill();

        // 7 overlapping translucent circles for lush bubbly canopy
        const offsets = [
          [-9, -2, 10],
          [9, -1, 10],
          [0, -10, 11],
          [-7, -10, 9],
          [7, -9, 9],
          [0, -2, 10],
          [11, 4, 8]
        ];
        const leaves = theme.tree.leaves;
        const seed = (c * 3 + r * 5) % leaves.length;
        for (let i = 0; i < offsets.length; i++) {
          const [ox, oy, rad] = offsets[i];
          ctx.fillStyle = leaves[(seed + i) % leaves.length];
          ctx.beginPath();
          ctx.arc(x + 20 + ox, y + 16 + oy, rad, 0, Math.PI * 2);
          ctx.fill();
        }
        return;
      }

      if (ch === "r") {
        // Smooth rounded cliff rock matching the flat-art aesthetic
        ctx.fillStyle = theme.rock.fill;
        this.roundRect(ctx, x + 2, y + 2, ts - 4, ts - 4, 8);
        ctx.fill();
        ctx.fillStyle = theme.rock.top;
        this.roundRect(ctx, x + 5, y + 4, ts - 10, 13, 5);
        ctx.fill();
        ctx.fillStyle = theme.rock.bottom;
        this.roundRect(ctx, x + 5, y + 26, ts - 10, 9, 4);
        ctx.fill();
        return;
      }

      if (ch === "l") {
        // Glowing lantern post on grey path base
        ctx.fillStyle = theme.path.fill;
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = "#3f4450";
        ctx.fillRect(x + 18, y + 12, 4, 22);
        const flicker = Math.sin(this.elapsed * 5 + c * 3) * 0.08 + 0.92;
        ctx.fillStyle = theme.lantern.bulb;
        ctx.beginPath();
        ctx.arc(x + 20, y + 11, 6.5 * flicker, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x: x + 20, y: y + 12, r: 95 * flicker, color: theme.lantern.glow });
        return;
      }

      if (ch === "g") {
        // Carved stone pillar
        ctx.fillStyle = theme.pillar.fill;
        this.roundRect(ctx, x + 8, y + 4, 24, 32, 4);
        ctx.fill();
        ctx.fillStyle = theme.pillar.cap;
        this.roundRect(ctx, x + 6, y + 2, 28, 7, 3);
        ctx.fill();
        this.roundRect(ctx, x + 6, y + 31, 28, 6, 3);
        ctx.fill();
        return;
      }

      if (ch === "f") {
        // Glowing theme flora / bubble cluster (walkable)
        const pulse = Math.sin(this.elapsed * 3 + c + r) * 0.2 + 0.8;
        ctx.fillStyle = theme.flora.color;
        ctx.beginPath();
        ctx.arc(x + 15, y + 22, 6 * pulse, 0, Math.PI * 2);
        ctx.arc(x + 26, y + 16, 4.5 * pulse, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x: x + 20, y: y + 20, r: 58 * pulse, color: theme.flora.glow });
        return;
      }

      if (ch === "o") {
        // Codex Obelisk / Shrine Altar
        ctx.fillStyle = theme.shrine.fill;
        ctx.fillRect(x, y, ts, ts);
        const seals = this.state.seals.length;
        const glow = 0.65 + Math.sin(this.elapsed * 2.5) * 0.15 + seals * 0.08;
        ctx.fillStyle = theme.obelisk.body;
        ctx.beginPath();
        ctx.moveTo(x + 20, y + 2);
        ctx.lineTo(x + 32, y + 34);
        ctx.lineTo(x + 8, y + 34);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = theme.obelisk.core;
        ctx.globalAlpha = Math.min(1, glow);
        ctx.beginPath();
        ctx.arc(x + 20, y + 18, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        lightSources.push({
          x: x + 20,
          y: y + 18,
          r: 120 + seals * 20,
          color: theme.obelisk.glow
        });
      }
    }

    drawNpc(ctx, npc, lightSources) {
      const x = npc.x * this.tileSize;
      const y = npc.y * this.tileSize;
      const bob = Math.sin(this.elapsed * 2.6 + x) * 1.5;

      // Ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(x, y + 13, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (npc.role === "lectern") {
        // Ornate glowing study lectern with open golden book
        ctx.fillStyle = "#5c3b20";
        ctx.fillRect(x - 5, y - 4, 10, 16);
        ctx.fillRect(x - 12, y + 9, 24, 5);
        ctx.fillStyle = "#7a502d";
        this.roundRect(ctx, x - 16, y - 16 + bob * 0.4, 32, 16, 4);
        ctx.fill();
        // Open glowing pages
        ctx.fillStyle = "#fff5d6";
        ctx.fillRect(x - 13, y - 14 + bob * 0.4, 12, 11);
        ctx.fillRect(x + 1, y - 14 + bob * 0.4, 12, 11);
        ctx.strokeStyle = npc.colors.trim;
        ctx.lineWidth = 1.6;
        ctx.strokeRect(x - 13, y - 14 + bob * 0.4, 26, 11);
        lightSources.push({ x, y: y - 8, r: 115, color: "rgba(87, 217, 210, 0.42)" });
      } else if (npc.role === "relic") {
        // Whispering Runestone sprite
        ctx.fillStyle = npc.colors.cloak;
        ctx.beginPath();
        ctx.moveTo(x, y - 18 + bob);
        ctx.lineTo(x + 12, y + 10);
        ctx.lineTo(x - 12, y + 10);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = npc.colors.trim;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, y - 9 + bob);
        ctx.lineTo(x, y + 4);
        ctx.moveTo(x - 5, y - 3 + bob);
        ctx.lineTo(x + 5, y - 3 + bob);
        ctx.stroke();
        lightSources.push({ x, y, r: 90, color: "rgba(110, 245, 255, 0.4)" });
      } else {
        // Character sprite (Zelda-inspired hooded cloak / guardian)
        if (npc.role === "guardian") {
          // Arcane ring beneath guardian
          ctx.strokeStyle = npc.colors.trim;
          ctx.lineWidth = 1.6;
          ctx.globalAlpha = 0.65;
          ctx.beginPath();
          ctx.ellipse(x, y + 12, 17, 7, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
          lightSources.push({ x, y, r: 105, color: "rgba(255, 220, 130, 0.35)" });
        }

        // Cloak body
        ctx.fillStyle = npc.colors.cloak;
        ctx.beginPath();
        ctx.moveTo(x - 11, y + 12);
        ctx.lineTo(x - 8, y - 4 + bob);
        ctx.lineTo(x + 8, y - 4 + bob);
        ctx.lineTo(x + 11, y + 12);
        ctx.closePath();
        ctx.fill();

        // Trim sash
        ctx.fillStyle = npc.colors.trim;
        ctx.fillRect(x - 3, y - 3 + bob, 6, 14);

        // Head / Mask
        ctx.fillStyle = npc.colors.skin;
        ctx.beginPath();
        ctx.arc(x, y - 9 + bob, 7.5, 0, Math.PI * 2);
        ctx.fill();

        // Hood
        ctx.fillStyle = npc.colors.hood;
        ctx.beginPath();
        ctx.arc(x, y - 11 + bob, 8.2, Math.PI, Math.PI * 2);
        ctx.fill();

        // Eyes (glowing for guardians)
        ctx.fillStyle = npc.role === "guardian" ? npc.colors.trim : "#1a1a22";
        ctx.fillRect(x - 3.5, y - 9 + bob, 2, 2);
        ctx.fillRect(x + 1.5, y - 9 + bob, 2, 2);
      }

      // Status indicator badge above NPC
      const completed = this.state.completedNpcs.includes(npc.id);
      const isElderVictoryReady =
        npc.id === "npc_elder_veyra" && this.state.seals.length >= 3 && !this.state.victoryTriggered;
      const isArchivistActive = npc.role === "archivist" && this.state.reviewQueue.length > 0;
      const isLectern = npc.role === "lectern";

      if (isLectern || isArchivistActive || isElderVictoryReady || (!completed && npc.role !== "archivist")) {
        const badgeY = y - 27 + Math.sin(this.elapsed * 4 + x) * 2.5;
        ctx.save();
        ctx.fillStyle = isLectern || isArchivistActive ? "#57d9d2" : npc.role === "guardian" || isElderVictoryReady ? "#ffd25a" : "#f0c869";
        ctx.beginPath();
        ctx.arc(x, badgeY, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#101622";
        ctx.font = "800 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(isLectern ? "✦" : isArchivistActive ? "?" : "!", x, badgeY + 0.5);
        ctx.restore();
      }
    }

    drawPlayer(ctx, lightSources) {
      const p = this.state.player;
      const stepBob = p.moving ? Math.abs(Math.sin(p.walkCycle)) * 2.5 : 0;

      // Shadow
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 13, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Traveler's Emerald Cloak
      ctx.fillStyle = "#266e53";
      ctx.beginPath();
      ctx.moveTo(p.x - 10, p.y + 12);
      ctx.lineTo(p.x - 8, p.y - 4 - stepBob);
      ctx.lineTo(p.x + 8, p.y - 4 - stepBob);
      ctx.lineTo(p.x + 10, p.y + 12);
      ctx.closePath();
      ctx.fill();

      // Belt & gold buckle
      ctx.fillStyle = "#3d2a1d";
      ctx.fillRect(p.x - 8, p.y + 3 - stepBob, 16, 3);
      ctx.fillStyle = "#e6b85c";
      ctx.fillRect(p.x - 2, p.y + 3 - stepBob, 4, 3);

      // Head
      ctx.fillStyle = "#eccbb0";
      ctx.beginPath();
      ctx.arc(p.x, p.y - 9 - stepBob, 7.5, 0, Math.PI * 2);
      ctx.fill();

      // Adventurer Hood / Cap
      ctx.fillStyle = "#1c543f";
      ctx.beginPath();
      ctx.arc(p.x, p.y - 11 - stepBob, 8.2, Math.PI * 0.95, Math.PI * 2.05);
      ctx.fill();

      // Facing eyes
      if (p.dir !== "up") {
        const ex = p.dir === "left" ? -3 : p.dir === "right" ? 3 : 0;
        ctx.fillStyle = "#141820";
        ctx.fillRect(p.x - 3.5 + ex * 0.6, p.y - 9 - stepBob, 2, 2.2);
        ctx.fillRect(p.x + 1.5 + ex * 0.6, p.y - 9 - stepBob, 2, 2.2);
      }

      // Carried Lantern of Clarity
      const lx = p.x + (p.dir === "left" ? -12 : 12);
      const ly = p.y + 1 - stepBob;
      if (this.state.hasLantern && this.state.lanternActive) {
        ctx.fillStyle = "#ffe082";
        ctx.beginPath();
        ctx.arc(lx, ly, 4, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x: lx, y: ly, r: 175, color: "rgba(255, 215, 125, 0.52)" });
      } else {
        lightSources.push({ x: p.x, y: p.y, r: 95, color: "rgba(190, 215, 235, 0.28)" });
      }
    }

    drawAtmosphere(ctx, zoneDef, theme, lightSources, sealsFactor) {
      // Gentle luminous glow without muddying the vibrant Forest / Bubblegum / Ocean palettes
      ctx.save();
      ctx.fillStyle = theme.tint;
      ctx.fillRect(0, 0, this.width, this.height);

      // Soft glowing aura around lanterns, shrines, and player's Lantern of Clarity
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.72;
      for (const ls of lightSources) {
        const grad = ctx.createRadialGradient(ls.x, ls.y, 4, ls.x, ls.y, ls.r);
        grad.addColorStop(0, ls.color);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ls.x, ls.y, ls.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Subtle dreamy mist wisps outdoors only (cozy & crisp indoors!)
      if (!zoneDef.isInterior && !this.state.victoryTriggered) {
        const fogOpacity = Math.max(0.02, 0.14 - sealsFactor * 0.1);
        ctx.save();
        ctx.globalAlpha = fogOpacity;
        ctx.fillStyle = theme.fogColor;
        const shift = this.reducedMotion ? 0 : (this.elapsed * 16) % (this.width + 260);
        for (let i = 0; i < 3; i++) {
          const fx = ((shift + i * 360) % (this.width + 260)) - 130;
          const fy = 110 + i * 195 + Math.sin(this.elapsed * 0.5 + i) * 18;
          ctx.beginPath();
          ctx.ellipse(fx, fy, 170, 42, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    drawWarpHints(ctx, zoneDef, theme) {
      ctx.save();
      const pulse = 0.82 + Math.sin(this.elapsed * 3.5) * 0.16;
      ctx.globalAlpha = pulse;
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.textBaseline = "middle";

      for (const w of zoneDef.warps || []) {
        if (w.isDoor) continue;
        const cx = (w.x + w.w / 2) * this.tileSize;
        const cy = (w.y + w.h / 2) * this.tileSize;
        const target = window.AnatomyWorld.WorldData.ZONES[w.targetZone];
        let text = "";
        let tx = cx;
        let ty = cy;
        if (w.isExit) {
          text = `▼ Exit to ${target ? target.name : "Outside"}`;
          ty = cy + 34;
        } else if (w.y === 0) {
          text = `▲ ${target.name}`;
          ty = 15;
        } else if (w.y >= this.rows - 1) {
          text = `▼ ${target.name}`;
          ty = this.height - 15;
        } else if (w.x === 0) {
          text = `◀ ${target.name}`;
          tx = 64;
        } else if (w.x >= this.cols - 1) {
          text = `${target.name} ▶`;
          tx = this.width - 64;
        }
        if (!text) continue;
        const tw = ctx.measureText(text).width + 16;
        ctx.fillStyle = theme.warpBg;
        this.roundRect(ctx, tx - tw / 2, ty - 10, tw, 20, 10);
        ctx.fill();
        ctx.fillStyle = theme.warpLabel;
        ctx.textAlign = "center";
        ctx.fillText(text, tx, ty + 0.5);
      }
      ctx.restore();
    }

    roundRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  }

  window.AnatomyWorld.GameEngine = GameEngine;
})();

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
      this.zoneFade = 0;
      this.bannerText = null;
      this.bannerTimer = 0;
      this.reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Ambient particles
      this.motes = Array.from({ length: 34 }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.2 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 14,
        vy: -5 - Math.random() * 10,
        phase: Math.random() * Math.PI * 2
      }));

      this.sparkles = [];
      this.state = null;
      this.nearbyTarget = null;
    }

    createFreshState(deck) {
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
        hearts: 5,
        maxHearts: 5,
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

    startNewGame(deck) {
      this.state = this.createFreshState(deck);
      this.saveProgress();
      this.running = true;
      this.paused = false;
      this.showZoneBanner("Crossroads Haven", "Lantern-Lit Sanctuary of the Shattered Codex");
      this.emitStateUpdate();
      this.startLoop();
    }

    loadSavedGame() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return false;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.player || !parsed.questionMap || !parsed.zone) return false;
        this.state = parsed;
        this.running = true;
        this.paused = false;
        const zoneDef = window.AnatomyWorld.WorldData.ZONES[this.state.zone];
        if (zoneDef) this.showZoneBanner(zoneDef.name, zoneDef.subtitle);
        this.emitStateUpdate();
        this.startLoop();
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
        this.cb.onStateChange(this.state, this.getObjectiveSummary());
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
      return "The Veiled Corpus is illuminated! Continue exploring or upload new study notes.";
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
        // Only deduct a heart for MCQ misses or low flashcard ratings (1-4)
        if (!Number.isFinite(selfRating) || selfRating <= 4) {
          this.state.hearts = Math.max(1, this.state.hearts - 1);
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
        this.state.hearts = this.state.maxHearts;
        if (firstTime) {
          this.state.hints += 2;
          if (npc.questId && !this.state.completedQuests.includes(npc.questId)) {
            this.state.completedQuests.push(npc.questId);
          }
        }
        this.sound.playLantern();
        this.spawnSparkles(this.state.player.x, this.state.player.y, "#8ef0c2", 18);
      } else if (npc.role === "guardian" && npc.sealId) {
        if (!this.state.seals.includes(npc.sealId)) {
          this.state.seals.push(npc.sealId);
          sealAwarded = npc.sealName;
          this.state.hearts = this.state.maxHearts;
          this.sound.playSealUnlocked();
          this.spawnSparkles(npc.x * this.tileSize, npc.y * this.tileSize, "#ffe38c", 32);
        }
      } else if (firstTime) {
        this.state.hints += 1;
        this.state.hearts = Math.min(this.state.maxHearts, this.state.hearts + 1);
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

      return best;
    }

    interact() {
      if (!this.state || this.paused) return;
      const target = this.findNearbyTarget();
      if (!target) return;
      this.sound.playInteract();
      if (target.type === "npc" && this.cb.onNpcInteract) {
        this.cb.onNpcInteract(target.data);
      } else if (target.type === "sign" && this.cb.onSignRead) {
        this.cb.onSignRead(target.data.text);
      }
    }

    checkWarps() {
      const zoneDef = window.AnatomyWorld.WorldData.ZONES[this.state.zone];
      const col = this.state.player.x / this.tileSize;
      const row = this.state.player.y / this.tileSize;

      for (const w of zoneDef.warps || []) {
        if (col >= w.x && col <= w.x + w.w && row >= w.y && row <= w.y + w.h) {
          this.state.zone = w.targetZone;
          this.state.player.x = w.targetX * this.tileSize;
          this.state.player.y = w.targetY * this.tileSize;
          this.state.player.dir = w.dir || this.state.player.dir;
          if (!this.state.visitedZones.includes(w.targetZone)) {
            this.state.visitedZones.push(w.targetZone);
          }
          this.zoneFade = 1;
          const nextZone = window.AnatomyWorld.WorldData.ZONES[w.targetZone];
          this.showZoneBanner(nextZone.name, nextZone.subtitle);
          this.sound.playZoneTransition();
          this.saveProgress();
          this.emitStateUpdate();
          return;
        }
      }
    }

    update(dt) {
      this.elapsed += dt;
      if (this.zoneFade > 0) this.zoneFade = Math.max(0, this.zoneFade - dt * 2.4);
      if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);

      // Update ambient motes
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
      const ts = this.tileSize;
      const lightSources = [];

      // 1. Draw Tiles
      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          const ch = zoneDef.map[r][c];
          const x = c * ts;
          const y = r * ts;
          this.drawTile(ctx, zoneDef, ch, x, y, c, r, lightSources);
        }
      }

      // 2. Draw Signpost markers (subtle wooden posts on walkable edges)
      for (const sign of zoneDef.signs || []) {
        const sx = sign.x * ts + ts / 2;
        const sy = sign.y * ts + ts / 2;
        ctx.fillStyle = "#5c422c";
        ctx.fillRect(sx - 3, sy - 2, 6, 14);
        ctx.fillStyle = "#8a6642";
        ctx.fillRect(sx - 11, sy - 11, 22, 11);
        ctx.strokeStyle = "#2b1d12";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx - 11, sy - 11, 22, 11);
        ctx.fillStyle = "#d9c29c";
        ctx.fillRect(sx - 7, sy - 8, 14, 2);
        ctx.fillRect(sx - 5, sy - 4, 10, 2);
      }

      // 3. Draw NPCs + Player sorted by Y for proper top-down depth
      const npcs = window.AnatomyWorld.WorldData.NPCS_BY_ZONE[this.state.zone] || [];
      const drawables = npcs.map((npc) => ({
        kind: "npc",
        y: npc.y * ts,
        npc
      }));
      drawables.push({ kind: "player", y: this.state.player.y });
      drawables.sort((a, b) => a.y - b.y);

      for (const item of drawables) {
        if (item.kind === "npc") {
          this.drawNpc(ctx, item.npc, lightSources);
        } else {
          this.drawPlayer(ctx, lightSources);
        }
      }

      // 4. Ambient floating motes
      const moteColor =
        zoneDef.theme === "synapse"
          ? "rgba(110, 245, 240, 0.55)"
          : zoneDef.theme === "cardia"
          ? "rgba(255, 140, 140, 0.42)"
          : "rgba(255, 224, 150, 0.42)";
      for (const m of this.motes) {
        const alpha = 0.3 + 0.35 * Math.sin(this.elapsed * 2 + m.phase);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = moteColor;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. Dynamic Twilight Lighting & Fog (lifts progressively as Seals are restored)
      const sealsFactor = this.state.victoryTriggered ? 1 : this.state.seals.length / 3.4;
      this.drawAtmosphere(ctx, zoneDef, lightSources, sealsFactor);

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

      // 7. Interactive prompt pill above nearby NPC or Sign
      if (this.nearbyTarget && !this.paused) {
        const tx = this.nearbyTarget.x;
        const ty = this.nearbyTarget.y - 34;
        const label =
          this.nearbyTarget.type === "npc"
            ? `[E] ${this.nearbyTarget.data.name}`
            : "[E] Read Sign";
        ctx.save();
        ctx.font = "600 12px system-ui, -apple-system, sans-serif";
        const w = ctx.measureText(label).width + 18;
        ctx.fillStyle = "rgba(12, 18, 28, 0.88)";
        this.roundRect(ctx, tx - w / 2, ty - 13, w, 24, 12);
        ctx.fill();
        ctx.strokeStyle = "#e6b85c";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = "#f7eed7";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label, tx, ty - 1);
        ctx.restore();
      }

      // 8. Zone edge exit arrows (subtle directional cues)
      this.drawWarpHints(ctx, zoneDef);

      // 9. Region Title Banner
      if (this.bannerTimer > 0 && this.bannerText) {
        const alpha = Math.min(1, this.bannerTimer, (3.2 - this.bannerTimer) * 3.5);
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.fillStyle = "rgba(10, 15, 24, 0.78)";
        this.roundRect(ctx, this.width / 2 - 220, 22, 440, 56, 12);
        ctx.fill();
        ctx.strokeStyle = "rgba(230, 184, 92, 0.55)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "#f5dfb0";
        ctx.font = "700 18px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillText(this.bannerText.title, this.width / 2, 44);
        ctx.fillStyle = "#a9c2cf";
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

    drawTile(ctx, zoneDef, ch, x, y, c, r, lightSources) {
      const ts = this.tileSize;
      const checker = (c + r) % 2 === 0;
      const gp = zoneDef.groundPalette;

      // Base ground under everything
      ctx.fillStyle = checker ? gp.base : gp.alt;
      ctx.fillRect(x, y, ts, ts);

      if (ch === ".") {
        // Subtle grass/moss tufts
        if ((c * 7 + r * 13) % 5 === 0) {
          ctx.fillStyle = "rgba(255,255,255,0.04)";
          ctx.fillRect(x + 8, y + 14, 3, 7);
          ctx.fillRect(x + 12, y + 17, 3, 5);
        }
        return;
      }

      if (ch === "p") {
        ctx.fillStyle = gp.path;
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = gp.pathEdge;
        ctx.fillRect(x + 4, y + 6, 10, 7);
        ctx.fillRect(x + 22, y + 20, 11, 8);
        return;
      }

      if (ch === "s") {
        // Shrine stone floor
        ctx.fillStyle = zoneDef.theme === "synapse" ? "#26404d" : "#4a4e57";
        ctx.fillRect(x, y, ts, ts);
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 1, y + 1, ts - 2, ts - 2);
        return;
      }

      if (ch === "b") {
        // Wooden bridge / harbor boardwalk
        ctx.fillStyle = "#5c412d";
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = "#453021";
        for (let i = 0; i < ts; i += 8) {
          ctx.fillRect(x, y + i, ts, 2);
        }
        ctx.fillStyle = "rgba(255,220,180,0.07)";
        ctx.fillRect(x + 2, y + 2, ts - 4, 3);
        return;
      }

      if (ch === "w") {
        const wave = Math.sin(this.elapsed * 2.2 + c * 0.8 + r * 0.5) * 0.5 + 0.5;
        ctx.fillStyle = zoneDef.theme === "cardia" ? "#1e2e3d" : "#152b3b";
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle =
          zoneDef.theme === "cardia"
            ? `rgba(217, 91, 102, ${0.12 + wave * 0.14})`
            : `rgba(110, 185, 215, ${0.1 + wave * 0.12})`;
        ctx.fillRect(x + 5, y + 10 + wave * 4, 18, 3);
        ctx.fillRect(x + 16, y + 25 - wave * 3, 15, 2.5);
        return;
      }

      if (ch === "t") {
        // Mysterious twilight pine tree
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.beginPath();
        ctx.ellipse(x + 20, y + 33, 14, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#3a281d";
        ctx.fillRect(x + 16, y + 24, 8, 12);
        const foliage = zoneDef.theme === "synapse" ? "#153d47" : "#16382b";
        const highlight = zoneDef.theme === "synapse" ? "#1f5966" : "#22523f";
        ctx.fillStyle = foliage;
        ctx.beginPath();
        ctx.moveTo(x + 20, y + 2);
        ctx.lineTo(x + 36, y + 27);
        ctx.lineTo(x + 4, y + 27);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = highlight;
        ctx.beginPath();
        ctx.moveTo(x + 20, y + 4);
        ctx.lineTo(x + 31, y + 20);
        ctx.lineTo(x + 9, y + 20);
        ctx.closePath();
        ctx.fill();
        return;
      }

      if (ch === "r") {
        // Pale limestone / cliff rock
        ctx.fillStyle = "#52555c";
        ctx.fillRect(x + 1, y + 1, ts - 2, ts - 2);
        ctx.fillStyle = "#6e7178";
        ctx.fillRect(x + 3, y + 3, ts - 8, 14);
        ctx.fillStyle = "#3b3e45";
        ctx.fillRect(x + 3, y + 26, ts - 6, 11);
        return;
      }

      if (ch === "R") {
        // Cottage gabled roof
        ctx.fillStyle = zoneDef.theme === "cardia" ? "#5c2732" : "#3b4257";
        ctx.fillRect(x, y + 4, ts, ts - 4);
        ctx.fillStyle = zoneDef.theme === "cardia" ? "#783543" : "#4e5873";
        ctx.fillRect(x, y + 4, ts, 10);
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.fillRect(x, y + ts - 4, ts, 4);
        return;
      }

      if (ch === "h" || ch === "d") {
        // Cottage stone wall + glowing window or door
        ctx.fillStyle = "#6d675c";
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = "#575249";
        ctx.fillRect(x, y + ts - 5, ts, 5);
        if (ch === "d") {
          ctx.fillStyle = "#3b281c";
          ctx.fillRect(x + 11, y + 10, 18, 30);
          ctx.fillStyle = "#e6b85c";
          ctx.fillRect(x + 24, y + 24, 3, 3);
        } else if ((c + r) % 2 === 1) {
          // Warm lit cottage window
          ctx.fillStyle = "#2b241d";
          ctx.fillRect(x + 11, y + 11, 18, 16);
          ctx.fillStyle = "#f2be63";
          ctx.fillRect(x + 13, y + 13, 14, 12);
          ctx.fillStyle = "#57402a";
          ctx.fillRect(x + 19, y + 13, 2, 12);
          ctx.fillRect(x + 13, y + 18, 14, 2);
          lightSources.push({ x: x + 20, y: y + 20, r: 58, color: "rgba(255, 195, 95, 0.25)" });
        }
        return;
      }

      if (ch === "l") {
        // Glowing lantern post
        ctx.fillStyle = gp.path;
        ctx.fillRect(x, y, ts, ts);
        ctx.fillStyle = "#2b2a2f";
        ctx.fillRect(x + 18, y + 12, 4, 22);
        const flicker = Math.sin(this.elapsed * 5 + c * 3) * 0.08 + 0.92;
        const glowColor =
          zoneDef.theme === "cardia"
            ? "rgba(255, 110, 110, 0.45)"
            : zoneDef.theme === "synapse"
            ? "rgba(90, 240, 235, 0.48)"
            : "rgba(255, 200, 105, 0.48)";
        ctx.fillStyle = zoneDef.theme === "synapse" ? "#7cf7ff" : zoneDef.theme === "cardia" ? "#ff8c8c" : "#ffd678";
        ctx.beginPath();
        ctx.arc(x + 20, y + 11, 6 * flicker, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x: x + 20, y: y + 12, r: 105 * flicker, color: glowColor });
        return;
      }

      if (ch === "g") {
        // Carved stone pillar
        ctx.fillStyle = "#7b7a75";
        ctx.fillRect(x + 8, y + 4, 24, 32);
        ctx.fillStyle = "#9c9a92";
        ctx.fillRect(x + 6, y + 2, 28, 7);
        ctx.fillRect(x + 6, y + 31, 28, 6);
        return;
      }

      if (ch === "f") {
        // Bioluminescent roots / fungi (walkable)
        const pulse = Math.sin(this.elapsed * 3 + c + r) * 0.25 + 0.75;
        ctx.fillStyle = `rgba(92, 240, 235, ${0.45 * pulse})`;
        ctx.beginPath();
        ctx.arc(x + 15, y + 22, 5, 0, Math.PI * 2);
        ctx.arc(x + 26, y + 16, 4, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x: x + 20, y: y + 20, r: 65 * pulse, color: "rgba(85, 235, 230, 0.3)" });
        return;
      }

      if (ch === "o") {
        // Shattered Codex Obelisk / Shrine Altar
        ctx.fillStyle = "#3a404a";
        ctx.fillRect(x, y, ts, ts);
        const seals = this.state.seals.length;
        const glow = 0.55 + Math.sin(this.elapsed * 2.5) * 0.15 + seals * 0.1;
        ctx.fillStyle = "#5a6370";
        ctx.beginPath();
        ctx.moveTo(x + 20, y + 2);
        ctx.lineTo(x + 32, y + 34);
        ctx.lineTo(x + 8, y + 34);
        ctx.closePath();
        ctx.fill();
        // Glowing rune core
        const coreColor =
          zoneDef.theme === "cardia"
            ? "#ff7585"
            : zoneDef.theme === "synapse"
            ? "#75fff5"
            : "#ffe082";
        ctx.fillStyle = coreColor;
        ctx.globalAlpha = Math.min(1, glow);
        ctx.beginPath();
        ctx.arc(x + 20, y + 18, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        lightSources.push({
          x: x + 20,
          y: y + 18,
          r: 135 + seals * 25,
          color:
            zoneDef.theme === "cardia"
              ? "rgba(255, 110, 125, 0.45)"
              : zoneDef.theme === "synapse"
              ? "rgba(105, 255, 245, 0.45)"
              : "rgba(255, 215, 115, 0.5)"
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

      if (npc.role === "relic") {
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

      if (isArchivistActive || isElderVictoryReady || (!completed && npc.role !== "archivist")) {
        const badgeY = y - 27 + Math.sin(this.elapsed * 4 + x) * 2.5;
        ctx.save();
        ctx.fillStyle = isArchivistActive ? "#57d9d2" : npc.role === "guardian" || isElderVictoryReady ? "#ffd25a" : "#f0c869";
        ctx.beginPath();
        ctx.arc(x, badgeY, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#101622";
        ctx.font = "800 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(isArchivistActive ? "?" : "!", x, badgeY + 0.5);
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

    drawAtmosphere(ctx, zoneDef, lightSources, sealsFactor) {
      // Soft ambient darkness overlay reduced as Seals are restored
      const baseDarkness = Math.max(0.08, 0.44 - sealsFactor * 0.34);
      ctx.save();

      // Offscreen-free soft vignette + twilight overlay
      ctx.fillStyle = zoneDef.ambientTint;
      ctx.globalAlpha = baseDarkness * 1.45;
      ctx.fillRect(0, 0, this.width, this.height);

      // Additive radial glow from lanterns, shrines, obelisk, and player's Lantern of Clarity
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 1;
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

      // Drifting mysterious fog ribbons (fade away as Seals are restored)
      if (!this.state.victoryTriggered) {
        const fogOpacity = Math.max(0.03, 0.24 - sealsFactor * 0.18);
        ctx.save();
        ctx.globalAlpha = fogOpacity;
        ctx.fillStyle = zoneDef.fogColor;
        const shift = this.reducedMotion ? 0 : (this.elapsed * 18) % (this.width + 260);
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

    drawWarpHints(ctx, zoneDef) {
      ctx.save();
      const pulse = 0.5 + Math.sin(this.elapsed * 3.5) * 0.3;
      ctx.fillStyle = `rgba(235, 200, 120, ${pulse})`;
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.textAlign = "center";

      for (const w of zoneDef.warps || []) {
        const cx = (w.x + w.w / 2) * this.tileSize;
        const cy = (w.y + w.h / 2) * this.tileSize;
        const target = window.AnatomyWorld.WorldData.ZONES[w.targetZone];
        if (w.y === 0) {
          ctx.fillText(`▲ ${target.name}`, cx, 16);
        } else if (w.y >= this.rows - 1) {
          ctx.fillText(`▼ ${target.name}`, cx, this.height - 8);
        } else if (w.x === 0) {
          ctx.textAlign = "left";
          ctx.fillText(`◀ ${target.name}`, 10, cy + 4);
        } else if (w.x >= this.cols - 1) {
          ctx.textAlign = "right";
          ctx.fillText(`${target.name} ▶`, this.width - 10, cy + 4);
        }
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
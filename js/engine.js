(function () {
  window.AnatomyWorld = window.AnatomyWorld || {};

  const LEGACY_SAVE_KEY = "anatomy_world_save_v1";
  const SAVE_SLOT_PREFIX = "anatomy_world_save_slot_";
  const ACTIVE_SLOT_KEY = "anatomy_world_active_slot_v1";
  const SAVE_SLOT_IDS = [1, 2, 3];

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
      this.floatingTexts = [];
      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.petPos = { x: 12 * this.tileSize - 24, y: 11.4 * this.tileSize };
      this.streakTrailTimer = 0;
      this.wildlife = Array.from({ length: 8 }, (_, i) => ({
        x: ((i * 123 + 70) % (this.width - 80)) + 40,
        y: ((i * 87 + 60) % (this.height - 80)) + 40,
        vx: (i % 2 === 0 ? 1 : -1) * (18 + (i % 3) * 9),
        vy: ((i % 3) - 1) * 8,
        phase: i * 1.15,
        hue: i % 4
      }));
      this.state = null;
      this.nearbyTarget = null;
      this.moveTarget = null;
      this.migrateLegacySaveIfNeeded();
      this.activeSlot = this.loadActiveSlotId();
    }

    normalizeSlotId(slotId) {
      const n = Number(slotId);
      return SAVE_SLOT_IDS.includes(n) ? n : 1;
    }

    getSlotKey(slotId) {
      return `${SAVE_SLOT_PREFIX}${this.normalizeSlotId(slotId)}`;
    }

    loadActiveSlotId() {
      try {
        const raw = localStorage.getItem(ACTIVE_SLOT_KEY);
        if (raw) return this.normalizeSlotId(raw);
      } catch (_) {}
      return 1;
    }

    setActiveSlot(slotId) {
      const id = this.normalizeSlotId(slotId);
      this.activeSlot = id;
      try {
        localStorage.setItem(ACTIVE_SLOT_KEY, String(id));
      } catch (_) {}
      return id;
    }

    migrateLegacySaveIfNeeded() {
      try {
        const legacy = localStorage.getItem(LEGACY_SAVE_KEY);
        if (!legacy) return;
        const slot1Key = this.getSlotKey(1);
        if (!localStorage.getItem(slot1Key)) {
          localStorage.setItem(slot1Key, legacy);
        }
        localStorage.removeItem(LEGACY_SAVE_KEY);
      } catch (_) {}
    }

    getSaveSlotsSummary() {
      const WD = window.AnatomyWorld.WorldData;
      return SAVE_SLOT_IDS.map((slot) => {
        try {
          const raw = localStorage.getItem(this.getSlotKey(slot));
          if (!raw) {
            return { slot, occupied: false, isActive: slot === this.activeSlot };
          }
          const data = JSON.parse(raw);
          if (!data || !data.player || !data.questionMap) {
            return { slot, occupied: false, isActive: slot === this.activeSlot };
          }
          const deckIds =
            (data.deckMeta && Array.isArray(data.deckMeta.deckIds) && data.deckMeta.deckIds.length)
              ? data.deckMeta.deckIds
              : Object.keys(data.questionMap || {});
          let mastered = 0;
          for (const id of deckIds) {
            if (data.mastery && data.mastery[id] && data.mastery[id].mastered) mastered++;
          }
          const total = deckIds.length;
          const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
          const themeId = data.mapTheme && WD.MAP_THEMES[data.mapTheme] ? data.mapTheme : "forest";
          const themeDef = WD.MAP_THEMES[themeId] || WD.MAP_THEMES.forest;
          const zoneDef = WD.ZONES[data.zone];
          const seals = Array.isArray(data.seals) ? data.seals.length : 0;
          const unlockedRealms = Array.isArray(data.unlockedRealms) && data.unlockedRealms.length
            ? data.unlockedRealms.length
            : 1;
          const deckName = (data.deckMeta && data.deckMeta.deckName) || "Study Journey";
          return {
            slot,
            occupied: true,
            isActive: slot === this.activeSlot,
            slotName: data.slotName || deckName,
            deckName,
            mapTheme: themeId,
            themeName: themeDef.name,
            themeEmoji: themeDef.emoji || "🌲",
            zoneName: zoneDef ? zoneDef.name : "Crossroads Haven",
            mastered,
            total,
            pct,
            seals,
            coins: Number.isFinite(data.coins) ? data.coins : 0,
            unlockedRealms,
            updatedAt: data.updatedAt || (data.deckMeta && data.deckMeta.createdAt) || 0
          };
        } catch (_) {
          return { slot, occupied: false, isActive: slot === this.activeSlot };
        }
      });
    }

    getMostRecentSlotId() {
      const occupied = this.getSaveSlotsSummary().filter((s) => s.occupied);
      if (occupied.length === 0) return null;
      occupied.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      return occupied[0].slot;
    }

    renameSaveSlot(slotId, newName) {
      const id = this.normalizeSlotId(slotId);
      const clean = String(newName || "").trim().slice(0, 42);
      if (!clean) return false;
      try {
        const key = this.getSlotKey(id);
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          parsed.slotName = clean;
          localStorage.setItem(key, JSON.stringify(parsed));
        }
        if (this.state && this.activeSlot === id) {
          this.state.slotName = clean;
          this.saveProgress();
          this.emitStateUpdate();
        }
        return true;
      } catch (_) {
        return false;
      }
    }

    deleteSaveSlot(slotId) {
      const id = this.normalizeSlotId(slotId);
      try {
        localStorage.removeItem(this.getSlotKey(id));
      } catch (_) {}
      if (this.state && this.activeSlot === id) {
        this.stopLoop();
        this.state = null;
      }
      return true;
    }

    getTheme() {
      const WD = window.AnatomyWorld.WorldData;
      const themeId = (this.state && this.state.mapTheme) || "forest";
      return (WD.MAP_THEMES && WD.MAP_THEMES[themeId]) || WD.MAP_THEMES.forest;
    }

    getRealmThresholds() {
      const stats = this.getMasteryStats();
      const total = stats.total || 0;
      const skyCards = total <= 0 ? 1 : Math.max(1, Math.ceil(total / 3));
      const oceanCards = total <= 0 ? 2 : Math.max(Math.min(total, skyCards + 1), Math.ceil((total * 2) / 3));
      return {
        mastered: stats.mastered,
        total,
        seals: this.state && Array.isArray(this.state.seals) ? this.state.seals.length : 0,
        forest: { cards: 0, seals: 0 },
        bubblegum: { cards: skyCards, seals: 1 },
        ocean: { cards: oceanCards, seals: 2 }
      };
    }

    getUnlockedRealms() {
      if (!this.state) return ["forest"];
      const set = new Set(Array.isArray(this.state.unlockedRealms) ? this.state.unlockedRealms : ["forest"]);
      set.add("forest");
      const t = this.getRealmThresholds();
      if (t.total > 0 && (t.mastered >= t.bubblegum.cards || t.seals >= t.bubblegum.seals)) {
        set.add("bubblegum");
      }
      if (t.total > 0 && (t.mastered >= t.ocean.cards || t.seals >= t.ocean.seals)) {
        set.add("ocean");
      }
      return ["forest", "bubblegum", "ocean"].filter((id) => set.has(id));
    }

    isRealmUnlocked(themeId) {
      if (themeId === "forest") return true;
      return this.getUnlockedRealms().includes(themeId);
    }

    checkRealmUnlocks() {
      if (!this.state) return [];
      const prev = new Set(Array.isArray(this.state.unlockedRealms) ? this.state.unlockedRealms : ["forest"]);
      prev.add("forest");
      const next = this.getUnlockedRealms();
      const newlyUnlocked = next.filter((id) => !prev.has(id));
      this.state.unlockedRealms = next;
      if (newlyUnlocked.length > 0) {
        const WD = window.AnatomyWorld.WorldData;
        for (const realmId of newlyUnlocked) {
          const def = WD.MAP_THEMES && WD.MAP_THEMES[realmId];
          const label = def ? `${def.emoji || "✨"} ${def.name}` : realmId;
          this.sound.playSealUnlocked();
          this.triggerScreenShake(6, 0.25);
          this.spawnSparkles(this.state.player.x, this.state.player.y, realmId === "ocean" ? "#88d8ff" : "#ff9de2", 34);
          this.addFloatingText(
            this.state.player.x,
            this.state.player.y - 54,
            `✨ ${label.toUpperCase()} UNLOCKED!`,
            realmId === "ocean" ? "#9ef2ff" : "#ffb8f0"
          );
          if (this.cb.onRealmUnlocked) {
            try {
              this.cb.onRealmUnlocked(realmId, def);
            } catch (_) {}
          }
        }
      }
      return newlyUnlocked;
    }

    setMapTheme(themeId) {
      const WD = window.AnatomyWorld.WorldData;
      if (!WD.MAP_THEMES || !WD.MAP_THEMES[themeId]) return false;
      if (!this.state) return false;
      if (!this.isRealmUnlocked(themeId)) return false;
      this.state.mapTheme = themeId;
      this.sound.setTheme(this.state.zone === "sanctuary" ? "sanctuary" : themeId);
      const theme = WD.MAP_THEMES[themeId];
      const zoneDef = WD.ZONES[this.state.zone];
      if (zoneDef) {
        this.showZoneBanner(`${theme.name} — ${zoneDef.name}`, theme.tagline);
      }
      this.spawnSparkles(this.state.player.x, this.state.player.y, themeId === "ocean" ? "#88d8ff" : themeId === "bubblegum" ? "#ff9de2" : "#9dff7a", 28);
      this.saveProgress();
      this.emitStateUpdate();
      return true;
    }

    ensureStateDefaults(state) {
      if (!state) return state;
      if (!Number.isFinite(state.coins)) state.coins = 0;
      if (!Number.isFinite(state.streak)) state.streak = 0;
      if (!Number.isFinite(state.bestStreak)) state.bestStreak = 0;
      if (!Number.isFinite(state.lightningBest)) state.lightningBest = 0;
      if (!Array.isArray(state.openedChests)) state.openedChests = [];
      if (!state.cosmetics) {
        state.cosmetics = {
          cloak: "emerald",
          hat: "hood",
          pet: "none",
          owned: ["cloak:emerald", "hat:hood", "pet:none"],
          decor: []
        };
      } else {
        if (!state.cosmetics.cloak) state.cosmetics.cloak = "emerald";
        if (!state.cosmetics.hat) state.cosmetics.hat = "hood";
        if (!state.cosmetics.pet) state.cosmetics.pet = "none";
        if (!Array.isArray(state.cosmetics.owned)) state.cosmetics.owned = ["cloak:emerald", "hat:hood", "pet:none"];
        if (!Array.isArray(state.cosmetics.decor)) state.cosmetics.decor = [];
      }

      // Build or repair full-deck regional pools so every card in the deck has a home region
      const deckIds = (state.deckMeta && Array.isArray(state.deckMeta.deckIds) && state.deckMeta.deckIds.length)
        ? state.deckMeta.deckIds
        : Object.keys(state.questionMap || {});
      const hasValidPools =
        state.regionPools &&
        Array.isArray(state.regionPools.osseon) &&
        Array.isArray(state.regionPools.cardia) &&
        Array.isArray(state.regionPools.synapse) &&
        state.regionPools.osseon.length + state.regionPools.cardia.length + state.regionPools.synapse.length >= deckIds.length;

      if (!hasValidPools && window.AnatomyWorld.NoteAnalyzer && typeof window.AnatomyWorld.NoteAnalyzer.buildRegionPools === "function") {
        const deckQs = deckIds.map((id) => state.questionMap[id]).filter(Boolean);
        state.regionPools = window.AnatomyWorld.NoteAnalyzer.buildRegionPools(deckQs);
      }

      let masteredNow = 0;
      for (const id of deckIds) {
        if (state.mastery && state.mastery[id] && state.mastery[id].mastered) masteredNow++;
      }
      if (!Number.isFinite(state.lastMilestone)) {
        state.lastMilestone = Math.floor(masteredNow / 10) * 10;
      }

      // Migrate older saves that completed under the old 14-card cap so the player can
      // continue their full-deck campaign while keeping all mastered cards, coins, pets & gear!
      if (deckIds.length > 0 && masteredNow < deckIds.length && state.regionPools) {
        const sealByRegion = {
          osseon: "seal_structure",
          cardia: "seal_flow",
          synapse: "seal_signal"
        };
        let reOpened = false;
        for (const [regionId, sealId] of Object.entries(sealByRegion)) {
          const pool = state.regionPools[regionId] || [];
          const hasUnmastered = pool.some((id) => !state.mastery || !state.mastery[id] || !state.mastery[id].mastered);
          if (hasUnmastered && Array.isArray(state.seals) && state.seals.includes(sealId)) {
            state.seals = state.seals.filter((s) => s !== sealId);
            reOpened = true;
          }
        }
        if (state.victoryTriggered) {
          state.victoryTriggered = false;
          if (Array.isArray(state.completedQuests)) {
            state.completedQuests = state.completedQuests.filter((q) => q !== "main_seals");
          }
          reOpened = true;
        }
        if (reOpened) {
          state._migratedToFullDeck = true;
        }
      }

      // Sync progressive Realm Unlocks (Forest -> Bubblegum Sky -> Water Ocean)
      const totalCards = deckIds.length;
      const skyCards = totalCards <= 0 ? 1 : Math.max(1, Math.ceil(totalCards / 3));
      const oceanCards = totalCards <= 0 ? 2 : Math.max(Math.min(totalCards, skyCards + 1), Math.ceil((totalCards * 2) / 3));
      const sealCount = Array.isArray(state.seals) ? state.seals.length : 0;
      const unlocked = new Set(Array.isArray(state.unlockedRealms) ? state.unlockedRealms : ["forest"]);
      unlocked.add("forest");
      if (totalCards > 0 && (masteredNow >= skyCards || sealCount >= 1)) unlocked.add("bubblegum");
      if (totalCards > 0 && (masteredNow >= oceanCards || sealCount >= 2)) unlocked.add("ocean");
      state.unlockedRealms = ["forest", "bubblegum", "ocean"].filter((id) => unlocked.has(id));
      if (!state.unlockedRealms.includes(state.mapTheme)) {
        state.mapTheme = "forest";
      }

      return state;
    }

    createFreshState(deck) {
      const WD = window.AnatomyWorld.WorldData;
      const { assignments, questionMap } = window.AnatomyWorld.NoteAnalyzer.assignDeckToEncounters(
        deck,
        WD.NPCS_BY_ZONE
      );
      const regionPools = window.AnatomyWorld.NoteAnalyzer.buildRegionPools(deck.questions);

      return {
        deckMeta: {
          deckName: deck.deckName,
          modeUsed: deck.modeUsed,
          createdAt: deck.createdAt,
          totalDeckQuestions: deck.questions.length,
          deckIds: deck.questions.map((q) => q.id)
        },
        mapTheme: "forest",
        unlockedRealms: ["forest"],
        slotName: deck.deckName || "Study Journey",
        updatedAt: Date.now(),
        questionMap,
        npcAssignments: assignments,
        regionPools,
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
        visitedZones: ["crossroads"],
        coins: 0,
        streak: 0,
        bestStreak: 0,
        lightningBest: 0,
        lastMilestone: 0,
        openedChests: [],
        cosmetics: {
          cloak: "emerald",
          hat: "hood",
          pet: "none",
          owned: ["cloak:emerald", "hat:hood", "pet:none"],
          decor: []
        }
      };
    }

    startNewGame(deck, slotId) {
      if (slotId !== undefined && slotId !== null) {
        this.setActiveSlot(slotId);
      }
      this.state = this.ensureStateDefaults(this.createFreshState(deck));
      this.keys = {};
      this.touchDir = { x: 0, y: 0 };
      this.moveTarget = null;
      this.warpCooldown = 0;
      this.petPos = { x: this.state.player.x - 24, y: this.state.player.y };
      this.sound.setTheme(this.state.mapTheme);
      this.saveProgress();
      this.running = true;
      this.paused = false;
      const theme = this.getTheme();
      this.showZoneBanner(`${theme.name} — Crossroads Haven`, `Slot ${this.activeSlot} • ${theme.tagline}`);
      this.startLoop();
      this.emitStateUpdate();
    }

    loadSavedGame(slotId) {
      try {
        const targetSlot = slotId !== undefined && slotId !== null ? this.normalizeSlotId(slotId) : this.activeSlot;
        const raw = localStorage.getItem(this.getSlotKey(targetSlot));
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
        this.setActiveSlot(targetSlot);
        this.state = this.ensureStateDefaults(parsed);
        this.keys = {};
        this.touchDir = { x: 0, y: 0 };
        this.moveTarget = null;
        this.warpCooldown = 0;
        this.petPos = { x: this.state.player.x - 24, y: this.state.player.y };
        this.sound.setTheme(this.state.zone === "sanctuary" ? "sanctuary" : this.state.mapTheme);
        this.running = true;
        this.paused = false;
        const zoneDef = WD.ZONES[this.state.zone];
        const theme = this.getTheme();
        if (this.state._migratedToFullDeck) {
          delete this.state._migratedToFullDeck;
          this.saveProgress();
          this.showZoneBanner("Full-Deck Campaign Active!", "Master every card in all 3 realms to restore the Codex");
        } else if (zoneDef) {
          this.showZoneBanner(`Slot ${this.activeSlot}: ${theme.name} — ${zoneDef.name}`, zoneDef.subtitle);
        }
        this.startLoop();
        this.emitStateUpdate();
        return true;
      } catch (_) {
        return false;
      }
    }

    hasSavedGame(slotId) {
      try {
        if (slotId !== undefined && slotId !== null) {
          return Boolean(localStorage.getItem(this.getSlotKey(slotId)));
        }
        return SAVE_SLOT_IDS.some((id) => Boolean(localStorage.getItem(this.getSlotKey(id))));
      } catch (_) {
        return false;
      }
    }

    clearSavedGame(slotId) {
      this.deleteSaveSlot(slotId !== undefined && slotId !== null ? slotId : this.activeSlot);
    }

    saveProgress() {
      if (!this.state) return false;
      this.state.updatedAt = Date.now();
      const key = this.getSlotKey(this.activeSlot);
      try {
        localStorage.setItem(key, JSON.stringify(this.state));
        return true;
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
          localStorage.setItem(key, JSON.stringify({ ...this.state, questionMap: lightQuestionMap }));
          return true;
        } catch (_) {
          // Last-resort strip of all inline data URLs so multiple save slots always fit cleanly
          try {
            const ultraLightMap = {};
            for (const [id, q] of Object.entries(this.state.questionMap || {})) {
              if (q && q.imageUrl && q.imageUrl.startsWith("data:")) {
                ultraLightMap[id] = { ...q, imageUrl: null };
              } else {
                ultraLightMap[id] = q;
              }
            }
            localStorage.setItem(key, JSON.stringify({ ...this.state, questionMap: ultraLightMap }));
            return true;
          } catch (_) {
            return false;
          }
        }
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
        this.moveTarget = null;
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

    addFloatingText(x, y, text, color = "#ffe58a") {
      this.floatingTexts.push({
        x,
        y,
        text,
        color,
        life: 1.6,
        maxLife: 1.6
      });
    }

    triggerScreenShake(intensity = 6, duration = 0.25) {
      if (this.reducedMotion) return;
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
      this.shakeTimer = Math.max(this.shakeTimer, duration);
    }

    getMasteryRatio() {
      const stats = this.getMasteryStats();
      return stats.total > 0 ? stats.mastered / stats.total : 0;
    }

    isSecretSanctuaryUnlocked() {
      if (!this.state) return false;
      return (
        this.state.victoryTriggered ||
        this.state.seals.length >= 2 ||
        this.getMasteryRatio() >= 0.5
      );
    }

    getStreakMultiplier() {
      const s = (this.state && this.state.streak) || 0;
      if (s >= 8) return 3;
      if (s >= 5) return 2;
      if (s >= 3) return 1.5;
      return 1;
    }

    getRegionForZone(zoneId) {
      const WD = window.AnatomyWorld.WorldData;
      const z = WD.ZONES && WD.ZONES[zoneId];
      const base = (z && z.parentZone) || zoneId;
      if (base === "osseon" || base === "cardia" || base === "synapse") return base;
      return null;
    }

    getRegionProgress(regionId) {
      if (!this.state || !regionId) {
        return { regionId, mastered: 0, total: 0, remaining: 0, unmasteredIds: [], bossTrialSize: 3, isFinalBossReady: true, isComplete: true };
      }
      const pool = (this.state.regionPools && this.state.regionPools[regionId]) || [];
      const validIds = pool.filter((id) => Boolean(this.state.questionMap[id]));
      const unmasteredIds = [];
      let mastered = 0;
      for (const id of validIds) {
        const m = this.state.mastery[id];
        if (m && m.mastered) mastered++;
        else unmasteredIds.push(id);
      }
      const total = validIds.length;
      const remaining = unmasteredIds.length;
      const bossTrialSize = total === 0 ? 0 : Math.min(5, Math.max(1, Math.min(total, total <= 6 ? Math.min(2, total) : Math.ceil(total * 0.18))));
      return {
        regionId,
        mastered,
        total,
        remaining,
        unmasteredIds,
        bossTrialSize,
        isFinalBossReady: remaining <= bossTrialSize,
        isComplete: remaining === 0
      };
    }

    getEncounterBatchSize() {
      const stats = this.getMasteryStats();
      if (stats.total <= 18) return 2;
      if (stats.total <= 40) return 3;
      if (stats.total <= 100) return 4;
      return 5;
    }

    getAllUnmasteredIds() {
      if (!this.state) return [];
      const deckIds = (this.state.deckMeta && this.state.deckMeta.deckIds) || Object.keys(this.state.questionMap);
      return deckIds.filter((id) => {
        if (!this.state.questionMap[id]) return false;
        const m = this.state.mastery[id];
        return !m || !m.mastered;
      });
    }

    getNextUnmasteredCards(regionId, count) {
      if (!this.state) return [];
      const targetCount = Math.max(1, count || this.getEncounterBatchSize());
      const reviewSet = new Set(this.state.reviewQueue || []);
      let pool = [];
      if (regionId) {
        const rp = this.getRegionProgress(regionId);
        // Unseen cards in this region first, then missed review cards in this region
        const unseen = rp.unmasteredIds.filter((id) => !reviewSet.has(id));
        const reviewInRegion = rp.unmasteredIds.filter((id) => reviewSet.has(id));
        pool = [...unseen, ...reviewInRegion];
      } else {
        const allUnmastered = this.getAllUnmasteredIds();
        const unseen = allUnmastered.filter((id) => !reviewSet.has(id));
        const reviewAll = allUnmastered.filter((id) => reviewSet.has(id));
        pool = [...unseen, ...reviewAll];
      }
      return pool.slice(0, targetCount);
    }

    isFullDeckMastered() {
      const stats = this.getMasteryStats();
      return stats.total > 0 && stats.mastered >= stats.total;
    }

    isVictoryReady() {
      return Boolean(this.state && this.state.seals.length >= 3 && this.isFullDeckMastered());
    }

    getScholarRank() {
      const ratio = this.getMasteryRatio();
      const seals = this.state ? this.state.seals.length : 0;
      if (ratio >= 0.95 && seals >= 3) return { title: "Grand Archivist", icon: "👑", level: 5 };
      if (ratio >= 0.65) return { title: "Master Scholar", icon: "🌟", level: 4 };
      if (ratio >= 0.35) return { title: "Anatomist", icon: "🧬", level: 3 };
      if (ratio >= 0.12) return { title: "Apprentice Healer", icon: "🌿", level: 2 };
      return { title: "Novice Seeker", icon: "🏮", level: 1 };
    }

    openChest(chest) {
      if (!this.state || !chest) return null;
      if (this.state.openedChests.includes(chest.id)) return null;
      this.state.openedChests.push(chest.id);
      const coinsEarned = chest.coins || 35;
      const hintsEarned = chest.hints || 0;
      this.state.coins += coinsEarned;
      this.state.hints += hintsEarned;
      const cx = chest.x * this.tileSize;
      const cy = chest.y * this.tileSize;
      this.sound.playChestOpen();
      this.triggerScreenShake(5, 0.22);
      this.spawnSparkles(cx, cy, "#ffe58a", 28);
      this.addFloatingText(cx, cy - 16, `+${coinsEarned} 🪙${hintsEarned ? ` +${hintsEarned} ✨` : ""}`, "#ffe58a");
      this.saveProgress();
      this.emitStateUpdate();
      return { coinsEarned, hintsEarned };
    }

    buyOrEquipItem(category, itemId) {
      if (!this.state) return { ok: false, reason: "No active game." };
      const WD = window.AnatomyWorld.WorldData;
      const list = WD.SHOP_ITEMS && WD.SHOP_ITEMS[category];
      if (!list) return { ok: false, reason: "Unknown shop category." };
      const item = list.find((it) => it.id === itemId);
      if (!item) return { ok: false, reason: "Item not found." };

      const key = `${category === "cloaks" ? "cloak" : category === "hats" ? "hat" : category === "pets" ? "pet" : "decor"}:${item.id}`;
      const isOwned = item.cost === 0 || this.state.cosmetics.owned.includes(key) || (category === "decor" && this.state.cosmetics.decor.includes(item.id));

      if (!isOwned) {
        if (this.state.coins < item.cost) {
          return { ok: false, reason: `Need ${item.cost - this.state.coins} more Gold Coins!` };
        }
        this.state.coins -= item.cost;
        this.state.cosmetics.owned.push(key);
        this.sound.playChestOpen();
        this.spawnSparkles(this.state.player.x, this.state.player.y, "#ffe58a", 24);
      } else {
        this.sound.playInteract();
      }

      if (category === "cloaks") this.state.cosmetics.cloak = item.id;
      else if (category === "hats") this.state.cosmetics.hat = item.id;
      else if (category === "pets") {
        this.state.cosmetics.pet = item.id;
        this.petPos = { x: this.state.player.x - 22, y: this.state.player.y };
      } else if (category === "decor" && !this.state.cosmetics.decor.includes(item.id)) {
        this.state.cosmetics.decor.push(item.id);
      }

      this.saveProgress();
      this.emitStateUpdate();
      return { ok: true, purchased: !isOwned, item };
    }

    fastTravelTo(zoneId) {
      const WD = window.AnatomyWorld.WorldData;
      const spawn = WD.FAST_TRAVEL_SPAWNS && WD.FAST_TRAVEL_SPAWNS[zoneId];
      const zoneDef = WD.ZONES && WD.ZONES[zoneId];
      if (!spawn || !zoneDef || !this.state) return false;
      if (zoneId === "sanctuary" && !this.isSecretSanctuaryUnlocked()) return false;
      this.triggerWarp({
        targetZone: zoneId,
        targetX: spawn.x,
        targetY: spawn.y,
        dir: spawn.dir
      });
      this.spawnSparkles(this.state.player.x, this.state.player.y, "#57d9d2", 26);
      return true;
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

      // If currently inside a region (or its cottages) whose Seal is not yet claimed, show live regional progress!
      const curRegion = this.getRegionForZone(this.state.zone);
      const regionInfo = {
        osseon: { name: "Osseon Ridge", sealId: "seal_structure", sealName: "Seal of Structure", guardian: "Guardian of Structure" },
        cardia: { name: "Cardia Harbor", sealId: "seal_flow", sealName: "Seal of Flow", guardian: "Guardian of Flow" },
        synapse: { name: "Synapse Hollow", sealId: "seal_signal", sealName: "Seal of Signal", guardian: "Guardian of Signal" }
      };

      if (curRegion && !this.state.seals.includes(regionInfo[curRegion].sealId)) {
        const rp = this.getRegionProgress(curRegion);
        const info = regionInfo[curRegion];
        if (rp.remaining === 0) {
          return `${info.name} 100% mastered! Speak with the ${info.guardian} to claim the ${info.sealName}.`;
        }
        if (rp.isFinalBossReady) {
          return `${info.name}: Final ${rp.remaining} card${rp.remaining === 1 ? "" : "s"} left! Challenge the ${info.guardian} to claim the ${info.sealName}!`;
        }
        return `${info.name}: ${rp.mastered}/${rp.total} mastered (${rp.remaining} left) — talk to villagers, cottages & the Shrine to unseal the ${info.sealName}.`;
      }

      if (this.state.seals.length < 3) {
        const missing = [];
        for (const [rId, info] of Object.entries(regionInfo)) {
          if (!this.state.seals.includes(info.sealId)) {
            const rp = this.getRegionProgress(rId);
            missing.push(`${info.name} (${rp.remaining} left)`);
          }
        }
        return `Master all 3 realms (${this.state.seals.length}/3 Seals): ${missing.join(" • ")}.`;
      }

      const stats = this.getMasteryStats();
      const totalLeft = Math.max(0, stats.total - stats.mastered);
      if (totalLeft > 0) {
        return `All 3 Seals held — master the last ${totalLeft} card${totalLeft === 1 ? "" : "s"} in your deck to restore the Veiled Corpus!`;
      }

      if (!this.state.victoryTriggered) {
        return `All 3 Seals & ${stats.mastered}/${stats.total} cards mastered! Return to Elder Veyra in Crossroads Haven!`;
      }
      if (this.state.reviewQueue.length > 0) {
        return `The Veiled Corpus is restored! Visit Archivist Mael to review ${this.state.reviewQueue.length} concept(s).`;
      }
      return "100% Codex Mastery! Enjoy Lightning Trials, Pip's Shop, or upload a new Anki deck anytime.";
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

    recordAnswer(questionId, isCorrect, selfRating, opts) {
      if (!this.state) return { coinsEarned: 0, streak: 0, multiplier: 1 };
      const options = opts || {};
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
      let coinsEarned = 0;
      let multiplier = 1;
      let milestoneReached = null;
      const wasMastered = Boolean(cur.mastered);
      if (isCorrect) {
        cur.correct += 1;
        cur.mastered = true;
        cur.needsReview = false;
        this.state.reviewQueue = this.state.reviewQueue.filter((id) => id !== questionId);
        this.state.streak = (this.state.streak || 0) + 1;
        this.state.bestStreak = Math.max(this.state.bestStreak || 0, this.state.streak);
        multiplier = this.getStreakMultiplier();
        const baseCoins = options.isLightning ? 10 : options.isReview ? 12 : 15;
        coinsEarned = Math.round(baseCoins * multiplier);
        this.state.coins = (this.state.coins || 0) + coinsEarned;
        if (options.isBoss) {
          this.sound.playShieldCrack();
          this.triggerScreenShake(6, 0.2);
        } else if (this.state.streak === 3 || this.state.streak === 5 || this.state.streak === 8) {
          this.sound.playStreakUp();
        } else {
          this.sound.playCorrect();
        }
        this.addFloatingText(
          this.state.player.x,
          this.state.player.y - 24,
          `+${coinsEarned} 🪙${multiplier > 1 ? ` (${multiplier}x)` : ""}`,
          "#ffe58a"
        );
      } else {
        cur.needsReview = true;
        this.state.streak = 0;
        if (!this.state.reviewQueue.includes(questionId)) {
          this.state.reviewQueue.push(questionId);
        }
        this.sound.playWrong();
      }
      this.state.mastery[questionId] = cur;

      // Every 10 newly mastered cards awards a Celebration Milestone Bonus (+35 Coins & +1 Hint)!
      if (isCorrect && !wasMastered) {
        const stats = this.getMasteryStats();
        const nextMilestone = (this.state.lastMilestone || 0) + 10;
        if (stats.mastered >= nextMilestone) {
          this.state.lastMilestone = Math.floor(stats.mastered / 10) * 10;
          this.state.coins += 35;
          this.state.hints += 1;
          milestoneReached = this.state.lastMilestone;
          this.sound.playChestOpen();
          this.spawnSparkles(this.state.player.x, this.state.player.y, "#67f5ff", 28);
          this.addFloatingText(
            this.state.player.x,
            this.state.player.y - 44,
            `🎉 ${milestoneReached} MASTERED! +35 🪙 +1 ✨`,
            "#67f5ff"
          );
        }
      }

      const newlyUnlockedRealms = isCorrect ? this.checkRealmUnlocks() : [];

      this.saveProgress();
      this.emitStateUpdate();
      return { coinsEarned, streak: this.state.streak, multiplier, milestoneReached, newlyUnlockedRealms };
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
        } else if (this.isVictoryReady() && !this.state.victoryTriggered) {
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
        } else {
          this.state.coins += 15;
          if (this.state.hints < 2) this.state.hints = 2;
          this.addFloatingText(npc.x * this.tileSize, npc.y * this.tileSize - 20, "+15 🪙", "#ffe58a");
        }
        this.sound.playLantern();
        this.spawnSparkles(this.state.player.x, this.state.player.y, "#8ef0c2", 18);
      } else if (npc.role === "guardian" && npc.sealId) {
        if (!this.state.seals.includes(npc.sealId)) {
          this.state.seals.push(npc.sealId);
          this.state.coins += 60;
          sealAwarded = npc.sealName;
          this.sound.playSealUnlocked();
          this.triggerScreenShake(8, 0.35);
          this.spawnSparkles(npc.x * this.tileSize, npc.y * this.tileSize, "#ffe38c", 42);
          this.addFloatingText(npc.x * this.tileSize, npc.y * this.tileSize - 24, "+60 🪙 SEAL CLAIMED!", "#ffe38c");
        }
      } else if (firstTime) {
        this.state.hints += 1;
        this.state.coins += 20;
        if (npc.questId && !this.state.completedQuests.includes(npc.questId)) {
          this.state.completedQuests.push(npc.questId);
        }
        this.spawnSparkles(npc.x * this.tileSize, npc.y * this.tileSize, "#96e8ff", 18);
        this.addFloatingText(npc.x * this.tileSize, npc.y * this.tileSize - 20, "+20 🪙", "#ffe58a");
      } else {
        // Repeat study batch completion bonus while clearing a large deck!
        this.state.coins += 15;
        this.spawnSparkles(npc.x * this.tileSize, npc.y * this.tileSize, "#96e8ff", 14);
        this.addFloatingText(npc.x * this.tileSize, npc.y * this.tileSize - 20, "+15 🪙", "#ffe58a");
      }

      const newlyUnlockedRealms = this.checkRealmUnlocks();
      this.saveProgress();
      this.emitStateUpdate();
      return { victoryNow, sealAwarded, newlyUnlockedRealms };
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
        const chests = (window.AnatomyWorld.WorldData.CHESTS_BY_ZONE || {})[this.state.zone] || [];
        for (const chest of chests) {
          if (this.state.openedChests.includes(chest.id)) continue;
          const cx = chest.x * this.tileSize;
          const cy = chest.y * this.tileSize;
          const d = Math.hypot(p.x - cx, p.y - cy);
          if (d < 56) {
            best = { type: "chest", data: chest, x: cx, y: cy };
            break;
          }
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
          if (!w.isDoor && !w.isExit && !w.isSecretPortal) continue;
          const wx = (w.x + w.w / 2) * this.tileSize;
          const wy = (w.y + w.h / 2) * this.tileSize;
          const d = Math.hypot(p.x - wx, p.y - wy);
          if (d < 66) {
            best = { type: w.isSecretPortal ? "secret_portal" : "door", data: w, x: wx, y: wy };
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
      if (target.type === "secret_portal") {
        if (this.isSecretSanctuaryUnlocked()) {
          this.triggerWarp(target.data);
        } else if (this.cb.onSignRead) {
          this.sound.playInteract();
          this.cb.onSignRead(
            "The Starlight Sanctuary gate shimmers behind an arcane seal. Master 50% of your study deck OR claim 2 Seals of Mastery to unlock this hidden realm!"
          );
        }
        return;
      }
      this.sound.playInteract();
      if (target.type === "chest" && this.cb.onChestInteract) {
        this.cb.onChestInteract(target.data);
      } else if (target.type === "npc" && this.cb.onNpcInteract) {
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
      this.petPos = { x: this.state.player.x - 22, y: this.state.player.y };
      this.warpCooldown = 0.25;
      this.moveTarget = null;
      if (!this.state.visitedZones.includes(w.targetZone)) {
        this.state.visitedZones.push(w.targetZone);
      }
      this.zoneFade = 1;
      const nextZone = window.AnatomyWorld.WorldData.ZONES[w.targetZone];
      this.sound.setTheme(w.targetZone === "sanctuary" ? "sanctuary" : this.state.mapTheme);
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
        if (w.isSecretPortal && !this.isSecretSanctuaryUnlocked()) continue;
        if (col >= w.x && col <= w.x + w.w && row >= w.y && row <= w.y + w.h) {
          this.triggerWarp(w);
          return;
        }
      }
    }

    handleCanvasTap(px, py) {
      if (!this.state || this.paused) return;
      const p = this.state.player;
      const zoneDef = window.AnatomyWorld.WorldData.ZONES[this.state.zone];
      if (!zoneDef) return;

      // Check if user tapped an NPC, Chest, Sign, or Door/Portal
      let tappedTarget = null;
      const npcs = window.AnatomyWorld.WorldData.NPCS_BY_ZONE[this.state.zone] || [];
      for (const npc of npcs) {
        const nx = npc.x * this.tileSize;
        const ny = npc.y * this.tileSize;
        if (Math.hypot(px - nx, py - ny) < 36) {
          tappedTarget = { x: nx, y: ny };
          break;
        }
      }
      if (!tappedTarget) {
        const chests = (window.AnatomyWorld.WorldData.CHESTS_BY_ZONE || {})[this.state.zone] || [];
        for (const chest of chests) {
          if (this.state.openedChests.includes(chest.id)) continue;
          const cx = chest.x * this.tileSize;
          const cy = chest.y * this.tileSize;
          if (Math.hypot(px - cx, py - cy) < 36) {
            tappedTarget = { x: cx, y: cy };
            break;
          }
        }
      }
      if (!tappedTarget) {
        for (const sign of zoneDef.signs || []) {
          const sx = (sign.x + 0.5) * this.tileSize;
          const sy = (sign.y + 0.5) * this.tileSize;
          if (Math.hypot(px - sx, py - sy) < 32) {
            tappedTarget = { x: sx, y: sy };
            break;
          }
        }
      }
      if (!tappedTarget) {
        for (const w of zoneDef.warps || []) {
          if (!w.isDoor && !w.isExit && !w.isSecretPortal) continue;
          const wx = (w.x + w.w / 2) * this.tileSize;
          const wy = (w.y + w.h / 2) * this.tileSize;
          if (Math.hypot(px - wx, py - wy) < 42) {
            tappedTarget = { x: wx, y: wy };
            break;
          }
        }
      }

      if (tappedTarget) {
        if (Math.hypot(p.x - tappedTarget.x, p.y - tappedTarget.y) < 62) {
          this.moveTarget = null;
          this.nearbyTarget = this.findNearbyTarget();
          this.interact();
        } else {
          this.moveTarget = { x: tappedTarget.x, y: tappedTarget.y, interactOnArrive: true, stuckTime: 0 };
        }
        return;
      }

      // If tapping right on the player while near an interactive target, interact directly
      if (Math.hypot(px - p.x, py - p.y) < 34 && this.nearbyTarget) {
        this.moveTarget = null;
        this.interact();
        return;
      }

      const clampedX = Math.max(16, Math.min(this.width - 16, px));
      const clampedY = Math.max(16, Math.min(this.height - 16, py));
      this.moveTarget = { x: clampedX, y: clampedY, interactOnArrive: false, stuckTime: 0 };
    }

    update(dt) {
      this.elapsed += dt;
      if (this.warpCooldown > 0) this.warpCooldown = Math.max(0, this.warpCooldown - dt);
      if (this.zoneFade > 0) this.zoneFade = Math.max(0, this.zoneFade - dt * 2.4);
      if (this.bannerTimer > 0) this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.shakeTimer > 0) this.shakeTimer = Math.max(0, this.shakeTimer - dt);

      // Update ambient motes, themed clouds/bubbles, & living wildlife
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
        for (const w of this.wildlife) {
          w.x += w.vx * dt;
          w.y += (w.vy + Math.sin(this.elapsed * 2.4 + w.phase) * 14) * dt;
          if (w.x < -24) w.x = this.width + 24;
          if (w.x > this.width + 24) w.x = -24;
          if (w.y < 24) w.y = this.height - 24;
          if (w.y > this.height - 24) w.y = 24;
        }
      }

      // Update sparkles & floating popups
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const sp = this.sparkles[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vx *= 0.96;
        sp.vy *= 0.96;
        sp.life -= dt;
        if (sp.life <= 0) this.sparkles.splice(i, 1);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 26 * dt;
        ft.life -= dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }

      if (this.paused || !this.state) return;

      let dx = this.touchDir.x;
      let dy = this.touchDir.y;
      if (this.keys["ArrowUp"] || this.keys["KeyW"]) dy -= 1;
      if (this.keys["ArrowDown"] || this.keys["KeyS"]) dy += 1;
      if (this.keys["ArrowLeft"] || this.keys["KeyA"]) dx -= 1;
      if (this.keys["ArrowRight"] || this.keys["KeyD"]) dx += 1;

      const p = this.state.player;
      let usingTapMove = false;
      if (dx !== 0 || dy !== 0) {
        this.moveTarget = null;
      } else if (this.moveTarget) {
        const mdx = this.moveTarget.x - p.x;
        const mdy = this.moveTarget.y - p.y;
        const mdist = Math.hypot(mdx, mdy);
        const arriveDist = this.moveTarget.interactOnArrive ? 42 : 10;
        if (mdist <= arriveDist) {
          const shouldInteract = this.moveTarget.interactOnArrive;
          this.moveTarget = null;
          p.moving = false;
          this.nearbyTarget = this.findNearbyTarget();
          if (shouldInteract) {
            this.interact();
            return;
          }
        } else {
          dx = mdx;
          dy = mdy;
          usingTapMove = true;
        }
      }

      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
        // Streak Aura gives a pleasant +12% movement breeze at 3+ streak!
        const speed = (this.state.streak || 0) >= 3 ? 176 : 158;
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

        if (usingTapMove && this.moveTarget) {
          if (!moved) {
            this.moveTarget.stuckTime = (this.moveTarget.stuckTime || 0) + dt;
            if (this.moveTarget.stuckTime > 0.25) {
              const shouldInteract = this.moveTarget.interactOnArrive;
              this.moveTarget = null;
              if (shouldInteract) {
                this.nearbyTarget = this.findNearbyTarget();
                if (this.nearbyTarget) this.interact();
              }
            }
          } else {
            this.moveTarget.stuckTime = 0;
          }
        }

        p.moving = moved;
        if (moved) {
          p.walkCycle += dt * 9;
          this.stepSoundCooldown -= dt;
          if (this.stepSoundCooldown <= 0) {
            this.sound.playStep();
            this.stepSoundCooldown = 0.28;
          }
          if ((this.state.streak || 0) >= 3 && !this.reducedMotion) {
            this.streakTrailTimer -= dt;
            if (this.streakTrailTimer <= 0) {
              this.streakTrailTimer = 0.1;
              this.sparkles.push({
                x: p.x + (Math.random() - 0.5) * 10,
                y: p.y + 8,
                vx: (Math.random() - 0.5) * 14,
                vy: -8 - Math.random() * 14,
                life: 0.55,
                maxLife: 0.55,
                color: this.state.streak >= 5 ? "#67f5ff" : "#ffe27a",
                r: 2.3
              });
            }
          }
          this.checkWarps();
        }
      } else {
        p.moving = false;
      }

      // Smoothly follow player with equipped Pet Companion
      if (this.state.cosmetics && this.state.cosmetics.pet && this.state.cosmetics.pet !== "none") {
        const offsetX = p.dir === "left" ? 26 : p.dir === "right" ? -26 : -22;
        const offsetY = p.dir === "up" ? 20 : -14;
        const targetX = p.x + offsetX;
        const targetY = p.y + offsetY;
        const lerp = Math.min(1, dt * 5.2);
        this.petPos.x += (targetX - this.petPos.x) * lerp;
        this.petPos.y += (targetY - this.petPos.y) * lerp;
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

      // 1a. Draw Ground Base + Themed Backdrop (or cozy dark surround / starry sanctuary)
      ctx.save();
      if (this.shakeTimer > 0) {
        const mag = this.shakeIntensity * (this.shakeTimer / 0.35);
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }
      if (zoneDef.isInterior) {
        ctx.fillStyle = theme.id === "bubblegum" ? "#1c1326" : theme.id === "ocean" ? "#0f172b" : "#11161d";
        ctx.fillRect(0, 0, this.width, this.height);
      } else if (zoneDef.isSecret) {
        const grad = ctx.createLinearGradient(0, 0, 0, this.height);
        grad.addColorStop(0, "#121836");
        grad.addColorStop(0.5, "#1f2554");
        grad.addColorStop(1, "#18193d");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, this.height);
        // Twinkling constellation stars
        for (let i = 0; i < 48; i++) {
          const sx = (i * 173 + 29) % this.width;
          const sy = (i * 97 + 41) % this.height;
          const tw = 0.4 + 0.55 * Math.sin(this.elapsed * 2.4 + i);
          ctx.fillStyle = i % 3 === 0 ? `rgba(130, 235, 255, ${tw})` : `rgba(255, 235, 165, ${tw})`;
          ctx.beginPath();
          ctx.arc(sx, sy, (i % 3) * 0.7 + 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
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

      // 2b. World Transformation Bloom (as mastery rises) + Trophy Hall + Secret Portal
      if (!zoneDef.isInterior) {
        this.drawWorldMasteryBloom(ctx, zoneDef, theme, lightSources);
        this.drawSecretPortal(ctx, zoneDef, lightSources);
      } else if (zoneDef.isTrophyHall) {
        this.drawTrophyHallDecor(ctx, lightSources);
      }

      // 2c. Tap-to-walk destination indicator ring
      if (this.moveTarget && !this.paused) {
        const ringPulse = 8 + Math.sin(this.elapsed * 8) * 2.5;
        ctx.save();
        ctx.strokeStyle = this.moveTarget.interactOnArrive ? "#ffe58a" : "#67f5ff";
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(this.moveTarget.x, this.moveTarget.y + 4, ringPulse * 1.35, ringPulse * 0.65, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Draw Pointed-Roof Cottages, Chests, NPCs, Pet Companion & Player sorted by Y
      const npcs = window.AnatomyWorld.WorldData.NPCS_BY_ZONE[this.state.zone] || [];
      const chests = (window.AnatomyWorld.WorldData.CHESTS_BY_ZONE || {})[this.state.zone] || [];
      const drawables = [];
      for (const cot of cottages) {
        drawables.push({
          kind: "cottage",
          y: (cot.row + 3) * ts - 4,
          cot
        });
      }
      for (const chest of chests) {
        drawables.push({
          kind: "chest",
          y: chest.y * ts,
          chest
        });
      }
      for (const npc of npcs) {
        drawables.push({
          kind: "npc",
          y: npc.y * ts,
          npc
        });
      }
      if (this.state.cosmetics && this.state.cosmetics.pet && this.state.cosmetics.pet !== "none") {
        drawables.push({ kind: "pet", y: this.petPos.y });
      }
      drawables.push({ kind: "player", y: this.state.player.y });
      drawables.sort((a, b) => a.y - b.y);

      for (const item of drawables) {
        if (item.kind === "cottage") {
          this.drawCottageCluster(ctx, item.cot, theme, lightSources);
        } else if (item.kind === "chest") {
          this.drawChest(ctx, item.chest, lightSources);
        } else if (item.kind === "npc") {
          this.drawNpc(ctx, item.npc, lightSources);
        } else if (item.kind === "pet") {
          this.drawPetCompanion(ctx, lightSources);
        } else {
          this.drawPlayer(ctx, lightSources);
        }
      }

      // 4. Living Wildlife (outdoors) & Ambient floating motes
      if (!zoneDef.isInterior) {
        this.drawWildlife(ctx, theme, zoneDef);
      }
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

      // 6b. Floating Coin & Streak Popups
      for (const ft of this.floatingTexts) {
        const alpha = Math.min(1, ft.life / (ft.maxLife * 0.45));
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = "800 13px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.strokeStyle = "rgba(8, 12, 20, 0.9)";
        ctx.lineWidth = 3.5;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      }

      // 6c. Ambient Villager Personality Quip Bubbles (when walking near expressive villagers)
      if (!this.paused) {
        this.drawAmbientNpcBubbles(ctx, npcs);
      }

      // 7. Interactive prompt pill above nearby NPC, Chest, Sign, Portal, or Enterable Door
      if (this.nearbyTarget && !this.paused) {
        const tx = this.nearbyTarget.x;
        const ty = this.nearbyTarget.y - 36;
        let label = zoneDef.isInterior ? "[E] Inspect Notes" : "[E] Read Sign";
        if (this.nearbyTarget.type === "npc") {
          label = `[E] ${this.nearbyTarget.data.name}`;
        } else if (this.nearbyTarget.type === "chest") {
          label = `[E] Unlock ${this.nearbyTarget.data.label}`;
        } else if (this.nearbyTarget.type === "secret_portal") {
          label = this.isSecretSanctuaryUnlocked()
            ? "[E] Enter Starlight Sanctuary ✦"
            : "[E] Sealed Gate (50% Mastery or 2 Seals)";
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
      ctx.restore();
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
        // Stone fireplace hearth with warm fire (or enchanted turquoise flames if Starlit Hearth unlocked!)
        const isStarlit =
          this.state &&
          this.state.zone === "house_archivist" &&
          this.state.cosmetics &&
          this.state.cosmetics.decor &&
          this.state.cosmetics.decor.includes("starlit_hearth");
        ctx.fillStyle = "#626a75";
        this.roundRect(ctx, x + 1, y + 2, ts - 2, ts - 4, 5);
        ctx.fill();
        ctx.fillStyle = "#231a18";
        this.roundRect(ctx, x + 7, y + 10, ts - 14, ts - 14, 4);
        ctx.fill();
        const flicker = Math.sin(this.elapsed * 9 + c * 2) * 2.2;
        ctx.fillStyle = isStarlit ? "#3ad6e8" : "#ff7828";
        ctx.beginPath();
        ctx.arc(x + 20, y + 24, 8 + flicker * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isStarlit ? "#d4ffff" : "#ffe375";
        ctx.beginPath();
        ctx.arc(x + 20, y + 26, 4.5 + flicker * 0.2, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({
          x: x + 20,
          y: y + 22,
          r: 155 + flicker * 4,
          color: isStarlit ? "rgba(90, 235, 255, 0.5)" : "rgba(255, 175, 80, 0.45)"
        });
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

    drawAmbientNpcBubbles(ctx, zoneNpcs) {
      if (!zoneNpcs || zoneNpcs.length === 0) return;
      const px = this.state.player.x;
      const py = this.state.player.y;
      const ts = this.tileSize;

      for (let i = 0; i < zoneNpcs.length; i++) {
        const npc = zoneNpcs[i];
        const quips = npc.personality && npc.personality.idleQuips;
        if (!quips || quips.length === 0) continue;

        const nx = npc.x * ts;
        const ny = npc.y * ts;
        const dist = Math.hypot(px - nx, py - ny);
        if (dist > 195) continue;

        // Cycle each villager's speech bubble on a gentle staggered rhythm
        const cycleLen = 7.6;
        const showDur = 4.2;
        const phase = (this.elapsed + i * 2.35) % (cycleLen * quips.length);
        const slotIndex = Math.floor(phase / cycleLen) % quips.length;
        const withinSlot = phase % cycleLen;
        if (withinSlot > showDur) continue;

        const fadeIn = Math.min(1, withinSlot / 0.35);
        const fadeOut = Math.min(1, (showDur - withinSlot) / 0.45);
        const alpha = Math.max(0, Math.min(1, fadeIn, fadeOut));
        if (alpha <= 0.02) continue;

        const text = quips[slotIndex];
        const isCurrentTarget = this.nearbyTarget && this.nearbyTarget.type === "npc" && this.nearbyTarget.data.id === npc.id;
        const bubbleY = ny - (isCurrentTarget ? 74 : 52);

        ctx.save();
        ctx.globalAlpha = alpha * 0.94;
        ctx.font = "600 11px system-ui, -apple-system, sans-serif";
        const padX = 10;
        const bw = ctx.measureText(text).width + padX * 2;
        const bh = 22;
        const clampedX = Math.max(bw / 2 + 10, Math.min(this.width - bw / 2 - 10, nx));
        const clampedY = Math.max(bh / 2 + 8, bubbleY);

        ctx.fillStyle = "rgba(255, 252, 242, 0.95)";
        this.roundRect(ctx, clampedX - bw / 2, clampedY - bh / 2, bw, bh, 10);
        ctx.fill();
        ctx.strokeStyle = (npc.colors && npc.colors.trim) || "#e6b85c";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Tiny pointer triangle aimed toward villager
        const tailX = Math.max(clampedX - bw / 2 + 10, Math.min(clampedX + bw / 2 - 10, nx));
        ctx.fillStyle = "rgba(255, 252, 242, 0.95)";
        ctx.beginPath();
        ctx.moveTo(tailX - 4, clampedY + bh / 2 - 1);
        ctx.lineTo(tailX + 4, clampedY + bh / 2 - 1);
        ctx.lineTo(tailX, clampedY + bh / 2 + 5);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#1a2230";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, clampedX, clampedY + 0.5);
        ctx.restore();
      }
    }

    drawNpc(ctx, npc, lightSources) {
      const x = npc.x * this.tileSize;
      const y = npc.y * this.tileSize;
      const app = npc.appearance || null;
      const bob = app && app.hover
        ? Math.sin(this.elapsed * 2.4 + x) * 2.6 - 2.5
        : Math.sin(this.elapsed * 2.6 + x) * 1.4;

      // Ground shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.34)";
      ctx.beginPath();
      ctx.ellipse(x, y + 13, app && app.build === "broad" ? 14 : 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (app) {
        this.drawDistinctCharacterSprite(ctx, npc, app, x, y, bob, lightSources);
      } else if (npc.role === "lightning") {
        // Crackling golden Lightning Trial Podium
        ctx.fillStyle = "#4d3518";
        ctx.fillRect(x - 10, y + 6, 20, 8);
        ctx.fillStyle = "#8a5c1f";
        this.roundRect(ctx, x - 14, y - 14 + bob * 0.4, 28, 22, 5);
        ctx.fill();
        ctx.strokeStyle = "#ffdd57";
        ctx.lineWidth = 2;
        ctx.stroke();
        // Lightning bolt icon
        ctx.fillStyle = "#fff199";
        ctx.beginPath();
        ctx.moveTo(x + 2, y - 12 + bob * 0.4);
        ctx.lineTo(x - 6, y - 2 + bob * 0.4);
        ctx.lineTo(x, y - 2 + bob * 0.4);
        ctx.lineTo(x - 3, y + 6 + bob * 0.4);
        ctx.lineTo(x + 7, y - 5 + bob * 0.4);
        ctx.lineTo(x + 1, y - 5 + bob * 0.4);
        ctx.closePath();
        ctx.fill();
        lightSources.push({ x, y: y - 4, r: 118, color: "rgba(255, 224, 90, 0.46)" });
      } else if (npc.role === "lectern") {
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
        // Fallback character sprite
        ctx.fillStyle = npc.colors.cloak;
        ctx.beginPath();
        ctx.moveTo(x - 11, y + 12);
        ctx.lineTo(x - 8, y - 4 + bob);
        ctx.lineTo(x + 8, y - 4 + bob);
        ctx.lineTo(x + 11, y + 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = npc.colors.skin;
        ctx.beginPath();
        ctx.arc(x, y - 9 + bob, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Status indicator badge above NPC
      const completed = this.state.completedNpcs.includes(npc.id);
      const isElderVictoryReady =
        npc.id === "npc_elder_veyra" && this.isVictoryReady() && !this.state.victoryTriggered;
      const isArchivistActive =
        npc.role === "archivist" && (this.state.reviewQueue.length > 0 || this.getAllUnmasteredIds().length > 0);
      const isLectern = npc.role === "lectern";
      const isLightning = npc.role === "lightning";
      const isShop = npc.role === "shop";
      const npcRegion = this.getRegionForZone(npc.zone);
      const hasRegionStudyCards =
        npc.role === "guardian"
          ? Boolean(npc.sealId && !this.state.seals.includes(npc.sealId))
          : (npc.role === "villager" || npc.role === "relic" || npc.role === "healer") &&
            (npcRegion ? this.getRegionProgress(npcRegion).remaining > 0 : this.getAllUnmasteredIds().length > 0);
      const isRepeatStudy = completed && hasRegionStudyCards && npc.role !== "guardian" && npc.id !== "npc_elder_veyra";

      if (
        isShop ||
        isLightning ||
        isLectern ||
        isArchivistActive ||
        isElderVictoryReady ||
        (npc.role === "guardian" && hasRegionStudyCards) ||
        (!completed && npc.role !== "archivist" && npc.role !== "guardian") ||
        isRepeatStudy
      ) {
        const extraTop = app && (app.headwear === "tricorn" || app.headwear === "star_halo" || app.headwear === "bone_helm" || app.headwear === "coral_crown" || app.headwear === "lightning_crown") ? 5 : 0;
        const badgeY = y - 29 - extraTop + Math.sin(this.elapsed * 4 + x) * 2.3;
        ctx.save();
        ctx.fillStyle = isShop
          ? "#ff9de2"
          : isLightning
          ? "#ffdd57"
          : isLectern || isArchivistActive || isRepeatStudy
          ? "#57d9d2"
          : npc.role === "guardian" || isElderVictoryReady
          ? "#ffd25a"
          : "#f0c869";
        ctx.beginPath();
        ctx.arc(x, badgeY, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#101622";
        ctx.font = "800 11px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(
          isShop ? "$" : isLightning ? "⚡" : isLectern || isRepeatStudy ? "✦" : isArchivistActive ? "?" : "!",
          x,
          badgeY + 0.5
        );
        ctx.restore();
      }
    }

    drawDistinctCharacterSprite(ctx, npc, app, x, y, bob, lightSources) {
      const c = npc.colors || { cloak: "#4a3b6b", trim: "#e6b85c", skin: "#e6c8ab", hood: "#352852" };
      const isGuardian = npc.role === "guardian";
      const isBroad = app.build === "broad";
      const isTall = app.build === "tall";
      const isPetite = app.build === "petite";
      const isSlim = app.build === "slim";

      const shoulderW = isBroad ? 10.5 : isSlim ? 7.2 : isPetite ? 7.5 : 8.5;
      const hemW = isBroad ? 13 : isTall ? 12 : isPetite ? 9.5 : 10.5;
      const topBodyY = (isTall ? y - 6 : isPetite ? y - 2.5 : y - 4) + bob;
      const bottomY = y + 12 + (app.hover ? bob * 0.5 : 0);
      const headY = (isTall ? y - 12 : isPetite ? y - 8.5 : y - 10) + bob;
      const headR = isPetite ? 7.8 : isBroad ? 7.8 : 7.4;

      // 1. Magical Ground Ring / Aura for Guardians, Seer, Oracle
      if (isGuardian || app.hover) {
        ctx.save();
        ctx.strokeStyle = app.aura || c.trim;
        ctx.lineWidth = isGuardian ? 1.8 : 1.3;
        ctx.globalAlpha = 0.55 + Math.sin(this.elapsed * 3.5 + x) * 0.15;
        ctx.beginPath();
        ctx.ellipse(x, y + 12, isGuardian ? 17 : 14, isGuardian ? 7 : 5.5, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        lightSources.push({
          x,
          y: y - 4,
          r: isGuardian ? 108 : 85,
          color: app.style === "seer" || app.style === "guardian_signal"
            ? "rgba(103, 245, 255, 0.34)"
            : app.style === "guardian_flow"
            ? "rgba(255, 115, 135, 0.34)"
            : "rgba(255, 224, 130, 0.34)"
        });
      }

      // 2. Back hair (long flowing hair or ponytail) behind body
      if (app.hairStyle === "long_flowing" && app.hair) {
        ctx.fillStyle = app.hair;
        ctx.beginPath();
        ctx.ellipse(x, headY + 7, headR + 2.8, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (app.hairStyle === "ponytail" && app.hair) {
        ctx.fillStyle = app.hair;
        ctx.beginPath();
        ctx.ellipse(x + 7.5, headY - 3, 4.2, 6.5, 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (app.hairStyle === "bob" && app.hair) {
        ctx.fillStyle = app.hair;
        ctx.beginPath();
        ctx.ellipse(x, headY + 1.5, headR + 1.8, 7.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Body / Outfit Silhouette
      ctx.fillStyle = app.style === "medic" ? "#edf5f8" : c.cloak;
      ctx.beginPath();
      ctx.moveTo(x - hemW, bottomY);
      ctx.lineTo(x - shoulderW, topBodyY);
      ctx.lineTo(x + shoulderW, topBodyY);
      ctx.lineTo(x + hemW, bottomY);
      ctx.closePath();
      ctx.fill();

      // Outfit-specific details
      if (app.style === "elder") {
        // Royal gold stole + starry hem
        ctx.fillStyle = c.trim;
        ctx.fillRect(x - 2.6, topBodyY + 1, 5.2, bottomY - topBodyY - 2);
        ctx.fillStyle = "#fff1b8";
        ctx.fillRect(x - hemW + 2, bottomY - 3, (hemW - 2) * 2, 2);
      } else if (app.style === "apothecary") {
        // Leaf-green herbalist shawl + leather pouch belt
        ctx.fillStyle = "#3e8c72";
        ctx.beginPath();
        ctx.moveTo(x - shoulderW - 1, topBodyY + 1);
        ctx.lineTo(x, topBodyY + 7);
        ctx.lineTo(x + shoulderW + 1, topBodyY + 1);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#5c3d24";
        ctx.fillRect(x - hemW + 2, bottomY - 6, (hemW - 2) * 2, 2.5);
      } else if (app.style === "scholar" || app.style === "navigator") {
        // Warm wrapped scarf with fluttering tail
        ctx.fillStyle = app.scarf || c.trim;
        this.roundRect(ctx, x - shoulderW + 0.5, topBodyY - 1, shoulderW * 2 - 1, 4.5, 2);
        ctx.fill();
        ctx.fillRect(x + 2, topBodyY + 2, 3.5, 8);
      } else if (app.style === "mason") {
        // Rugged brown leather smith apron + buckle straps
        ctx.fillStyle = "#8a5a34";
        this.roundRect(ctx, x - 7, topBodyY + 3, 14, bottomY - topBodyY - 3, 2);
        ctx.fill();
        ctx.fillStyle = "#d9a959";
        ctx.fillRect(x - 5.5, topBodyY + 2, 2, 3);
        ctx.fillRect(x + 3.5, topBodyY + 2, 2, 3);
      } else if (app.style === "scribe") {
        // Diagonal cream-gold sash
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x - shoulderW + 1, topBodyY + 2);
        ctx.lineTo(x + hemW - 3, bottomY - 2);
        ctx.stroke();
      } else if (app.style === "captain") {
        // Double-breasted admiral coat with brass buttons + lapels
        ctx.fillStyle = "#2b1c29";
        ctx.fillRect(x - 2, topBodyY + 1, 4, bottomY - topBodyY - 1);
        ctx.fillStyle = "#ffd26e";
        for (let b = 0; b < 3; b++) {
          ctx.fillRect(x - 5, topBodyY + 3 + b * 4, 2, 2);
          ctx.fillRect(x + 3, topBodyY + 3 + b * 4, 2, 2);
        }
      } else if (app.style === "medic") {
        // Teal inner tunic + red-cross lapel badge
        ctx.fillStyle = c.cloak;
        ctx.fillRect(x - 3, topBodyY + 1, 6, bottomY - topBodyY - 1);
        ctx.fillStyle = "#e04f5f";
        ctx.fillRect(x + 4, topBodyY + 4, 4, 1.5);
        ctx.fillRect(x + 5.2, topBodyY + 2.8, 1.5, 4);
      } else if (app.style === "merchant") {
        // Cream shirt + plum vest + golden bow-tie!
        ctx.fillStyle = "#fff5e1";
        ctx.fillRect(x - 3, topBodyY + 1, 6, bottomY - topBodyY - 2);
        ctx.fillStyle = "#ffd970";
        ctx.beginPath();
        ctx.moveTo(x - 4, topBodyY + 1);
        ctx.lineTo(x + 4, topBodyY + 4.5);
        ctx.lineTo(x + 4, topBodyY + 1);
        ctx.lineTo(x - 4, topBodyY + 4.5);
        ctx.closePath();
        ctx.fill();
      } else if (app.style === "apprentice") {
        // Toolbelt with shiny buckle
        ctx.fillStyle = "#4d331d";
        ctx.fillRect(x - hemW + 1.5, bottomY - 6, (hemW - 1.5) * 2, 3);
        ctx.fillStyle = "#ffd26e";
        ctx.fillRect(x - 2, bottomY - 6.5, 4, 4);
      } else if (app.style === "oracle" || app.style === "seer") {
        // Starlight chevron & trim
        ctx.strokeStyle = c.trim;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x - shoulderW + 1, topBodyY + 2);
        ctx.lineTo(x, topBodyY + 9);
        ctx.lineTo(x + shoulderW - 1, topBodyY + 2);
        ctx.stroke();
      } else if (isGuardian) {
        // Armored pauldrons + glowing chest core
        ctx.fillStyle = c.hood;
        ctx.beginPath();
        ctx.arc(x - shoulderW - 1, topBodyY + 2, 4.2, 0, Math.PI * 2);
        ctx.arc(x + shoulderW + 1, topBodyY + 2, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = c.trim;
        ctx.beginPath();
        ctx.moveTo(x, topBodyY + 2);
        ctx.lineTo(x + 3.5, topBodyY + 6.5);
        ctx.lineTo(x, topBodyY + 11);
        ctx.lineTo(x - 3.5, topBodyY + 6.5);
        ctx.closePath();
        ctx.fill();
      }

      // Stethoscope around Talia's neck
      if (app.prop === "stethoscope") {
        ctx.strokeStyle = "#cbd8e3";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(x, topBodyY + 2.5, 5, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
        ctx.fillStyle = "#ffd970";
        ctx.beginPath();
        ctx.arc(x, topBodyY + 7.5, 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Head
      ctx.fillStyle = c.skin;
      ctx.beginPath();
      ctx.arc(x, headY, headR, 0, Math.PI * 2);
      ctx.fill();

      // 5. Hair (front/top)
      if (app.hair && !isGuardian) {
        ctx.fillStyle = app.hair;
        if (app.hairStyle === "bun") {
          ctx.beginPath();
          ctx.arc(x, headY - headR - 1.5, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x, headY - 1.5, headR + 0.5, Math.PI, Math.PI * 2);
          ctx.fill();
        } else if (app.hairStyle === "curly") {
          for (let k = -2; k <= 2; k++) {
            ctx.beginPath();
            ctx.arc(x + k * 3.1, headY - 5.2 + Math.abs(k) * 0.9, 3.6, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (app.hairStyle === "spiky") {
          ctx.beginPath();
          ctx.moveTo(x - 7.5, headY - 2);
          ctx.lineTo(x - 6, headY - 8.5);
          ctx.lineTo(x - 2, headY - 5.5);
          ctx.lineTo(x + 1, headY - 9.5);
          ctx.lineTo(x + 4, headY - 5.5);
          ctx.lineTo(x + 7.5, headY - 8);
          ctx.lineTo(x + 7.5, headY - 1);
          ctx.closePath();
          ctx.fill();
        } else if (app.hairStyle === "wavy") {
          ctx.beginPath();
          ctx.arc(x, headY - 1.5, headR + 0.8, Math.PI * 0.92, Math.PI * 2.08);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x - 6.8, headY + 1.5, 2.8, 0, Math.PI * 2);
          ctx.arc(x + 6.8, headY + 1.5, 2.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (app.hairStyle === "braid") {
          ctx.beginPath();
          ctx.arc(x, headY - 1.5, headR + 0.5, Math.PI, Math.PI * 2);
          ctx.fill();
          // Braided plait cascading down left shoulder
          for (let b = 0; b < 3; b++) {
            ctx.beginPath();
            ctx.arc(x - 6.5 - b * 0.6, headY + 3 + b * 3.4, 2.3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          ctx.beginPath();
          ctx.arc(x, headY - 1.5, headR + 0.5, Math.PI, Math.PI * 2);
          ctx.fill();
        }
      }

      // 6. Facial features (beards, eyes, glasses, eyepatch, cheeks, expression)
      if (app.beard === "braided") {
        ctx.fillStyle = app.hair || "#7a6e65";
        ctx.beginPath();
        ctx.moveTo(x - 6.5, headY + 2);
        ctx.lineTo(x - 3.5, headY + 10);
        ctx.lineTo(x, headY + 7.5);
        ctx.lineTo(x + 3.5, headY + 10);
        ctx.lineTo(x + 6.5, headY + 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#e6b85c";
        ctx.fillRect(x - 4.5, headY + 7, 2.2, 1.5);
        ctx.fillRect(x + 2.3, headY + 7, 2.2, 1.5);
      } else if (app.beard === "scruffy") {
        ctx.fillStyle = app.hair || "#3d3c42";
        ctx.beginPath();
        ctx.arc(x, headY + 2.5, 6.2, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.fill();
      }

      // Rosy cheeks / freckles / ink smudge
      if (app.cheeks) {
        ctx.fillStyle = "rgba(255, 118, 138, 0.55)";
        ctx.beginPath();
        ctx.arc(x - 4.6, headY + 1.8, 1.6, 0, Math.PI * 2);
        ctx.arc(x + 4.6, headY + 1.8, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      if (app.inkSmudge) {
        ctx.fillStyle = "#262230";
        ctx.fillRect(x + 3.5, headY + 1.8, 1.8, 1.3);
      }

      // Eyes
      ctx.fillStyle = isGuardian ? c.trim : "#1a1c26";
      if (app.eyepatch) {
        ctx.strokeStyle = "#161820";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x - 6.5, headY - 3);
        ctx.lineTo(x + 5, headY + 1.5);
        ctx.stroke();
        ctx.fillStyle = "#161820";
        ctx.beginPath();
        ctx.arc(x - 2.8, headY - 0.5, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1a1c26";
        ctx.fillRect(x + 1.8, headY - 1.2, 2.1, 2.2);
      } else {
        ctx.fillRect(x - 3.6, headY - 1.2, 2.1, 2.2);
        ctx.fillRect(x + 1.5, headY - 1.2, 2.1, 2.2);
      }

      if (app.eyebrows === "bushy") {
        ctx.fillStyle = app.hair || "#6b6159";
        ctx.fillRect(x - 5.2, headY - 3.4, 4, 1.6);
        ctx.fillRect(x + 1.2, headY - 3.4, 4, 1.6);
      }

      if (app.glasses === "round") {
        ctx.strokeStyle = "#f0c869";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x - 2.7, headY - 0.2, 2.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x + 2.7, headY - 0.2, 2.6, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (app.thirdEye) {
        ctx.fillStyle = app.thirdEye;
        ctx.beginPath();
        ctx.arc(x, headY - 4.2, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Distinct Headwear
      if (app.headwear === "circlet") {
        ctx.strokeStyle = "#ffe184";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(x - 6.5, headY - 4);
        ctx.lineTo(x + 6.5, headY - 4);
        ctx.stroke();
        ctx.fillStyle = "#fff4bd";
        ctx.beginPath();
        ctx.arc(x, headY - 5.2, 2.1, 0, Math.PI * 2);
        ctx.fill();
      } else if (app.headwear === "herb_cap") {
        ctx.fillStyle = "#2d705c";
        ctx.beginPath();
        ctx.arc(x, headY - 3.5, 8.2, Math.PI, Math.PI * 2);
        ctx.fill();
        // Cute bright leaf sprout on top!
        ctx.fillStyle = "#7cf29c";
        ctx.beginPath();
        ctx.ellipse(x + 2, headY - 12.2, 4, 2, -0.45, 0, Math.PI * 2);
        ctx.fill();
      } else if (app.headwear === "bandana") {
        ctx.fillStyle = "#c98948";
        ctx.fillRect(x - 7.5, headY - 6.5, 15, 3.5);
        ctx.fillRect(x + 6.5, headY - 5.5, 3.5, 5);
      } else if (app.headwear === "hairpin") {
        ctx.strokeStyle = "#ffd970";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(x + 2, headY - 7.5);
        ctx.lineTo(x + 10, headY - 11.5);
        ctx.stroke();
        ctx.fillStyle = "#fff2a8";
        ctx.beginPath();
        ctx.arc(x + 10, headY - 11.5, 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (app.headwear === "tricorn") {
        ctx.fillStyle = "#232636";
        ctx.beginPath();
        ctx.moveTo(x - 12, headY - 4.5);
        ctx.lineTo(x, headY - 13.5);
        ctx.lineTo(x + 12, headY - 4.5);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#f0b85c";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(x - 11, headY - 4.8);
        ctx.lineTo(x + 11, headY - 4.8);
        ctx.stroke();
      } else if (app.headwear === "headband") {
        ctx.fillStyle = "#f4f9fc";
        this.roundRect(ctx, x - 6, headY - 9.5, 12, 4.5, 2);
        ctx.fill();
        ctx.fillStyle = "#e04f5f";
        ctx.fillRect(x - 2, headY - 7.8, 4, 1.3);
        ctx.fillRect(x - 0.65, headY - 9.1, 1.3, 4);
      } else if (app.headwear === "moon_veil") {
        ctx.fillStyle = c.hood;
        ctx.beginPath();
        ctx.arc(x, headY - 2, headR + 1.4, Math.PI * 0.92, Math.PI * 2.08);
        ctx.fill();
        ctx.strokeStyle = "#7cf7ff";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(x, headY - 7.2, 3, 0.25 * Math.PI, 1.35 * Math.PI);
        ctx.stroke();
      } else if (app.headwear === "feathered_beret") {
        ctx.fillStyle = "#7d2c63";
        ctx.beginPath();
        ctx.ellipse(x - 1, headY - 6.8, 9.2, 4.2, -0.18, 0, Math.PI * 2);
        ctx.fill();
        // Jaunty golden feather!
        ctx.strokeStyle = "#ffe070";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x + 4, headY - 7);
        ctx.quadraticCurveTo(x + 10, headY - 14, x + 12, headY - 12);
        ctx.stroke();
      } else if (app.headwear === "cap") {
        ctx.fillStyle = "#c98b3e";
        ctx.beginPath();
        ctx.arc(x, headY - 3.2, 7.6, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(x - 2, headY - 5, 10.5, 2.5);
      } else if (app.headwear === "goggles") {
        ctx.fillStyle = "#c98f3c";
        ctx.fillRect(x - 7.5, headY - 6.5, 15, 2.5);
        ctx.fillStyle = "#7df2ff";
        ctx.strokeStyle = "#e6b85c";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(x - 3.3, headY - 5.5, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x + 3.3, headY - 5.5, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (app.headwear === "star_halo") {
        ctx.strokeStyle = "#ffe58a";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(x, headY - 12.5, 8.5, 2.8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#fff9cc";
        ctx.beginPath();
        ctx.arc(x, headY - 15.2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (app.headwear === "bone_helm") {
        ctx.fillStyle = c.hood;
        ctx.beginPath();
        ctx.arc(x, headY - 1.5, headR + 1, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#f7f0df";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(x - 5, headY - 6);
        ctx.lineTo(x - 10, headY - 14);
        ctx.moveTo(x + 5, headY - 6);
        ctx.lineTo(x + 10, headY - 14);
        ctx.stroke();
      } else if (app.headwear === "coral_crown") {
        ctx.fillStyle = "#ffd27a";
        ctx.beginPath();
        ctx.moveTo(x - 7, headY - 5);
        ctx.lineTo(x - 8, headY - 13);
        ctx.lineTo(x - 3, headY - 8);
        ctx.lineTo(x, headY - 15);
        ctx.lineTo(x + 3, headY - 8);
        ctx.lineTo(x + 8, headY - 13);
        ctx.lineTo(x + 7, headY - 5);
        ctx.closePath();
        ctx.fill();
      } else if (app.headwear === "lightning_crown") {
        ctx.strokeStyle = "#88ffff";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(x - 7, headY - 5);
        ctx.lineTo(x - 4, headY - 14);
        ctx.lineTo(x, headY - 8);
        ctx.lineTo(x + 4, headY - 15);
        ctx.lineTo(x + 7, headY - 5);
        ctx.stroke();
      }

      // 8. Signature Handheld Prop
      const px = x + shoulderW + 4.5;
      const py = topBodyY + 6;
      if (app.prop === "lantern_staff") {
        ctx.strokeStyle = "#7a5230";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(px, bottomY);
        ctx.lineTo(px, headY - 6);
        ctx.stroke();
        ctx.fillStyle = "#ffe580";
        ctx.beginPath();
        ctx.arc(px, headY - 6, 4.2, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x: px, y: headY - 6, r: 78, color: "rgba(255, 224, 128, 0.36)" });
      } else if (app.prop === "potion_flask") {
        ctx.fillStyle = "#57f2c8";
        ctx.beginPath();
        ctx.arc(px, py + 2, 4.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#d4fff2";
        ctx.fillRect(px - 1.5, py - 4, 3, 3);
        lightSources.push({ x: px, y: py + 2, r: 52, color: "rgba(87, 242, 200, 0.28)" });
      } else if (app.prop === "tome") {
        ctx.fillStyle = "#8a3d3d";
        this.roundRect(ctx, px - 3, py - 3, 8, 10, 1.5);
        ctx.fill();
        ctx.fillStyle = "#ffe58a";
        ctx.fillRect(px - 1, py - 1, 4, 1.5);
      } else if (app.prop === "mallet") {
        ctx.strokeStyle = "#78502e";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(px - 1, bottomY - 2);
        ctx.lineTo(px + 2, headY - 3);
        ctx.stroke();
        ctx.fillStyle = "#9aa2a8";
        this.roundRect(ctx, px - 3, headY - 7, 10, 5.5, 1.5);
        ctx.fill();
      } else if (app.prop === "quill") {
        ctx.strokeStyle = "#ffe082";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(px - 2, py + 5);
        ctx.quadraticCurveTo(px + 5, py - 4, px + 3, headY - 6);
        ctx.stroke();
      } else if (app.prop === "spyglass") {
        ctx.strokeStyle = "#f0b85c";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px - 2, py + 4);
        ctx.lineTo(px + 4, py - 6);
        ctx.stroke();
      } else if (app.prop === "orb" || app.prop === "spark_orb") {
        const orbY = py - 2 + Math.sin(this.elapsed * 4.5) * 2.5;
        ctx.fillStyle = "#7cf7ff";
        ctx.beginPath();
        ctx.arc(px + 1, orbY, 4.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(px, orbY - 1.3, 1.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (app.prop === "coin_pouch") {
        ctx.fillStyle = "#f0b840";
        ctx.beginPath();
        ctx.arc(px, py + 2, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff5b8";
        ctx.fillRect(px - 1.5, py - 3, 3, 2);
      } else if (app.prop === "chisel") {
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(px - 1, py + 4);
        ctx.lineTo(px + 3, py - 5);
        ctx.stroke();
      } else if (app.prop === "compass") {
        ctx.fillStyle = "#f2b872";
        ctx.beginPath();
        ctx.arc(px + 1, py + 1, 4.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#1d2b44";
        ctx.beginPath();
        ctx.arc(px + 1, py + 1, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ff6b6b";
        ctx.fillRect(px + 0.5, py - 1.2, 1.2, 2.5);
      } else if (app.prop === "astrolabe") {
        const spin = this.elapsed * 2;
        ctx.strokeStyle = "#ffe58a";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(px + 2, py - 2, 5.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(px + 2, py - 2, 5.2, 2, spin, 0, Math.PI * 2);
        ctx.stroke();
      } else if (app.prop === "rune_shield") {
        ctx.fillStyle = "#e8e0cf";
        ctx.strokeStyle = "#f5d782";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px + 1, py - 6);
        ctx.lineTo(px + 7, py - 2);
        ctx.lineTo(px + 1, py + 8);
        ctx.lineTo(px - 5, py - 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (app.prop === "trident") {
        ctx.strokeStyle = "#ffd27a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px + 1, bottomY);
        ctx.lineTo(px + 1, headY - 6);
        ctx.moveTo(px - 3, headY - 2);
        ctx.lineTo(px - 3, headY - 7);
        ctx.moveTo(px + 5, headY - 2);
        ctx.lineTo(px + 5, headY - 7);
        ctx.stroke();
      }
    }

    drawChest(ctx, chest, lightSources) {
      const x = chest.x * this.tileSize;
      const y = chest.y * this.tileSize;
      const opened = this.state.openedChests.includes(chest.id);
      const pulse = Math.sin(this.elapsed * 4 + x) * 0.25 + 0.75;

      // Ground shadow
      ctx.fillStyle = "rgba(0,0,0,0.34)";
      ctx.beginPath();
      ctx.ellipse(x, y + 12, 15, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Chest body
      ctx.fillStyle = chest.legendary ? "#4a2e7a" : "#784822";
      this.roundRect(ctx, x - 14, y - 6, 28, 17, 4);
      ctx.fill();
      ctx.strokeStyle = chest.legendary ? "#ffe58a" : "#d4a448";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Lid (tilted open if already looted)
      ctx.fillStyle = chest.legendary ? "#6640a3" : "#965b2c";
      if (opened) {
        this.roundRect(ctx, x - 14, y - 14, 28, 8, 3);
        ctx.fill();
        ctx.fillStyle = "#2b190d";
        ctx.fillRect(x - 11, y - 6, 22, 4);
      } else {
        this.roundRect(ctx, x - 15, y - 11, 30, 9, 4);
        ctx.fill();
        ctx.strokeStyle = chest.legendary ? "#ffe58a" : "#e6b85c";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        // Golden clasp
        ctx.fillStyle = "#ffe58a";
        ctx.fillRect(x - 3, y - 4, 6, 6);
        // Glowing sparkle cue above locked chest
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = chest.legendary ? "#7df7ff" : "#ffe58a";
        ctx.beginPath();
        ctx.arc(x, y - 18 + Math.sin(this.elapsed * 3.5) * 2, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        lightSources.push({
          x,
          y: y - 4,
          r: chest.legendary ? 115 : 75,
          color: chest.legendary ? "rgba(130, 235, 255, 0.48)" : "rgba(255, 220, 120, 0.36)"
        });
      }
    }

    drawSecretPortal(ctx, zoneDef, lightSources) {
      const portalWarp = (zoneDef.warps || []).find((w) => w.isSecretPortal);
      if (!portalWarp) return;
      const unlocked = this.isSecretSanctuaryUnlocked();
      const px = (portalWarp.x + portalWarp.w / 2) * this.tileSize;
      const py = (portalWarp.y + 0.5) * this.tileSize;
      const pulse = 0.78 + Math.sin(this.elapsed * 3.2) * 0.2;

      ctx.save();
      // Stone arch base
      ctx.fillStyle = unlocked ? "#3a4578" : "#4a4e5c";
      this.roundRect(ctx, px - 36, py - 24, 72, 34, 14);
      ctx.fill();
      ctx.strokeStyle = unlocked ? "#ffe58a" : "#8b92a8";
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Inner portal vortex
      const grad = ctx.createRadialGradient(px, py - 6, 4, px, py - 6, 28);
      if (unlocked) {
        grad.addColorStop(0, "rgba(255, 245, 195, 0.95)");
        grad.addColorStop(0.5, "rgba(95, 235, 245, 0.85)");
        grad.addColorStop(1, "rgba(110, 75, 225, 0.2)");
      } else {
        grad.addColorStop(0, "rgba(170, 145, 215, 0.45)");
        grad.addColorStop(1, "rgba(45, 42, 70, 0.2)");
      }
      ctx.globalAlpha = pulse;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(px, py - 6, 26, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      lightSources.push({
        x: px,
        y: py - 6,
        r: unlocked ? 145 : 75,
        color: unlocked ? "rgba(110, 235, 255, 0.52)" : "rgba(165, 130, 220, 0.26)"
      });
    }

    drawTrophyHallDecor(ctx, lightSources) {
      const ts = this.tileSize;
      const masteryPct = this.getMasteryRatio();
      const decor = (this.state.cosmetics && this.state.cosmetics.decor) || [];

      // 1. Seal of Mastery Pedestals along the north rug edge (row 4.4)
      const sealDefs = [
        { id: "seal_structure", x: 9.5 * ts, color: "#ffe58a", label: "🦴" },
        { id: "seal_flow", x: 12.0 * ts, color: "#ff7a92", label: "❤️" },
        { id: "seal_signal", x: 14.5 * ts, color: "#67f5ff", label: "⚡" }
      ];
      for (const sd of sealDefs) {
        const y = 4.6 * ts;
        const unlocked = this.state.seals.includes(sd.id);
        ctx.fillStyle = "#5c4a3a";
        this.roundRect(ctx, sd.x - 13, y - 6, 26, 14, 4);
        ctx.fill();
        ctx.strokeStyle = unlocked ? sd.color : "rgba(255,255,255,0.2)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (unlocked) {
          const floatY = y - 14 + Math.sin(this.elapsed * 3 + sd.x) * 2.5;
          ctx.fillStyle = sd.color;
          ctx.beginPath();
          ctx.arc(sd.x, floatY, 7, 0, Math.PI * 2);
          ctx.fill();
          lightSources.push({ x: sd.x, y: floatY, r: 65, color: "rgba(255, 230, 140, 0.35)" });
        }
      }

      // 2. Mastery Milestone Trophy Cups (25%, 50%, 75%, 100%) on the lower rug corners
      const milestones = [
        { threshold: 0.25, x: 8.5 * ts, y: 10.6 * ts, color: "#d99252" },
        { threshold: 0.5, x: 10.2 * ts, y: 10.6 * ts, color: "#d8e6f2" },
        { threshold: 0.75, x: 13.8 * ts, y: 10.6 * ts, color: "#ffd85e" },
        { threshold: 1.0, x: 15.5 * ts, y: 10.6 * ts, color: "#67f5ff" }
      ];
      for (const ms of milestones) {
        if (masteryPct < ms.threshold) continue;
        ctx.fillStyle = "#4d3522";
        ctx.fillRect(ms.x - 7, ms.y + 2, 14, 6);
        ctx.fillStyle = ms.color;
        ctx.beginPath();
        ctx.arc(ms.x, ms.y - 4, 6.5, 0, Math.PI);
        ctx.fill();
        ctx.fillRect(ms.x - 2, ms.y - 1, 4, 5);
        lightSources.push({ x: ms.x, y: ms.y - 4, r: 52, color: "rgba(255, 232, 150, 0.28)" });
      }

      // 3. Purchased Trophy Cottage Decorations from Merchant Pip!
      if (decor.includes("skeleton_stand")) {
        const sx = 7.4 * ts;
        const sy = 6.2 * ts;
        ctx.fillStyle = "#473425";
        ctx.fillRect(sx - 8, sy + 10, 16, 5);
        ctx.fillStyle = "#f2eee6";
        ctx.beginPath();
        ctx.arc(sx, sy - 11, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(sx - 1.5, sy - 6, 3, 14);
        ctx.fillRect(sx - 6, sy - 3, 12, 2);
        ctx.fillRect(sx - 5, sy + 1, 10, 2);
      }
      if (decor.includes("heart_orrery")) {
        const hx = 16.6 * ts;
        const hy = 6.2 * ts;
        const beat = 1 + Math.sin(this.elapsed * 5.2) * 0.14;
        ctx.strokeStyle = "#e6b85c";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(hx, hy, 12, 5, this.elapsed * 0.8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#ff4f6d";
        ctx.beginPath();
        ctx.arc(hx, hy, 6 * beat, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x: hx, y: hy, r: 68, color: "rgba(255, 95, 130, 0.36)" });
      }
      if (decor.includes("golden_telescope")) {
        const tx = 16.6 * ts;
        const ty = 9.0 * ts;
        ctx.strokeStyle = "#8a5c38";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx - 6, ty + 11);
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + 6, ty + 11);
        ctx.stroke();
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(-0.45);
        ctx.fillStyle = "#e6b85c";
        ctx.fillRect(-10, -3, 22, 6);
        ctx.fillStyle = "#9ef2ff";
        ctx.fillRect(10, -4, 4, 8);
        ctx.restore();
      }
    }

    drawWorldMasteryBloom(ctx, zoneDef, theme, lightSources) {
      const pct = this.getMasteryRatio();
      if (pct < 0.25 && this.state.seals.length === 0) return;

      // 25%+ Mastery (or 1+ Seal): Extra blooming flowers / star-pearls across outdoor tiles
      const bloomCount = pct >= 0.75 ? 18 : pct >= 0.5 ? 12 : 7;
      const colors =
        theme.id === "bubblegum"
          ? ["#fff0a8", "#ff66cc", "#a87dff"]
          : theme.id === "ocean"
          ? ["#ffe8b8", "#a8f5ff", "#f5b8ff"]
          : ["#ffeb7a", "#ff8ab8", "#7cf5c4"];

      ctx.save();
      for (let i = 0; i < bloomCount; i++) {
        const c = (i * 5 + 3) % (this.cols - 4) + 2;
        const r = (i * 3 + 4) % (this.rows - 4) + 2;
        if (zoneDef.map[r] && zoneDef.map[r][c] !== ".") continue;
        const bx = c * this.tileSize + 14 + ((i * 7) % 14);
        const by = r * this.tileSize + 14 + ((i * 11) % 14);
        const sway = Math.sin(this.elapsed * 2.5 + i) * 1.5;
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.arc(bx + sway, by, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(bx + sway, by, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // 75%+ Mastery or Victory: Gentle celebratory aurora shimmer
      if (pct >= 0.75 || this.state.victoryTriggered) {
        const grad = ctx.createLinearGradient(0, 0, this.width, 90);
        grad.addColorStop(0, "rgba(255, 224, 120, 0.12)");
        grad.addColorStop(0.5, "rgba(100, 240, 235, 0.14)");
        grad.addColorStop(1, "rgba(245, 150, 255, 0.12)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.width, 96);
      }
      ctx.restore();
    }

    drawWildlife(ctx, theme, zoneDef) {
      ctx.save();
      for (const w of this.wildlife) {
        const flap = Math.sin(this.elapsed * 12 + w.phase);
        if (zoneDef.isSecret || theme.id === "bubblegum") {
          // Sparkling floating star-puffs
          const r = 4.5 + flap * 0.9;
          ctx.fillStyle = zoneDef.isSecret ? "rgba(160, 240, 255, 0.85)" : "rgba(255, 245, 195, 0.85)";
          ctx.beginPath();
          ctx.arc(w.x, w.y, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(w.x - 1, w.y - r - 2, 2, r * 2 + 4);
          ctx.fillRect(w.x - r - 2, w.y - 1, r * 2 + 4, 2);
        } else if (theme.id === "ocean") {
          // Cute swimming pastel fish
          const dir = w.vx >= 0 ? 1 : -1;
          const fishColors = ["#ffb3d9", "#9ef5ff", "#ffe599", "#e0b3ff"];
          ctx.save();
          ctx.translate(w.x, w.y);
          ctx.scale(dir, 1);
          ctx.fillStyle = fishColors[w.hue];
          ctx.beginPath();
          ctx.ellipse(0, 0, 8, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(-7, 0);
          ctx.lineTo(-13, -4 + flap * 1.5);
          ctx.lineTo(-13, 4 + flap * 1.5);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#1a2238";
          ctx.beginPath();
          ctx.arc(3.5, -1, 1.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          // Fluttering Forest butterflies
          const bColors = ["#ffe566", "#ff9ec7", "#7cf5d8", "#ffb366"];
          const wingW = 5 + Math.abs(flap) * 4;
          ctx.fillStyle = bColors[w.hue];
          ctx.beginPath();
          ctx.ellipse(w.x - wingW * 0.5, w.y - 2, wingW * 0.55, 3.8, -0.3, 0, Math.PI * 2);
          ctx.ellipse(w.x + wingW * 0.5, w.y - 2, wingW * 0.55, 3.8, 0.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#3a2515";
          ctx.fillRect(w.x - 1, w.y - 4, 2, 7);
        }
      }
      ctx.restore();
    }

    drawPetCompanion(ctx, lightSources) {
      const petId = this.state.cosmetics && this.state.cosmetics.pet;
      if (!petId || petId === "none") return;
      const x = this.petPos.x;
      const y = this.petPos.y + Math.sin(this.elapsed * 4.2) * 4;

      ctx.save();
      if (petId === "firefly") {
        ctx.fillStyle = "rgba(215, 255, 145, 0.5)";
        ctx.beginPath();
        ctx.ellipse(x - 5, y - 3, 5, 3, -0.4, 0, Math.PI * 2);
        ctx.ellipse(x + 5, y - 3, 5, 3, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffe570";
        ctx.beginPath();
        ctx.arc(x, y, 5.5, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x, y, r: 72, color: "rgba(215, 255, 130, 0.45)" });
      } else if (petId === "cloud") {
        ctx.fillStyle = "#ffc2eb";
        ctx.beginPath();
        ctx.arc(x - 6, y + 1, 6, 0, Math.PI * 2);
        ctx.arc(x + 6, y + 1, 6, 0, Math.PI * 2);
        ctx.arc(x, y - 3, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#3a1e47";
        ctx.fillRect(x - 3.5, y - 2, 2, 2.2);
        ctx.fillRect(x + 1.5, y - 2, 2, 2.2);
        lightSources.push({ x, y, r: 62, color: "rgba(255, 160, 235, 0.36)" });
      } else if (petId === "jellyfish") {
        ctx.fillStyle = "rgba(180, 235, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(x, y - 2, 7.5, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(235, 185, 255, 0.85)";
        ctx.lineWidth = 1.6;
        for (let i = -4; i <= 4; i += 4) {
          ctx.beginPath();
          ctx.moveTo(x + i, y - 2);
          ctx.lineTo(x + i + Math.sin(this.elapsed * 6 + i) * 2, y + 8);
          ctx.stroke();
        }
        lightSources.push({ x, y, r: 70, color: "rgba(155, 225, 255, 0.42)" });
      } else if (petId === "owl") {
        ctx.fillStyle = "#7a5c8a";
        ctx.beginPath();
        ctx.ellipse(x, y, 7.5, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e8d8c8";
        ctx.beginPath();
        ctx.ellipse(x, y + 2, 4.5, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffe26a";
        ctx.beginPath();
        ctx.arc(x - 2.6, y - 3, 2, 0, Math.PI * 2);
        ctx.arc(x + 2.6, y - 3, 2, 0, Math.PI * 2);
        ctx.fill();
        lightSources.push({ x, y, r: 68, color: "rgba(255, 225, 145, 0.35)" });
      }
      ctx.restore();
    }

    drawPlayer(ctx, lightSources) {
      const p = this.state.player;
      const stepBob = p.moving ? Math.abs(Math.sin(p.walkCycle)) * 2.5 : 0;
      const WD = window.AnatomyWorld.WorldData;
      const cos = this.state.cosmetics || { cloak: "emerald", hat: "hood" };
      const cloakDef =
        (WD.SHOP_ITEMS && WD.SHOP_ITEMS.cloaks.find((c) => c.id === cos.cloak)) ||
        { cloak: "#266e53", hood: "#1c543f", trim: "#e6b85c" };

      // Streak Aura Ring (glows gold at 3+ streak, radiant cyan-gold at 5+!)
      if ((this.state.streak || 0) >= 3) {
        const pulse = 1 + Math.sin(this.elapsed * 5) * 0.1;
        ctx.save();
        ctx.strokeStyle = this.state.streak >= 5 ? "#67f5ff" : "#ffe27a";
        ctx.lineWidth = 2.2;
        ctx.globalAlpha = 0.72;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 12, 16 * pulse, 6.5 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Shadow
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 13, 11, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Traveler's Cloak (Equipped Color!)
      ctx.fillStyle = cloakDef.cloak;
      ctx.beginPath();
      ctx.moveTo(p.x - 10, p.y + 12);
      ctx.lineTo(p.x - 8, p.y - 4 - stepBob);
      ctx.lineTo(p.x + 8, p.y - 4 - stepBob);
      ctx.lineTo(p.x + 10, p.y + 12);
      ctx.closePath();
      ctx.fill();

      // Belt & trim buckle
      ctx.fillStyle = "#3d2a1d";
      ctx.fillRect(p.x - 8, p.y + 3 - stepBob, 16, 3);
      ctx.fillStyle = cloakDef.trim;
      ctx.fillRect(p.x - 2, p.y + 3 - stepBob, 4, 3);

      // Head
      ctx.fillStyle = "#eccbb0";
      ctx.beginPath();
      ctx.arc(p.x, p.y - 9 - stepBob, 7.5, 0, Math.PI * 2);
      ctx.fill();

      // Equipped Hat / Crown
      const hatId = cos.hat || "hood";
      if (hatId === "wizard") {
        ctx.fillStyle = cloakDef.hood;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y - 14 - stepBob, 12, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(p.x - 7, p.y - 14 - stepBob);
        ctx.lineTo(p.x + 1, p.y - 28 - stepBob);
        ctx.lineTo(p.x + 7, p.y - 14 - stepBob);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffe58a";
        ctx.fillRect(p.x - 6, p.y - 16 - stepBob, 12, 2);
      } else if (hatId === "laurel") {
        ctx.strokeStyle = "#ffd85e";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 12 - stepBob, 8.2, Math.PI * 1.05, Math.PI * 1.95);
        ctx.stroke();
        ctx.fillStyle = "#fff5b8";
        ctx.beginPath();
        ctx.arc(p.x, p.y - 20 - stepBob, 2.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (hatId === "flowers") {
        const fCols = ["#ff7eb6", "#ffe570", "#7cf5c4", "#c29dff"];
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = fCols[i];
          ctx.beginPath();
          ctx.arc(p.x - 6 + i * 4, p.y - 16 - stepBob + (i % 2), 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (hatId === "beret") {
        ctx.fillStyle = "#7a2c48";
        ctx.beginPath();
        ctx.ellipse(p.x + 1, p.y - 15 - stepBob, 10, 4.5, -0.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffe58a";
        ctx.fillRect(p.x, p.y - 20 - stepBob, 2, 3);
      } else {
        ctx.fillStyle = cloakDef.hood;
        ctx.beginPath();
        ctx.arc(p.x, p.y - 11 - stepBob, 8.2, Math.PI * 0.95, Math.PI * 2.05);
        ctx.fill();
      }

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
        if (w.isDoor || w.isSecretPortal) continue;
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

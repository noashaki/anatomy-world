(function () {
  const AW = window.AnatomyWorld;

  // DOM Elements — Setup Screen
  const setupScreen = document.getElementById("setup-screen");
  const gameScreen = document.getElementById("game-screen");
  const manualCountBadge = document.getElementById("manual-count-badge");
  const manualEmptyState = document.getElementById("manual-empty-state");
  const btnTypeFlashcard = document.getElementById("btn-type-flashcard");
  const btnTypeMcq = document.getElementById("btn-type-mcq");
  const manualTopic = document.getElementById("manual-topic");
  const manualSystem = document.getElementById("manual-system");
  const manualPrompt = document.getElementById("manual-prompt");
  const manualFlashcardFields = document.getElementById("manual-flashcard-fields");
  const manualAnswer = document.getElementById("manual-answer");
  const manualMcqFields = document.getElementById("manual-mcq-fields");
  const manualOptInputs = [0, 1, 2, 3].map((i) => document.getElementById(`manual-opt-${i}`));
  const manualExplanation = document.getElementById("manual-explanation");
  const manualHint = document.getElementById("manual-hint");
  const btnManualImg = document.getElementById("btn-manual-img");
  const manualImgInput = document.getElementById("manual-img-input");
  const manualImgName = document.getElementById("manual-img-name");
  const btnAddManualQ = document.getElementById("btn-add-manual-q");
  const btnPlayManualOnly = document.getElementById("btn-play-manual-only");
  const manualError = document.getElementById("manual-error");
  const manualListWrap = document.getElementById("manual-list-wrap");
  const manualQList = document.getElementById("manual-q-list");
  const btnClearManual = document.getElementById("btn-clear-manual");
  const btnPlayBuiltin = document.getElementById("btn-play-builtin");
  const btnContinueSave = document.getElementById("btn-continue-save");
  const headerCountBadge = document.getElementById("header-count-badge");
  const mobileDeckCount = document.getElementById("mobile-deck-count");
  const btnHeaderResume = document.getElementById("btn-header-resume");
  const btnMobileResume = document.getElementById("btn-mobile-resume");
  const btnMobilePlayMain = document.getElementById("btn-mobile-play-main");
  const btnMobileTabAdd = document.getElementById("btn-mobile-tab-add");
  const btnMobileTabDeck = document.getElementById("btn-mobile-tab-deck");
  const setupPaneAdd = document.getElementById("setup-pane-add");
  const setupPaneDeck = document.getElementById("setup-pane-deck");
  const selectedMapPill = document.getElementById("selected-map-pill");
  const mapBannerCards = Array.from(document.querySelectorAll(".map-banner-card"));
  const realmLockHint = document.getElementById("realm-lock-hint");
  const selectedSlotPill = document.getElementById("selected-slot-pill");
  const saveSlotsList = document.getElementById("save-slots-list");
  const slotOverwriteNote = document.getElementById("slot-overwrite-note");

  // DOM Elements — Source Tabs & Anki Importer
  const btnTabManual = document.getElementById("btn-tab-manual");
  const btnTabAnki = document.getElementById("btn-tab-anki");
  const manualBuilderPane = document.getElementById("manual-builder-pane");
  const ankiImportPane = document.getElementById("anki-import-pane");
  const ankiDropZone = document.getElementById("anki-drop-zone");
  const ankiFileInput = document.getElementById("anki-file-input");
  const ankiStatus = document.getElementById("anki-status");
  const ankiError = document.getElementById("anki-error");
  const ankiDecksPanel = document.getElementById("anki-decks-panel");
  const ankiFileLabel = document.getElementById("anki-file-label");
  const ankiTypesSummary = document.getElementById("anki-types-summary");
  const btnAnkiSelectAll = document.getElementById("btn-anki-select-all");
  const btnAnkiSelectNone = document.getElementById("btn-anki-select-none");
  const ankiDecksList = document.getElementById("anki-decks-list");
  const ankiShuffleCheck = document.getElementById("anki-shuffle-check");
  const btnImportAnki = document.getElementById("btn-import-anki");

  // DOM Elements — HUD
  const canvas = document.getElementById("game-canvas");
  const hudSeals = document.getElementById("hud-seals");
  const btnLantern = document.getElementById("btn-lantern");
  const lanternLabel = document.getElementById("lantern-label");
  const hudHintsCount = document.getElementById("hud-hints-count");
  const hudCoinsCount = document.getElementById("hud-coins-count");
  const hudStreakChip = document.getElementById("hud-streak-chip");
  const hudStreakCount = document.getElementById("hud-streak-count");
  const hudZoneName = document.getElementById("hud-zone-name");
  const hudMasteryFill = document.getElementById("hud-mastery-fill");
  const hudMasteryText = document.getElementById("hud-mastery-text");
  const hudObjective = document.getElementById("hud-objective");
  const hudThemeSelect = document.getElementById("hud-theme-select");
  const btnOpenSlots = document.getElementById("btn-open-slots");
  const hudSlotLabel = document.getElementById("hud-slot-label");
  const btnOpenShop = document.getElementById("btn-open-shop");
  const btnOpenCodex = document.getElementById("btn-open-codex");
  const btnOpenMap = document.getElementById("btn-open-map");
  const btnMute = document.getElementById("btn-mute");
  const btnNewNotes = document.getElementById("btn-new-notes");

  // DOM Elements — Encounter Modal
  const encounterModal = document.getElementById("encounter-modal");
  const encounterCard = encounterModal.querySelector(".encounter-card");
  const encPortrait = document.getElementById("enc-portrait");
  const encNpcName = document.getElementById("enc-npc-name");
  const encNpcTrait = document.getElementById("enc-npc-trait");
  const encNpcTitle = document.getElementById("enc-npc-title");
  const encTimerPill = document.getElementById("enc-timer-pill");
  const encProgressPill = document.getElementById("enc-progress-pill");
  const btnCloseEncounter = document.getElementById("btn-close-encounter");
  const encNarrativeView = document.getElementById("enc-narrative-view");
  const encNarrativeText = document.getElementById("enc-narrative-text");
  const btnEncContinue = document.getElementById("btn-enc-continue");
  const encQuestionView = document.getElementById("enc-question-view");
  const encBossBar = document.getElementById("enc-boss-bar");
  const encBossHpText = document.getElementById("enc-boss-hp-text");
  const encBossHpFill = document.getElementById("enc-boss-hp-fill");
  const qSystemPill = document.getElementById("q-system-pill");
  const qTypePill = document.getElementById("q-type-pill");
  const qSourcePill = document.getElementById("q-source-pill");
  const qImagePill = document.getElementById("q-image-pill");
  const qDiffPill = document.getElementById("q-diff-pill");
  const qNpcIntro = document.getElementById("q-npc-intro");
  const qImageWrap = document.getElementById("q-image-wrap");
  const qImageEl = document.getElementById("q-image-el");
  const qOcclusionSvg = document.getElementById("q-occlusion-svg");
  const qImageBarLabel = document.getElementById("q-image-bar-label");
  const btnZoomQImage = document.getElementById("btn-zoom-q-image");
  const qPrompt = document.getElementById("q-prompt");
  const qHintBox = document.getElementById("q-hint-box");
  const qHintText = document.getElementById("q-hint-text");
  const qOptions = document.getElementById("q-options");
  const qFlashcardArea = document.getElementById("q-flashcard-area");
  const fcScratchpad = document.getElementById("fc-scratchpad");
  const btnRevealAnswer = document.getElementById("btn-reveal-answer");
  const fcAnswerBox = document.getElementById("fc-answer-box");
  const fcAnswerText = document.getElementById("fc-answer-text");
  const fcAnswerImages = document.getElementById("fc-answer-images");
  const fcRatingBox = document.getElementById("fc-rating-box");
  const fcRatingScale = document.getElementById("fc-rating-scale");
  const qFeedbackBox = document.getElementById("q-feedback-box");
  const qFeedbackTitle = document.getElementById("q-feedback-title");
  const qFeedbackExplanation = document.getElementById("q-feedback-explanation");
  const btnUseHint = document.getElementById("btn-use-hint");
  const btnNextQuestion = document.getElementById("btn-next-question");

  // DOM Elements — Codex & Victory
  const codexModal = document.getElementById("codex-modal");
  const codexDeckSubtitle = document.getElementById("codex-deck-subtitle");
  const btnCloseCodex = document.getElementById("btn-close-codex");
  const codexTabs = Array.from(document.querySelectorAll(".codex-tab"));
  const tabQuests = document.getElementById("tab-quests");
  const tabMastery = document.getElementById("tab-mastery");
  const tabMap = document.getElementById("tab-map");

  const victoryModal = document.getElementById("victory-modal");
  const victoryStats = document.getElementById("victory-stats");
  const btnVictoryContinue = document.getElementById("btn-victory-continue");
  const btnVictoryNewNotes = document.getElementById("btn-victory-new-notes");

  const realmUnlockModal = document.getElementById("realm-unlock-modal");
  const realmUnlockTitle = document.getElementById("realm-unlock-title");
  const realmUnlockPreview = document.getElementById("realm-unlock-preview");
  const realmUnlockDesc = document.getElementById("realm-unlock-desc");
  const btnRealmTravel = document.getElementById("btn-realm-travel");
  const btnRealmStay = document.getElementById("btn-realm-stay");

  // DOM Elements — Save Slots Modal (Screen 2)
  const slotsModal = document.getElementById("slots-modal");
  const slotsModalStatus = document.getElementById("slots-modal-status");
  const slotsModalList = document.getElementById("slots-modal-list");
  const btnSaveNow = document.getElementById("btn-save-now");
  const btnCloseSlots = document.getElementById("btn-close-slots");

  // DOM Elements — Shop Modal
  const shopModal = document.getElementById("shop-modal");
  const shopPipPortrait = document.getElementById("shop-pip-portrait");
  const shopSubtitle = document.getElementById("shop-subtitle");
  const shopCoinsPill = document.getElementById("shop-coins-pill");
  const shopFeedback = document.getElementById("shop-feedback");
  const shopItemsGrid = document.getElementById("shop-items-grid");
  const shopTabs = Array.from(document.querySelectorAll(".shop-tab"));
  const btnCloseShop = document.getElementById("btn-close-shop");

  // DOM Elements — Lightbox
  const imageLightbox = document.getElementById("image-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxOcclusionSvg = document.getElementById("lightbox-occlusion-svg");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const btnCloseLightbox = document.getElementById("btn-close-lightbox");

  // State
  const CUSTOM_Q_STORAGE_KEY = "anatomy_world_custom_questions_v1";
  let manualQuestions = loadManualQuestionsFromStorage();
  let manualQuestionType = "flashcard";
  let pendingManualImage = null;
  let activeEncounter = null;
  let parsedAnkiPackage = null;
  let questionRenderSeq = 0;
  let lightningTimerId = null;
  let activeShopCategory = "cloaks";
  let pendingRealmUnlocks = [];
  let activeUnlockRealmId = null;
  let selectedSaveSlot = 1;
  let renamingSlotId = null;
  let deleteArmedSlotId = null;
  let deleteArmTimer = null;
  let overwriteArmedAction = null;
  let overwriteArmTimer = null;

  function syncRealmUi() {
    const hasEngine = typeof engine !== "undefined" && engine && engine.state;
    const unlocked = hasEngine ? engine.getUnlockedRealms() : ["forest"];
    const thresholds = hasEngine ? engine.getRealmThresholds() : null;
    const activeRealm = hasEngine ? engine.state.mapTheme || "forest" : "forest";

    selectedMapPill.textContent = `${unlocked.length} / 3 Unlocked`;

    mapBannerCards.forEach((card) => {
      const themeId = card.dataset.theme;
      const isUnlocked = unlocked.includes(themeId);
      const isActive = activeRealm === themeId;
      card.classList.toggle("locked", !isUnlocked);
      card.classList.toggle("active", isActive);
      const badge = card.querySelector(".map-banner-check");
      if (badge) {
        if (isActive) {
          badge.textContent = hasEngine ? "✓ Active Realm" : "✓ Starting Realm";
        } else if (isUnlocked) {
          badge.textContent = "✓ Unlocked";
        } else if (thresholds && thresholds[themeId]) {
          const req = thresholds[themeId];
          badge.textContent = `🔒 ${thresholds.mastered}/${req.cards} cards or ${req.seals} Seal${req.seals > 1 ? "s" : ""}`;
        } else {
          badge.textContent = themeId === "bubblegum" ? "🔒 33% or 1 Seal" : "🔒 66% or 2 Seals";
        }
      }
    });

    // Update HUD dropdown options so locked realms show their unlock requirement and cannot be selected early
    Array.from(hudThemeSelect.options).forEach((opt) => {
      const id = opt.value;
      const isUnlocked = unlocked.includes(id);
      opt.disabled = !isUnlocked;
      if (id === "forest") {
        opt.textContent = "🌲 Forest";
      } else if (id === "bubblegum") {
        opt.textContent = isUnlocked
          ? "☁️ Sky"
          : `🔒 Sky (${thresholds ? `${thresholds.mastered}/${thresholds.bubblegum.cards}` : "33%"})`;
      } else if (id === "ocean") {
        opt.textContent = isUnlocked
          ? "🌊 Ocean"
          : `🔒 Ocean (${thresholds ? `${thresholds.mastered}/${thresholds.ocean.cards}` : "66%"})`;
      }
    });
    hudThemeSelect.value = unlocked.includes(activeRealm) ? activeRealm : "forest";
  }

  mapBannerCards.forEach((card) => {
    card.addEventListener("click", () => {
      const themeId = card.dataset.theme;
      const hasEngine = typeof engine !== "undefined" && engine && engine.state;
      const unlocked = hasEngine ? engine.getUnlockedRealms() : ["forest"];
      if (!unlocked.includes(themeId)) {
        const def = AW.WorldData.MAP_THEMES[themeId];
        const thresholds = hasEngine ? engine.getRealmThresholds() : null;
        const req = thresholds && thresholds[themeId];
        const remaining = req ? Math.max(0, req.cards - thresholds.mastered) : null;
        if (realmLockHint) {
          realmLockHint.hidden = false;
          realmLockHint.textContent =
            remaining !== null && remaining > 0
              ? `🔒 ${def.emoji} ${def.name} is locked — master ${remaining} more card${remaining === 1 ? "" : "s"} (or claim ${req.seals} Seal${req.seals > 1 ? "s" : ""}) in your journey to unlock it!`
              : `🔒 ${def.emoji} ${def.name} unlocks as you play! Start in 🌲 Forest and ${def.unlockSummary.toLowerCase()}.`;
        }
        return;
      }
      if (realmLockHint) realmLockHint.hidden = true;
      if (hasEngine) {
        engine.setMapTheme(themeId);
        syncRealmUi();
      }
    });
  });

  hudThemeSelect.addEventListener("change", () => {
    const nextTheme = hudThemeSelect.value;
    if (engine.state && engine.isRealmUnlocked(nextTheme)) {
      engine.setMapTheme(nextTheme);
    }
    syncRealmUi();
    hudThemeSelect.blur();
  });

  function queueRealmUnlock(realmId) {
    if (!realmId || realmId === "forest") return;
    if (!pendingRealmUnlocks.includes(realmId)) {
      pendingRealmUnlocks.push(realmId);
    }
    if (encounterModal.hidden && victoryModal.hidden && realmUnlockModal.hidden) {
      openNextRealmUnlockModal();
    }
  }

  function openNextRealmUnlockModal() {
    if (pendingRealmUnlocks.length === 0) return false;
    const realmId = pendingRealmUnlocks.shift();
    const def = AW.WorldData.MAP_THEMES && AW.WorldData.MAP_THEMES[realmId];
    if (!def) return false;
    activeUnlockRealmId = realmId;
    engine.setPaused(true);
    realmUnlockTitle.textContent = `${def.emoji || "✨"} ${def.name}`;
    realmUnlockDesc.textContent = `${def.tagline}. You can now switch freely between your unlocked realms anytime from the top bar or World Map!`;
    btnRealmTravel.textContent = `✨ Travel to ${def.name} Now`;

    // Clone the matching SVG artwork banner from Screen 1 into the celebration card
    const sourceCard = mapBannerCards.find((c) => c.dataset.theme === realmId);
    const sourceSvg = sourceCard ? sourceCard.querySelector("svg") : null;
    realmUnlockPreview.innerHTML = sourceSvg ? sourceSvg.outerHTML : "";
    realmUnlockModal.hidden = false;
    return true;
  }

  function closeRealmUnlockModal(travelNow) {
    const targetRealm = activeUnlockRealmId;
    activeUnlockRealmId = null;
    realmUnlockModal.hidden = true;
    if (travelNow && targetRealm && engine.state) {
      engine.setMapTheme(targetRealm);
    }
    syncRealmUi();
    if (!openNextRealmUnlockModal()) {
      engine.setPaused(false);
    }
  }

  btnRealmTravel.addEventListener("click", () => closeRealmUnlockModal(true));
  btnRealmStay.addEventListener("click", () => closeRealmUnlockModal(false));

  function loadManualQuestionsFromStorage() {
    try {
      const raw = localStorage.getItem(CUSTOM_Q_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveManualQuestionsToStorage() {
    try {
      // Strip transient blob: URLs before persisting to localStorage
      const serializable = manualQuestions.map((q) => {
        if (q && q.imageUrl && String(q.imageUrl).startsWith("blob:")) {
          return { ...q, imageUrl: null };
        }
        return q;
      });
      localStorage.setItem(CUSTOM_Q_STORAGE_KEY, JSON.stringify(serializable));
    } catch (_) {}
  }

  // ================= SOURCE TABS (MANUAL vs ANKI) =================
  function setQuestionSourceTab(tabName) {
    const isAnki = tabName === "anki";
    btnTabManual.classList.toggle("active", !isAnki);
    btnTabAnki.classList.toggle("active", isAnki);
    btnTabManual.setAttribute("aria-selected", !isAnki ? "true" : "false");
    btnTabAnki.setAttribute("aria-selected", isAnki ? "true" : "false");
    manualBuilderPane.hidden = isAnki;
    ankiImportPane.hidden = !isAnki;
  }

  btnTabManual.addEventListener("click", () => setQuestionSourceTab("manual"));
  btnTabAnki.addEventListener("click", () => setQuestionSourceTab("anki"));

  // ================= ANKI FLASHCARDS IMPORTER =================
  function updateAnkiImportButton() {
    if (!parsedAnkiPackage) {
      btnImportAnki.disabled = true;
      btnImportAnki.textContent = "+ Import Selected Anki Cards into Deck";
      return;
    }
    const checkedIds = new Set(
      Array.from(ankiDecksList.querySelectorAll('input[type="checkbox"]:checked')).map((el) => el.value)
    );
    let selectedCards = 0;
    for (const d of parsedAnkiPackage.decks) {
      if (checkedIds.has(d.id)) selectedCards += d.cards.length;
    }
    btnImportAnki.disabled = selectedCards === 0;
    btnImportAnki.textContent =
      selectedCards > 0
        ? `+ Import ${selectedCards} Anki Card${selectedCards === 1 ? "" : "s"} into Deck`
        : "Select at least one Anki deck above";
  }

  function renderParsedAnkiDecks(pkg) {
    parsedAnkiPackage = pkg;
    ankiFileLabel.textContent = pkg.fileName || "Anki Export";
    const typeParts = [];
    if (pkg.typeCounts.basic) typeParts.push(`${pkg.typeCounts.basic} Basic`);
    if (pkg.typeCounts.cloze) typeParts.push(`${pkg.typeCounts.cloze} Cloze`);
    if (pkg.typeCounts.occlusion) typeParts.push(`${pkg.typeCounts.occlusion} Image Occlusion`);
    ankiTypesSummary.textContent =
      `${pkg.totalCards} card${pkg.totalCards === 1 ? "" : "s"} across ${pkg.decks.length} deck${pkg.decks.length === 1 ? "" : "s"}` +
      (typeParts.length ? ` • ${typeParts.join(", ")}` : "");

    ankiDecksList.innerHTML = "";
    pkg.decks.forEach((deck) => {
      const label = document.createElement("label");
      label.className = "anki-deck-row";

      const left = document.createElement("span");
      left.className = "anki-deck-row-left";

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.value = deck.id;
      cb.checked = true;
      cb.addEventListener("change", updateAnkiImportButton);

      const nameSpan = document.createElement("span");
      nameSpan.className = "anki-deck-name";
      nameSpan.title = deck.displayName;
      nameSpan.textContent = deck.displayName;

      left.appendChild(cb);
      left.appendChild(nameSpan);

      const countSpan = document.createElement("span");
      countSpan.className = "anki-deck-count";
      countSpan.textContent = `${deck.cards.length} card${deck.cards.length === 1 ? "" : "s"}`;

      label.appendChild(left);
      label.appendChild(countSpan);
      ankiDecksList.appendChild(label);
    });

    ankiDecksPanel.hidden = false;
    updateAnkiImportButton();
  }

  async function handleAnkiFile(file) {
    if (!file) return;
    ankiError.hidden = true;
    ankiDecksPanel.hidden = true;
    ankiStatus.hidden = false;
    ankiStatus.textContent = `Reading ${file.name}…`;

    try {
      const pkg = await AW.AnkiImporter.inspectAnkiFile(file, (msg) => {
        ankiStatus.textContent = msg;
      });
      ankiStatus.textContent = `✓ Loaded ${pkg.totalCards} flashcards from ${pkg.fileName}`;
      renderParsedAnkiDecks(pkg);
    } catch (err) {
      ankiStatus.hidden = true;
      ankiError.textContent = err && err.message ? err.message : "Could not read this Anki export file.";
      ankiError.hidden = false;
    }
  }

  ankiDropZone.addEventListener("click", () => ankiFileInput.click());
  ankiDropZone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      ankiFileInput.click();
    }
  });
  ankiDropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    ankiDropZone.classList.add("dragover");
  });
  ankiDropZone.addEventListener("dragleave", () => ankiDropZone.classList.remove("dragover"));
  ankiDropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    ankiDropZone.classList.remove("dragover");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleAnkiFile(e.dataTransfer.files[0]);
    }
  });
  ankiFileInput.addEventListener("change", () => {
    if (ankiFileInput.files && ankiFileInput.files[0]) {
      handleAnkiFile(ankiFileInput.files[0]);
    }
    ankiFileInput.value = "";
  });

  btnAnkiSelectAll.addEventListener("click", () => {
    ankiDecksList.querySelectorAll('input[type="checkbox"]').forEach((cb) => { cb.checked = true; });
    updateAnkiImportButton();
  });

  btnAnkiSelectNone.addEventListener("click", () => {
    ankiDecksList.querySelectorAll('input[type="checkbox"]').forEach((cb) => { cb.checked = false; });
    updateAnkiImportButton();
  });

  btnImportAnki.addEventListener("click", () => {
    if (!parsedAnkiPackage) return;
    const checkedIds = new Set(
      Array.from(ankiDecksList.querySelectorAll('input[type="checkbox"]:checked')).map((el) => el.value)
    );
    let picked = [];
    for (const d of parsedAnkiPackage.decks) {
      if (checkedIds.has(d.id)) {
        picked.push(...d.cards.map((c) => ({ ...c })));
      }
    }
    if (picked.length === 0) return;

    if (ankiShuffleCheck.checked) {
      for (let i = picked.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [picked[i], picked[j]] = [picked[j], picked[i]];
      }
    }

    const existingIds = new Set(manualQuestions.map((q) => q.id));
    let addedCount = 0;
    for (const card of picked) {
      if (!existingIds.has(card.id)) {
        manualQuestions.push(card);
        existingIds.add(card.id);
        addedCount++;
      }
    }

    saveManualQuestionsToStorage();
    renderManualQuestionsList();
    // Persist referenced Anki diagrams to IndexedDB in the background so they survive page refreshes
    if (AW.AnkiImporter && typeof AW.AnkiImporter.cacheCardsMediaToIdb === "function") {
      AW.AnkiImporter.cacheCardsMediaToIdb(picked).catch(() => {});
    }
    ankiError.hidden = true;
    ankiStatus.hidden = false;
    ankiStatus.textContent =
      addedCount > 0
        ? `✓ Added ${addedCount} Anki flashcard${addedCount === 1 ? "" : "s"} to your Study Deck! Pick a map and press Enter World.`
        : "All selected Anki cards are already in your Study Deck.";
  });

  const engine = new AW.GameEngine(canvas, {
    onStateChange: renderHud,
    onNpcInteract: openNpcEncounter,
    onChestInteract: openChestEncounter,
    onSignRead: openSignModal,
    onRealmUnlocked: queueRealmUnlock
  });

  selectedSaveSlot = engine.activeSlot || 1;
  syncRealmUi();

  btnMute.textContent = engine.sound.muted ? "🔇" : "🔊";

  function formatRelativeTime(ts) {
    if (!ts) return "";
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return "Just now";
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin}m ago`;
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return `${diffHr}h ago`;
    const diffDays = Math.floor(diffHr / 24);
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    try {
      return new Date(ts).toLocaleDateString();
    } catch (_) {
      return "";
    }
  }

  function clearOverwriteArm() {
    overwriteArmedAction = null;
    if (overwriteArmTimer) {
      clearTimeout(overwriteArmTimer);
      overwriteArmTimer = null;
    }
    if (slotOverwriteNote) slotOverwriteNote.hidden = true;
  }

  function getResumeTargetSlot() {
    if (engine.state && engine.activeSlot) return engine.activeSlot;
    if (engine.hasSavedGame(selectedSaveSlot)) return selectedSaveSlot;
    return engine.getMostRecentSlotId();
  }

  function syncResumeButtons() {
    const resumeSlot = getResumeTargetSlot();
    const canResume = Boolean(resumeSlot);
    btnContinueSave.hidden = !canResume;
    if (canResume) {
      btnContinueSave.textContent = `↻ Continue Saved Game (Slot ${resumeSlot})`;
    }
    if (btnHeaderResume) {
      btnHeaderResume.hidden = !canResume;
      if (canResume) btnHeaderResume.textContent = `↻ Slot ${resumeSlot}`;
    }
    if (btnMobileResume) {
      btnMobileResume.hidden = !canResume;
      if (canResume) btnMobileResume.textContent = `↻ Slot ${resumeSlot}`;
    }
    if (selectedSlotPill) {
      selectedSlotPill.textContent = `Slot ${selectedSaveSlot} Selected`;
    }
    if (hudSlotLabel) {
      hudSlotLabel.textContent = `Slot ${engine.activeSlot}`;
    }
    updateStartButtonsForSlot();
  }

  function updateStartButtonsForSlot() {
    const count = manualQuestions.length;
    const occupied = engine.hasSavedGame(selectedSaveSlot);
    const slotTag = `Slot ${selectedSaveSlot}`;
    if (overwriteArmedAction === "manual") {
      btnPlayManualOnly.textContent = `⚠️ Confirm Overwrite ${slotTag} (${count} Cards) →`;
    } else {
      btnPlayManualOnly.textContent =
        count > 0
          ? `✦ Start in ${slotTag} (${count} Question${count === 1 ? "" : "s"})${occupied ? " • Replaces" : ""} →`
          : `✦ Start in ${slotTag} with My Questions →`;
    }
    if (overwriteArmedAction === "builtin") {
      btnPlayBuiltin.textContent = `⚠️ Confirm Overwrite ${slotTag} (Built-in 24)`;
    } else {
      btnPlayBuiltin.textContent = `Play Built-in Pack in ${slotTag} (24 Cards)`;
    }
    if (btnMobilePlayMain) {
      if (overwriteArmedAction === "mobile") {
        btnMobilePlayMain.textContent = `⚠️ Overwrite ${slotTag}? Tap Again →`;
      } else {
        btnMobilePlayMain.textContent =
          count > 0
            ? `✦ Play in ${slotTag} (${count}) →`
            : `✦ Play Pack in ${slotTag} →`;
      }
    }
  }

  function renderSaveSlots(containerEl, mode) {
    if (!containerEl) return;
    const slots = engine.getSaveSlotsSummary();
    containerEl.innerHTML = "";

    slots.forEach((s) => {
      const isSelected = mode === "setup" ? s.slot === selectedSaveSlot : s.slot === engine.activeSlot;
      const card = document.createElement("div");
      card.className = `save-slot-card ${isSelected ? "selected" : ""} ${!s.occupied ? "empty" : ""}`;
      card.setAttribute("role", "listitem");

      if (mode === "setup") {
        card.addEventListener("click", (e) => {
          if (e.target.closest("button") || e.target.closest("input")) return;
          selectedSaveSlot = s.slot;
          engine.setActiveSlot(s.slot);
          clearOverwriteArm();
          renderSaveSlots(saveSlotsList, "setup");
          syncResumeButtons();
        });
      }

      const top = document.createElement("div");
      top.className = "save-slot-top";

      const titleWrap = document.createElement("div");
      titleWrap.className = "save-slot-title-wrap";
      titleWrap.innerHTML = `<span class="save-slot-num">Slot ${s.slot}</span>`;

      if (s.occupied && renamingSlotId === s.slot) {
        const renameRow = document.createElement("div");
        renameRow.className = "save-slot-rename-row";
        renameRow.style.flex = "1";
        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "text-input save-slot-rename-input";
        inp.value = s.slotName;
        inp.maxLength = 42;
        inp.placeholder = "Name this save...";
        const saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.className = "btn-primary save-slot-icon-btn";
        saveBtn.textContent = "Save";
        const commitRename = () => {
          if (inp.value.trim()) engine.renameSaveSlot(s.slot, inp.value.trim());
          renamingSlotId = null;
          renderAllSaveSlotViews();
        };
        saveBtn.addEventListener("click", commitRename);
        inp.addEventListener("keydown", (ev) => {
          if (ev.key === "Enter") {
            ev.preventDefault();
            commitRename();
          } else if (ev.key === "Escape") {
            renamingSlotId = null;
            renderAllSaveSlotViews();
          }
        });
        renameRow.appendChild(inp);
        renameRow.appendChild(saveBtn);
        titleWrap.appendChild(renameRow);
        setTimeout(() => { inp.focus(); inp.select(); }, 0);
      } else {
        const nameEl = document.createElement("span");
        nameEl.className = "save-slot-name";
        nameEl.textContent = s.occupied ? s.slotName : "Empty Slot";
        titleWrap.appendChild(nameEl);
      }

      top.appendChild(titleWrap);

      const timeEl = document.createElement("span");
      timeEl.className = "save-slot-time";
      timeEl.textContent = s.occupied
        ? formatRelativeTime(s.updatedAt)
        : mode === "setup"
        ? isSelected
          ? "✓ Selected"
          : "Tap to select"
        : "Empty";
      top.appendChild(timeEl);
      card.appendChild(top);

      if (s.occupied) {
        const barWrap = document.createElement("div");
        barWrap.className = "save-slot-bar-wrap";
        barWrap.innerHTML = `<div class="save-slot-bar"><div class="save-slot-fill" style="width:${s.pct}%"></div></div><span class="save-slot-time">${s.mastered}/${s.total} (${s.pct}%)</span>`;
        card.appendChild(barWrap);

        const meta = document.createElement("div");
        meta.className = "save-slot-meta";
        meta.innerHTML = `<span>${s.themeEmoji} ${escapeHtml(s.themeName)}</span><span>•</span><span>${s.seals}/3 Seals</span><span>•</span><span>🪙 ${s.coins}</span><span>•</span><span>${s.unlockedRealms}/3 Realms</span>`;
        card.appendChild(meta);

        const actions = document.createElement("div");
        actions.className = "save-slot-actions";

        if (mode === "ingame" && s.slot === engine.activeSlot) {
          const activePill = document.createElement("span");
          activePill.className = "pill pill-emerald";
          activePill.textContent = "✓ Currently Playing";
          actions.appendChild(activePill);
        } else {
          const playBtn = document.createElement("button");
          playBtn.type = "button";
          playBtn.className = "btn-continue save-slot-play-btn";
          playBtn.textContent = mode === "setup" ? `▶ Resume Slot ${s.slot}` : `↻ Switch to Slot ${s.slot}`;
          playBtn.addEventListener("click", () => {
            if (mode === "ingame") closeSlotsModal();
            resumeSlotById(s.slot);
          });
          actions.appendChild(playBtn);
        }

        const renameBtn = document.createElement("button");
        renameBtn.type = "button";
        renameBtn.className = "btn-ghost-sm save-slot-icon-btn";
        renameBtn.textContent = "✏️ Rename";
        renameBtn.addEventListener("click", () => {
          renamingSlotId = renamingSlotId === s.slot ? null : s.slot;
          renderAllSaveSlotViews();
        });
        actions.appendChild(renameBtn);

        const canDelete = !(mode === "ingame" && s.slot === engine.activeSlot);
        if (canDelete) {
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "btn-ghost-sm save-slot-icon-btn save-slot-del-btn";
          delBtn.textContent = deleteArmedSlotId === s.slot ? "Confirm Delete?" : "🗑 Delete";
          delBtn.addEventListener("click", () => {
            if (deleteArmedSlotId !== s.slot) {
              deleteArmedSlotId = s.slot;
              if (deleteArmTimer) clearTimeout(deleteArmTimer);
              deleteArmTimer = setTimeout(() => {
                deleteArmedSlotId = null;
                renderAllSaveSlotViews();
              }, 3500);
              renderAllSaveSlotViews();
              return;
            }
            if (deleteArmTimer) clearTimeout(deleteArmTimer);
            deleteArmedSlotId = null;
            engine.deleteSaveSlot(s.slot);
            clearOverwriteArm();
            renderAllSaveSlotViews();
            syncRealmUi();
            syncResumeButtons();
          });
          actions.appendChild(delBtn);
        }

        card.appendChild(actions);
      } else if (mode === "ingame") {
        const actions = document.createElement("div");
        actions.className = "save-slot-actions";
        const newHereBtn = document.createElement("button");
        newHereBtn.type = "button";
        newHereBtn.className = "btn-secondary save-slot-play-btn";
        newHereBtn.textContent = `+ Start New Game in Slot ${s.slot}`;
        newHereBtn.addEventListener("click", () => {
          engine.saveProgress();
          selectedSaveSlot = s.slot;
          engine.setActiveSlot(s.slot);
          slotsModal.hidden = true;
          engine.setPaused(true);
          gameScreen.hidden = true;
          setupScreen.hidden = false;
          setMobileSetupPane("deck");
          renderAllSaveSlotViews();
          syncRealmUi();
          syncResumeButtons();
        });
        actions.appendChild(newHereBtn);
        card.appendChild(actions);
      }

      containerEl.appendChild(card);
    });
  }

  function renderAllSaveSlotViews() {
    renderSaveSlots(saveSlotsList, "setup");
    if (slotsModal && !slotsModal.hidden) {
      renderSaveSlots(slotsModalList, "ingame");
    }
  }

  function openSlotsModal() {
    if (!engine.state) return;
    engine.setPaused(true);
    engine.saveProgress();
    renamingSlotId = null;
    deleteArmedSlotId = null;
    if (slotsModalStatus) {
      slotsModalStatus.textContent = `✓ Auto-saved to Slot ${engine.activeSlot}`;
    }
    slotsModal.hidden = false;
    renderSaveSlots(slotsModalList, "ingame");
  }

  function closeSlotsModal() {
    slotsModal.hidden = true;
    renamingSlotId = null;
    deleteArmedSlotId = null;
    engine.setPaused(false);
  }

  if (btnOpenSlots) btnOpenSlots.addEventListener("click", openSlotsModal);
  if (btnCloseSlots) btnCloseSlots.addEventListener("click", closeSlotsModal);
  if (btnSaveNow) {
    btnSaveNow.addEventListener("click", () => {
      if (!engine.state) return;
      const ok = engine.saveProgress();
      if (slotsModalStatus) {
        slotsModalStatus.textContent = ok
          ? `✓ Saved to Slot ${engine.activeSlot} just now!`
          : "⚠️ Browser storage is full — delete an unused slot to free space.";
      }
      renderAllSaveSlotViews();
    });
  }

  renderSaveSlots(saveSlotsList, "setup");
  syncResumeButtons();

  // Phone Segmented Tabs on Screen 1 (Add Questions vs World & Deck)
  function setMobileSetupPane(paneName) {
    const showDeck = paneName === "deck";
    if (btnMobileTabAdd) {
      btnMobileTabAdd.classList.toggle("active", !showDeck);
      btnMobileTabAdd.setAttribute("aria-selected", !showDeck ? "true" : "false");
    }
    if (btnMobileTabDeck) {
      btnMobileTabDeck.classList.toggle("active", showDeck);
      btnMobileTabDeck.setAttribute("aria-selected", showDeck ? "true" : "false");
    }
    if (setupPaneAdd) setupPaneAdd.classList.toggle("active-mobile-pane", !showDeck);
    if (setupPaneDeck) setupPaneDeck.classList.toggle("active-mobile-pane", showDeck);
    if (typeof window.scrollTo === "function") window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (btnMobileTabAdd) btnMobileTabAdd.addEventListener("click", () => setMobileSetupPane("add"));
  if (btnMobileTabDeck) btnMobileTabDeck.addEventListener("click", () => setMobileSetupPane("deck"));

  // ================= MANUAL QUESTION BUILDER =================
  function setManualType(qtype) {
    manualQuestionType = qtype;
    btnTypeFlashcard.classList.toggle("active", qtype === "flashcard");
    btnTypeMcq.classList.toggle("active", qtype === "mcq");
    manualFlashcardFields.hidden = qtype !== "flashcard";
    manualMcqFields.hidden = qtype !== "mcq";
    manualError.hidden = true;
  }

  btnTypeFlashcard.addEventListener("click", () => setManualType("flashcard"));
  btnTypeMcq.addEventListener("click", () => setManualType("mcq"));

  btnManualImg.addEventListener("click", () => manualImgInput.click());
  manualImgInput.addEventListener("change", async () => {
    if (!manualImgInput.files || !manualImgInput.files[0]) return;
    try {
      const imgObj = await AW.NoteAnalyzer.createStudyImageFromFile(manualImgInput.files[0]);
      pendingManualImage = imgObj;
      manualImgName.textContent = imgObj.name;
    } catch (err) {
      manualError.textContent = err.message;
      manualError.hidden = false;
    } finally {
      manualImgInput.value = "";
    }
  });

  // Allow pasting a diagram image (Cmd+V / Ctrl+V) to attach it to the current question
  window.addEventListener("paste", async (e) => {
    if (setupScreen.hidden || !e.clipboardData) return;
    const items = Array.from(e.clipboardData.items || []);
    const imgItem = items.find((item) => item.type && item.type.startsWith("image/"));
    if (!imgItem) return;
    const file = imgItem.getAsFile();
    if (!file) return;
    e.preventDefault();
    try {
      const imgObj = await AW.NoteAnalyzer.createStudyImageFromFile(file);
      pendingManualImage = imgObj;
      manualImgName.textContent = imgObj.name;
      manualError.hidden = true;
    } catch (err) {
      manualError.textContent = err.message;
      manualError.hidden = false;
    }
  });

  function renderManualQuestionsList() {
    const count = manualQuestions.length;
    manualCountBadge.textContent = String(count);
    if (headerCountBadge) headerCountBadge.textContent = String(count);
    if (mobileDeckCount) mobileDeckCount.textContent = String(count);
    manualEmptyState.hidden = count > 0;
    manualListWrap.hidden = count === 0;
    btnPlayManualOnly.disabled = count === 0;
    updateStartButtonsForSlot();
    manualQList.innerHTML = "";

    const maxRendered = 120;
    const displayList = manualQuestions.slice(0, maxRendered);
    displayList.forEach((q, idx) => {
      const li = document.createElement("li");
      li.className = "deck-preview-row";
      const typeTag =
        q.ankiKind === "image-occlusion"
          ? "🖼 Anki Occlusion"
          : q.ankiKind === "cloze"
          ? "🃏 Anki Cloze"
          : q.fromAnki
          ? "📦 Anki Card"
          : q.questionType === "flashcard"
          ? "🃏 Flashcard (1–10)"
          : "☑️ Multiple Choice";
      const hasImg = Boolean(q.imageUrl || q.ankiMediaId || (q.ankiAnswerMediaIds && q.ankiAnswerMediaIds.length));
      const imgTag = hasImg && q.ankiKind !== "image-occlusion" ? " • 🖼" : "";

      const textWrap = document.createElement("div");
      textWrap.className = "deck-preview-text";
      textWrap.innerHTML = `<div class="deck-preview-topic"><strong>${idx + 1}. ${escapeHtml(q.topic)}</strong> <span class="muted">• ${typeTag}${imgTag}</span></div><div class="deck-preview-prompt">${escapeHtml(q.prompt)}</div>`;

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "deck-remove-btn";
      delBtn.title = "Remove question";
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", () => {
        manualQuestions.splice(idx, 1);
        saveManualQuestionsToStorage();
        renderManualQuestionsList();
      });

      li.appendChild(textWrap);
      li.appendChild(delBtn);
      manualQList.appendChild(li);
    });

    if (count > maxRendered) {
      const moreLi = document.createElement("li");
      moreLi.className = "deck-preview-row";
      moreLi.innerHTML = `<div class="deck-preview-text muted" style="text-align:center">…and ${count - maxRendered} more cards ready in your Study Deck</div>`;
      manualQList.appendChild(moreLi);
    }
  }

  renderManualQuestionsList();

  btnAddManualQ.addEventListener("click", () => {
    manualError.hidden = true;
    try {
      const checkedRadio = document.querySelector('input[name="manual-correct"]:checked');
      const correctIdx = checkedRadio ? Number(checkedRadio.value) : 0;

      const created = AW.NoteAnalyzer.createManualQuestion({
        questionType: manualQuestionType,
        topic: manualTopic.value,
        system: manualSystem.value,
        prompt: manualPrompt.value,
        answer: manualAnswer.value,
        options: manualOptInputs.map((inp) => inp.value),
        correctIndex: correctIdx,
        hint: manualHint.value,
        explanation: manualExplanation.value,
        imageUrl: pendingManualImage ? pendingManualImage.dataUrl : null,
        imageCaption: pendingManualImage ? pendingManualImage.caption : null
      });

      manualQuestions.push(created);
      saveManualQuestionsToStorage();
      renderManualQuestionsList();

      // Clear form for fast entry of the next question
      manualTopic.value = "";
      manualPrompt.value = "";
      manualAnswer.value = "";
      manualOptInputs.forEach((inp) => { inp.value = ""; });
      manualExplanation.value = "";
      manualHint.value = "";
      pendingManualImage = null;
      manualImgName.textContent = "None";
      manualPrompt.focus();
    } catch (err) {
      manualError.textContent = err.message;
      manualError.hidden = false;
    }
  });

  let clearConfirmTimer = null;
  btnClearManual.addEventListener("click", () => {
    if (manualQuestions.length >= 5 && btnClearManual.dataset.armed !== "1") {
      btnClearManual.dataset.armed = "1";
      btnClearManual.textContent = `Confirm Clear (${manualQuestions.length})?`;
      if (clearConfirmTimer) clearTimeout(clearConfirmTimer);
      clearConfirmTimer = setTimeout(() => {
        btnClearManual.dataset.armed = "0";
        btnClearManual.textContent = "Clear All";
      }, 3500);
      return;
    }
    if (clearConfirmTimer) clearTimeout(clearConfirmTimer);
    btnClearManual.dataset.armed = "0";
    btnClearManual.textContent = "Clear All";
    manualQuestions = [];
    saveManualQuestionsToStorage();
    renderManualQuestionsList();
  });

  function tryLaunchInSelectedSlot(deck, actionKey) {
    if (engine.hasSavedGame(selectedSaveSlot) && overwriteArmedAction !== actionKey) {
      overwriteArmedAction = actionKey;
      if (overwriteArmTimer) clearTimeout(overwriteArmTimer);
      overwriteArmTimer = setTimeout(() => {
        clearOverwriteArm();
        updateStartButtonsForSlot();
      }, 4500);
      if (slotOverwriteNote) {
        slotOverwriteNote.hidden = false;
        slotOverwriteNote.textContent = `⚠️ Slot ${selectedSaveSlot} already has a saved game. Click again to overwrite Slot ${selectedSaveSlot}, or select an empty Save Slot above to keep it safe!`;
      }
      updateStartButtonsForSlot();
      return;
    }
    clearOverwriteArm();
    launchGameWithDeck(deck, selectedSaveSlot);
  }

  btnPlayManualOnly.addEventListener("click", () => {
    if (manualQuestions.length === 0) return;
    const deck = AW.NoteAnalyzer.buildManualDeck(manualQuestions);
    tryLaunchInSelectedSlot(deck, "manual");
  });

  btnPlayBuiltin.addEventListener("click", () => {
    const deck = AW.NoteAnalyzer.buildBuiltinDeck();
    tryLaunchInSelectedSlot(deck, "builtin");
  });

  function resumeSlotById(slotId) {
    const targetSlot = slotId || getResumeTargetSlot();
    if (!targetSlot) return;
    engine.sound.init();
    clearOverwriteArm();
    selectedSaveSlot = targetSlot;
    if (engine.state && engine.activeSlot === targetSlot) {
      setupScreen.hidden = true;
      gameScreen.hidden = false;
      engine.setPaused(false);
      syncRealmUi();
      syncResumeButtons();
      return;
    }
    if (engine.loadSavedGame(targetSlot)) {
      pendingRealmUnlocks = [];
      setupScreen.hidden = true;
      gameScreen.hidden = false;
      renderAllSaveSlotViews();
      syncRealmUi();
      syncResumeButtons();
    }
  }

  function resumeExistingJourney() {
    resumeSlotById(getResumeTargetSlot());
  }

  btnContinueSave.addEventListener("click", resumeExistingJourney);
  if (btnHeaderResume) btnHeaderResume.addEventListener("click", resumeExistingJourney);
  if (btnMobileResume) btnMobileResume.addEventListener("click", resumeExistingJourney);
  if (btnMobilePlayMain) {
    btnMobilePlayMain.addEventListener("click", () => {
      const deck =
        manualQuestions.length > 0
          ? AW.NoteAnalyzer.buildManualDeck(manualQuestions)
          : AW.NoteAnalyzer.buildBuiltinDeck();
      tryLaunchInSelectedSlot(deck, "mobile");
    });
  }

  function launchGameWithDeck(deck, slotId) {
    const targetSlot = slotId || selectedSaveSlot || 1;
    engine.sound.init();
    pendingRealmUnlocks = [];
    if (realmLockHint) realmLockHint.hidden = true;
    clearOverwriteArm();
    selectedSaveSlot = targetSlot;
    setupScreen.hidden = true;
    gameScreen.hidden = false;
    engine.startNewGame(deck, targetSlot);
    renderAllSaveSlotViews();
    syncRealmUi();
    syncResumeButtons();
  }

  // ================= HUD RENDERING =================
  function renderHud(state, objectiveText) {
    // Seals
    hudSeals.querySelectorAll(".seal-slot").forEach((el) => {
      const unlocked = state.seals.includes(el.dataset.seal);
      el.classList.toggle("unlocked", unlocked);
    });

    // Lantern
    btnLantern.disabled = !state.hasLantern;
    btnLantern.classList.toggle("active", state.hasLantern && state.lanternActive);
    lanternLabel.textContent = !state.hasLantern ? "Locked" : state.lanternActive ? "Lit" : "Dim";

    // Hints, Coins & Study Streak
    hudHintsCount.textContent = String(state.hints);
    hudCoinsCount.textContent = String(state.coins || 0);
    const streak = state.streak || 0;
    const mult = engine.getStreakMultiplier();
    hudStreakChip.hidden = streak < 2;
    hudStreakCount.textContent = mult > 1 ? `${streak} (${mult}x)` : String(streak);
    hudStreakChip.classList.toggle("hot", streak >= 5);

    // Zone & active map theme (show live regional card progress when inside a realm or its cottages)
    const zoneDef = AW.WorldData.ZONES[state.zone];
    const activeRegion = engine.getRegionForZone(state.zone);
    if (activeRegion && zoneDef) {
      const rp = engine.getRegionProgress(activeRegion);
      hudZoneName.textContent = `${zoneDef.name} • ${rp.mastered}/${rp.total}`;
    } else {
      hudZoneName.textContent = zoneDef ? zoneDef.name : state.zone;
    }
    syncRealmUi();
    if (hudSlotLabel) {
      hudSlotLabel.textContent = `Slot ${engine.activeSlot}`;
    }

    // Mastery
    const stats = engine.getMasteryStats();
    const pct = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;
    hudMasteryFill.style.width = `${pct}%`;
    hudMasteryText.textContent = `${stats.mastered}/${stats.total} (${pct}%)`;

    // Objective
    hudObjective.textContent = objectiveText;
  }

  btnLantern.addEventListener("click", () => {
    engine.sound.init();
    engine.toggleLantern();
  });

  btnMute.addEventListener("click", () => {
    engine.sound.init();
    const muted = engine.sound.toggleMute();
    btnMute.textContent = muted ? "🔇" : "🔊";
  });

  btnOpenShop.addEventListener("click", () => openShopModal());
  btnOpenCodex.addEventListener("click", () => openCodexModal("quests"));
  btnOpenMap.addEventListener("click", () => openCodexModal("map"));

  btnNewNotes.addEventListener("click", () => {
    engine.saveProgress();
    engine.setPaused(true);
    gameScreen.hidden = true;
    setupScreen.hidden = false;
    if (realmLockHint) realmLockHint.hidden = true;
    clearOverwriteArm();
    selectedSaveSlot = engine.activeSlot || 1;
    renderAllSaveSlotViews();
    syncRealmUi();
    syncResumeButtons();
  });

  // ================= PORTRAIT GENERATOR & PERSONALITY HELPERS =================
  function pickNpcLine(npc, listKey, indexHint) {
    const list = npc && npc.personality && npc.personality[listKey];
    if (!Array.isArray(list) || list.length === 0) return null;
    const idx = Number.isFinite(indexHint) ? Math.abs(indexHint) % list.length : Math.floor(Math.random() * list.length);
    return list[idx];
  }

  function setEncounterTrait(npc) {
    if (!encNpcTrait) return;
    const trait = npc && npc.personality && npc.personality.trait;
    if (trait) {
      encNpcTrait.textContent = trait;
      encNpcTrait.hidden = false;
    } else {
      encNpcTrait.textContent = "";
      encNpcTrait.hidden = true;
    }
  }

  function buildNpcPortraitSvg(npc) {
    const c = (npc && npc.colors) || { cloak: "#4a3b6b", trim: "#e6b85c", skin: "#e6c8ab", hood: "#352852" };
    const app = npc && npc.appearance;

    if (!app) {
      if (npc.role === "lightning") {
        return `<svg viewBox="0 0 64 64" width="58" height="58">
          <rect x="14" y="12" width="36" height="42" rx="8" fill="#6b4514" stroke="#ffdd57" stroke-width="2.5"/>
          <polygon points="35,16 22,34 32,34 28,49 43,29 33,29" fill="#fff199"/>
        </svg>`;
      }
      if (npc.role === "lectern") {
        return `<svg viewBox="0 0 64 64" width="58" height="58">
          <rect x="26" y="34" width="12" height="22" rx="2" fill="#5c3b20"/>
          <rect x="16" y="52" width="32" height="6" rx="2" fill="#472d1b"/>
          <rect x="10" y="14" width="44" height="24" rx="5" fill="#7a502d" stroke="${c.trim}" stroke-width="2"/>
          <rect x="14" y="18" width="17" height="16" rx="2" fill="#fff5d6"/>
          <rect x="33" y="18" width="17" height="16" rx="2" fill="#fff5d6"/>
        </svg>`;
      }
      if (npc.role === "relic") {
        return `<svg viewBox="0 0 64 64" width="58" height="58">
          <polygon points="32,6 50,54 14,54" fill="${c.cloak}" stroke="${c.trim}" stroke-width="2.5"/>
          <line x1="32" y1="18" x2="32" y2="44" stroke="${c.trim}" stroke-width="3" stroke-linecap="round"/>
          <line x1="22" y1="30" x2="42" y2="30" stroke="${c.trim}" stroke-width="3" stroke-linecap="round"/>
        </svg>`;
      }
    }

    const isGuardian = npc.role === "guardian";
    const auraColor = (app && app.aura) || c.trim;
    const bodyFill = app && app.style === "medic" ? "#edf5f8" : c.cloak;
    const isBroad = app && app.build === "broad";
    const shoulderLeft = isBroad ? 13 : 16;
    const shoulderRight = isBroad ? 51 : 48;

    let backHair = "";
    if (app && app.hair) {
      if (app.hairStyle === "long_flowing") {
        backHair = `<ellipse cx="32" cy="41" rx="18" ry="20" fill="${app.hair}"/>`;
      } else if (app.hairStyle === "ponytail") {
        backHair = `<ellipse cx="47" cy="24" rx="7" ry="12" transform="rotate(24 47 24)" fill="${app.hair}"/>`;
      } else if (app.hairStyle === "bob") {
        backHair = `<ellipse cx="32" cy="31" rx="16.5" ry="13" fill="${app.hair}"/>`;
      } else if (app.hairStyle === "wavy") {
        backHair = `<circle cx="19" cy="31" r="6" fill="${app.hair}"/><circle cx="45" cy="31" r="6" fill="${app.hair}"/>`;
      }
    }

    let outfitDetails = `<rect x="28" y="40" width="8" height="22" fill="${c.trim}"/>`;
    if (app) {
      if (app.style === "elder") {
        outfitDetails = `<rect x="28" y="40" width="8" height="22" fill="${c.trim}"/><circle cx="32" cy="48" r="2.2" fill="#fff6cc"/><circle cx="32" cy="56" r="2.2" fill="#fff6cc"/>`;
      } else if (app.style === "apothecary") {
        outfitDetails = `<path d="M16 41 L32 51 L48 41 Z" fill="#3e8c72"/><rect x="14" y="54" width="36" height="4" fill="#5c3d24"/>`;
      } else if (app.style === "scholar" || app.style === "navigator") {
        const sc = app.scarf || c.trim;
        outfitDetails = `<rect x="19" y="37" width="26" height="8" rx="4" fill="${sc}"/><rect x="35" y="43" width="7" height="16" rx="2" fill="${sc}"/>`;
      } else if (app.style === "mason") {
        outfitDetails = `<rect x="20" y="44" width="24" height="18" rx="3" fill="#8a5a34"/><rect x="22" y="40" width="4" height="8" fill="#d9a959"/><rect x="38" y="40" width="4" height="8" fill="#d9a959"/>`;
      } else if (app.style === "scribe") {
        outfitDetails = `<line x1="18" y1="41" x2="46" y2="61" stroke="${c.trim}" stroke-width="6" stroke-linecap="round"/>`;
      } else if (app.style === "captain") {
        outfitDetails = `<rect x="29" y="40" width="6" height="22" fill="#231a26"/><circle cx="24" cy="46" r="2" fill="#ffd26e"/><circle cx="40" cy="46" r="2" fill="#ffd26e"/><circle cx="24" cy="54" r="2" fill="#ffd26e"/><circle cx="40" cy="54" r="2" fill="#ffd26e"/>`;
      } else if (app.style === "medic") {
        outfitDetails = `<rect x="27" y="40" width="10" height="22" fill="${c.cloak}"/><rect x="39" y="47" width="7" height="2.4" fill="#e04f5f"/><rect x="41.3" y="44.7" width="2.4" height="7" fill="#e04f5f"/><path d="M23 41 Q32 55 41 41" fill="none" stroke="#cbd8e3" stroke-width="2.4"/><circle cx="32" cy="51" r="3.2" fill="#ffd970" stroke="#9aa8b5" stroke-width="1"/>`;
      } else if (app.style === "merchant") {
        outfitDetails = `<rect x="26" y="40" width="12" height="22" fill="#fff5e1"/><polygon points="24,41 32,45 24,49" fill="#ffd970"/><polygon points="40,41 32,45 40,49" fill="#ffd970"/><circle cx="32" cy="45" r="2.2" fill="#f0a830"/>`;
      } else if (app.style === "apprentice") {
        outfitDetails = `<rect x="15" y="52" width="34" height="5" fill="#4d331d"/><rect x="28" y="51" width="8" height="7" rx="1.5" fill="#ffd26e"/>`;
      } else if (app.style === "oracle" || app.style === "seer") {
        outfitDetails = `<path d="M18 41 L32 54 L46 41" fill="none" stroke="${c.trim}" stroke-width="3"/><circle cx="32" cy="54" r="3" fill="${c.trim}"/>`;
      } else if (isGuardian) {
        outfitDetails = `<circle cx="15" cy="43" r="7" fill="${c.hood}"/><circle cx="49" cy="43" r="7" fill="${c.hood}"/><polygon points="32,43 38,51 32,59 26,51" fill="${c.trim}"/>`;
      }
    }

    let frontHair = "";
    if (app && app.hair && !isGuardian) {
      if (app.hairStyle === "bun") {
        frontHair = `<circle cx="32" cy="12" r="7" fill="${app.hair}"/><path d="M18 26 C18 13, 46 13, 46 26 C42 20, 22 20, 18 26 Z" fill="${app.hair}"/>`;
      } else if (app.hairStyle === "curly") {
        frontHair = `<circle cx="20" cy="21" r="5.5" fill="${app.hair}"/><circle cx="26" cy="16" r="6" fill="${app.hair}"/><circle cx="33" cy="15" r="6.2" fill="${app.hair}"/><circle cx="40" cy="17" r="5.8" fill="${app.hair}"/><circle cx="44" cy="22" r="5" fill="${app.hair}"/>`;
      } else if (app.hairStyle === "spiky") {
        frontHair = `<polygon points="18,26 20,14 27,20 33,11 38,19 45,14 46,26" fill="${app.hair}"/>`;
      } else if (app.hairStyle === "braid") {
        frontHair = `<path d="M18 26 C18 13, 46 13, 46 26 C41 21, 23 21, 18 26 Z" fill="${app.hair}"/><circle cx="19" cy="34" r="4" fill="${app.hair}"/><circle cx="17" cy="41" r="3.8" fill="${app.hair}"/><circle cx="16" cy="48" r="3.5" fill="${app.hair}"/>`;
      } else if (app.hairStyle === "swoop") {
        frontHair = `<path d="M18 27 C19 13, 46 13, 46 26 C38 19, 26 24, 18 27 Z" fill="${app.hair}"/>`;
      } else {
        frontHair = `<path d="M18 26 C18 13, 46 13, 46 26 C42 20, 22 20, 18 26 Z" fill="${app.hair}"/>`;
      }
    }

    let faceExtras = "";
    if (app) {
      if (app.beard === "braided") {
        faceExtras += `<polygon points="20,32 25,45 32,40 39,45 44,32" fill="${app.hair || "#7a6e65"}"/><rect x="23" y="40" width="4" height="2.4" fill="#e6b85c"/><rect x="37" y="40" width="4" height="2.4" fill="#e6b85c"/>`;
      } else if (app.beard === "scruffy") {
        faceExtras += `<path d="M21 32 Q32 45 43 32 Q32 39 21 32 Z" fill="${app.hair || "#3d3c42"}"/>`;
      }
      if (app.cheeks) {
        faceExtras += `<circle cx="23" cy="31" r="2.7" fill="rgba(255,118,138,0.52)"/><circle cx="41" cy="31" r="2.7" fill="rgba(255,118,138,0.52)"/>`;
      }
      if (app.freckles) {
        faceExtras += `<circle cx="23" cy="30" r="0.9" fill="#a86d48"/><circle cx="25.5" cy="31.3" r="0.9" fill="#a86d48"/><circle cx="39" cy="30" r="0.9" fill="#a86d48"/><circle cx="41.5" cy="31.3" r="0.9" fill="#a86d48"/>`;
      }
      if (app.inkSmudge) {
        faceExtras += `<ellipse cx="40" cy="32" rx="2.3" ry="1.4" fill="#231f2e"/>`;
      }
      if (app.eyebrows === "bushy") {
        faceExtras += `<rect x="22" y="22.5" width="7.5" height="2.6" rx="1" fill="${app.hair || "#6b6159"}"/><rect x="34.5" y="22.5" width="7.5" height="2.6" rx="1" fill="${app.hair || "#6b6159"}"/>`;
      }
      if (app.thirdEye) {
        faceExtras += `<polygon points="32,19 35,22.5 32,25 29,22.5" fill="${app.thirdEye}"/>`;
      }
    }

    const eyeColor = isGuardian ? c.trim : "#181b26";
    let eyesSvg = `<circle cx="26.5" cy="27.5" r="2.3" fill="${eyeColor}"/><circle cx="37.5" cy="27.5" r="2.3" fill="${eyeColor}"/>`;
    if (!isGuardian) {
      eyesSvg += `<circle cx="25.8" cy="26.7" r="0.8" fill="#ffffff"/><circle cx="36.8" cy="26.7" r="0.8" fill="#ffffff"/>`;
    }
    if (app && app.eyepatch) {
      eyesSvg = `<line x1="18" y1="21" x2="43" y2="30" stroke="#181a22" stroke-width="2"/><circle cx="26.5" cy="27.5" r="4" fill="#181a22"/><circle cx="37.5" cy="27.5" r="2.3" fill="${eyeColor}"/><circle cx="36.8" cy="26.7" r="0.8" fill="#ffffff"/>`;
    }
    if (app && app.glasses === "round") {
      eyesSvg += `<circle cx="26.5" cy="27.5" r="4.8" fill="rgba(255,255,255,0.14)" stroke="#f0c869" stroke-width="1.6"/><circle cx="37.5" cy="27.5" r="4.8" fill="rgba(255,255,255,0.14)" stroke="#f0c869" stroke-width="1.6"/><line x1="31.3" y1="27.5" x2="32.7" y2="27.5" stroke="#f0c869" stroke-width="1.6"/>`;
    }

    let mouthSvg = "";
    if (!isGuardian && app) {
      if (app.expression === "grin" || app.expression === "excited") {
        mouthSvg = `<path d="M27 33 Q32 38.5 37 33 Z" fill="#fff5eb" stroke="#8a4438" stroke-width="1.2"/>`;
      } else if (app.expression === "smirk") {
        mouthSvg = `<path d="M29 34 Q34 35.5 38 32.5" fill="none" stroke="#47281e" stroke-width="1.8" stroke-linecap="round"/>`;
      } else if (app.expression === "gruff") {
        mouthSvg = `<line x1="28" y1="34" x2="36" y2="34" stroke="#3b261c" stroke-width="1.8" stroke-linecap="round"/>`;
      } else if (app.expression === "mysterious" || app.expression === "serene") {
        mouthSvg = `<path d="M28.5 33.5 Q32 36 35.5 33.5" fill="none" stroke="#6b4452" stroke-width="1.6" stroke-linecap="round"/>`;
      } else {
        mouthSvg = `<path d="M27.5 33 Q32 36.8 36.5 33" fill="none" stroke="#783d30" stroke-width="1.7" stroke-linecap="round"/>`;
      }
    }

    let headwearSvg = "";
    if (app) {
      if (app.headwear === "circlet") {
        headwearSvg = `<path d="M20 21 Q32 18 44 21" fill="none" stroke="#ffe184" stroke-width="2.2"/><circle cx="32" cy="18.5" r="3" fill="#fff4bd"/>`;
      } else if (app.headwear === "herb_cap") {
        headwearSvg = `<path d="M16 24 C17 9, 47 9, 48 24 Z" fill="#2d705c"/><ellipse cx="36" cy="9" rx="7" ry="3.2" transform="rotate(-24 36 9)" fill="#7cf29c"/>`;
      } else if (app.headwear === "bandana") {
        headwearSvg = `<rect x="18" y="17" width="28" height="6" rx="2" fill="#c98948"/><polygon points="44,19 52,24 46,28" fill="#b37234"/>`;
      } else if (app.headwear === "hairpin") {
        headwearSvg = `<line x1="36" y1="18" x2="51" y2="10" stroke="#ffd970" stroke-width="2.6" stroke-linecap="round"/><circle cx="51" cy="10" r="3" fill="#fff2a8"/>`;
      } else if (app.headwear === "tricorn") {
        headwearSvg = `<polygon points="10,22 32,5 54,22" fill="#232636" stroke="#f0b85c" stroke-width="2"/><circle cx="32" cy="16" r="2.5" fill="#ffd26e"/>`;
      } else if (app.headwear === "headband") {
        headwearSvg = `<rect x="21" y="11" width="22" height="8" rx="3" fill="#f4f9fc"/><rect x="29" y="14" width="6" height="2" fill="#e04f5f"/><rect x="31" y="12" width="2" height="6" fill="#e04f5f"/>`;
      } else if (app.headwear === "moon_veil") {
        headwearSvg = `<path d="M15 26 C15 8, 49 8, 49 26 C44 19, 20 19, 15 26 Z" fill="${c.hood}"/><path d="M29 14 A4 4 0 1 0 35 14 A2.8 2.8 0 1 1 29 14 Z" fill="#7cf7ff"/>`;
      } else if (app.headwear === "feathered_beret") {
        headwearSvg = `<ellipse cx="30" cy="16" rx="16" ry="7" transform="rotate(-10 30 16)" fill="#7d2c63" stroke="#ffd970" stroke-width="1.2"/><path d="M39 15 Q50 4 54 8" fill="none" stroke="#ffe070" stroke-width="3.4" stroke-linecap="round"/>`;
      } else if (app.headwear === "cap") {
        headwearSvg = `<path d="M18 22 C18 11, 46 11, 46 22 Z" fill="#c98b3e"/><rect x="26" y="19" width="22" height="4" rx="2" fill="#a86d28"/>`;
      } else if (app.headwear === "goggles") {
        headwearSvg = `<rect x="18" y="17" width="28" height="4" fill="#c98f3c"/><circle cx="26" cy="19" r="5" fill="#7df2ff" stroke="#e6b85c" stroke-width="2"/><circle cx="38" cy="19" r="5" fill="#7df2ff" stroke="#e6b85c" stroke-width="2"/>`;
      } else if (app.headwear === "star_halo") {
        headwearSvg = `<ellipse cx="32" cy="9" rx="14" ry="4" fill="none" stroke="#ffe58a" stroke-width="2.2"/><circle cx="32" cy="5" r="3" fill="#fff9cc"/>`;
      } else if (app.headwear === "bone_helm") {
        headwearSvg = `<path d="M17 26 C17 11, 47 11, 47 26 Z" fill="${c.hood}"/><line x1="24" y1="16" x2="14" y2="5" stroke="#f7f0df" stroke-width="3.5" stroke-linecap="round"/><line x1="40" y1="16" x2="50" y2="5" stroke="#f7f0df" stroke-width="3.5" stroke-linecap="round"/>`;
      } else if (app.headwear === "coral_crown") {
        headwearSvg = `<polygon points="19,21 17,9 26,16 32,6 38,16 47,9 45,21" fill="#ffd27a"/>`;
      } else if (app.headwear === "lightning_crown") {
        headwearSvg = `<polyline points="19,21 24,8 32,16 40,7 45,21" fill="none" stroke="#88ffff" stroke-width="3" stroke-linejoin="round"/>`;
      }
    }

    // Mini signature prop badge in bottom-right corner
    let propSvg = "";
    if (app) {
      if (app.prop === "lantern_staff") {
        propSvg = `<line x1="54" y1="62" x2="54" y2="30" stroke="#7a5230" stroke-width="2.6"/><circle cx="54" cy="28" r="5.5" fill="#ffe580" stroke="#fff6cc" stroke-width="1.4"/>`;
      } else if (app.prop === "potion_flask") {
        propSvg = `<circle cx="53" cy="52" r="6" fill="#57f2c8" stroke="#d4fff2" stroke-width="1.4"/><rect x="51" y="43" width="4" height="4" fill="#d4fff2"/>`;
      } else if (app.prop === "tome") {
        propSvg = `<rect x="46" y="44" width="12" height="15" rx="2" fill="#8a3d3d" stroke="#ffe58a" stroke-width="1.3"/>`;
      } else if (app.prop === "mallet") {
        propSvg = `<line x1="51" y1="62" x2="54" y2="42" stroke="#78502e" stroke-width="2.6"/><rect x="47" y="37" width="13" height="7" rx="2" fill="#9aa2a8"/>`;
      } else if (app.prop === "quill") {
        propSvg = `<path d="M48 58 Q56 44 55 34" fill="none" stroke="#ffe082" stroke-width="3.2" stroke-linecap="round"/>`;
      } else if (app.prop === "spyglass") {
        propSvg = `<line x1="49" y1="58" x2="57" y2="41" stroke="#f0b85c" stroke-width="4" stroke-linecap="round"/>`;
      } else if (app.prop === "orb" || app.prop === "spark_orb") {
        propSvg = `<circle cx="53" cy="48" r="6.2" fill="#7cf7ff" stroke="#ffffff" stroke-width="1.2"/>`;
      } else if (app.prop === "coin_pouch") {
        propSvg = `<circle cx="53" cy="52" r="6" fill="#f0b840" stroke="#fff5b8" stroke-width="1.3"/>`;
      } else if (app.prop === "compass") {
        propSvg = `<circle cx="53" cy="51" r="6" fill="#1d2b44" stroke="#f2b872" stroke-width="2"/><line x1="53" y1="47" x2="53" y2="55" stroke="#ff6b6b" stroke-width="1.8"/>`;
      } else if (app.prop === "astrolabe") {
        propSvg = `<circle cx="53" cy="48" r="6.5" fill="none" stroke="#ffe58a" stroke-width="1.6"/><ellipse cx="53" cy="48" rx="6.5" ry="2.5" fill="none" stroke="#ffe58a" stroke-width="1.4"/>`;
      }
    }

    return `<svg viewBox="0 0 64 64" width="58" height="58">
      <circle cx="32" cy="30" r="27" fill="${auraColor}" fill-opacity="0.12"/>
      ${backHair}
      <path d="M${shoulderLeft - 5} 62 L${shoulderLeft} 40 L${shoulderRight} 40 L${shoulderRight + 5} 62 Z" fill="${bodyFill}"/>
      ${outfitDetails}
      <circle cx="32" cy="27" r="13.5" fill="${c.skin}"/>
      ${frontHair}
      ${faceExtras}
      ${eyesSvg}
      ${mouthSvg}
      ${headwearSvg}
      ${propSvg}
    </svg>`;
  }

  // ================= MERCHANT PIP'S COSMETIC, PET & TROPHY SHOP =================
  function openShopModal(defaultCategory) {
    if (!engine.state) return;
    engine.setPaused(true);
    if (defaultCategory) activeShopCategory = defaultCategory;
    shopFeedback.hidden = true;
    const pipNpc = (AW.WorldData.NPCS_BY_ZONE.house_apothecary || []).find((n) => n.id === "npc_shopkeeper_pip");
    if (pipNpc) {
      if (shopPipPortrait) shopPipPortrait.innerHTML = buildNpcPortraitSvg(pipNpc);
      if (shopSubtitle) {
        const quip = pickNpcLine(pipNpc, "idleQuips");
        shopSubtitle.textContent = quip ? `Pip: "${quip}"` : pipNpc.greeting;
      }
    }
    renderShopModal();
    shopModal.hidden = false;
  }

  function closeShopModal() {
    shopModal.hidden = true;
    engine.setPaused(false);
  }

  btnCloseShop.addEventListener("click", closeShopModal);
  shopTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeShopCategory = btn.dataset.shopCat;
      shopFeedback.hidden = true;
      renderShopModal();
    });
  });

  function renderShopModal() {
    const state = engine.state;
    const items = (AW.WorldData.SHOP_ITEMS && AW.WorldData.SHOP_ITEMS[activeShopCategory]) || [];
    shopCoinsPill.textContent = `🪙 ${state.coins || 0} Coins`;
    shopTabs.forEach((b) => b.classList.toggle("active", b.dataset.shopCat === activeShopCategory));

    const cos = state.cosmetics || { cloak: "emerald", hat: "hood", pet: "none", owned: [], decor: [] };
    const prefix =
      activeShopCategory === "cloaks"
        ? "cloak"
        : activeShopCategory === "hats"
        ? "hat"
        : activeShopCategory === "pets"
        ? "pet"
        : "decor";

    shopItemsGrid.innerHTML = "";
    items.forEach((item) => {
      const ownedKey = `${prefix}:${item.id}`;
      const isOwned =
        item.cost === 0 ||
        cos.owned.includes(ownedKey) ||
        (activeShopCategory === "decor" && cos.decor.includes(item.id));
      const isEquipped =
        (activeShopCategory === "cloaks" && cos.cloak === item.id) ||
        (activeShopCategory === "hats" && cos.hat === item.id) ||
        (activeShopCategory === "pets" && cos.pet === item.id) ||
        (activeShopCategory === "decor" && cos.decor.includes(item.id));

      const card = document.createElement("div");
      card.className = `shop-item-card ${isEquipped ? "equipped" : ""}`;

      const swatchStyle = item.cloak
        ? `background:linear-gradient(135deg, ${item.cloak}, ${item.hood}); border-color:${item.trim};`
        : "background:rgba(255,255,255,0.08);";

      card.innerHTML = `
        <div>
          <div class="shop-item-top">
            <div class="shop-item-swatch" style="${swatchStyle}">${item.icon || "✦"}</div>
            <div>
              <strong style="font-size:0.9rem">${escapeHtml(item.name)}</strong>
              <div class="muted" style="font-size:0.74rem">${isOwned ? (isEquipped ? "Equipped" : "Owned") : `🪙 ${item.cost} Coins`}</div>
            </div>
          </div>
          ${item.desc ? `<p class="shop-item-desc" style="margin-top:7px">${escapeHtml(item.desc)}</p>` : ""}
        </div>
      `;

      const actionBtn = document.createElement("button");
      actionBtn.type = "button";
      actionBtn.className = isEquipped ? "btn-ghost-sm" : isOwned ? "btn-secondary" : "btn-primary";
      actionBtn.style.padding = "7px 10px";
      actionBtn.style.fontSize = "0.82rem";
      actionBtn.disabled = isEquipped;
      actionBtn.textContent = isEquipped
        ? activeShopCategory === "decor"
          ? "✓ Placed in Trophy Hall"
          : "✓ Equipped"
        : isOwned
        ? "Equip"
        : `Buy • 🪙 ${item.cost}`;

      actionBtn.addEventListener("click", () => {
        const res = engine.buyOrEquipItem(activeShopCategory, item.id);
        shopFeedback.hidden = false;
        if (!res.ok) {
          shopFeedback.className = "shop-feedback warn";
          shopFeedback.textContent = res.reason;
        } else {
          shopFeedback.className = "shop-feedback";
          shopFeedback.textContent = res.purchased
            ? activeShopCategory === "decor"
              ? `✓ Unlocked ${item.name}! Visit the Study & Trophy Hall (East cottage) to admire it.`
              : `✓ Purchased & equipped ${item.name}!`
            : `✓ Equipped ${item.name}!`;
          renderShopModal();
        }
      });

      card.appendChild(actionBtn);
      shopItemsGrid.appendChild(card);
    });
  }

  // ================= TREASURE CHEST ENCOUNTER =================
  function getDeckCardPool(count) {
    const state = engine.state;
    const deckIds = ((state.deckMeta && state.deckMeta.deckIds) || Object.keys(state.questionMap)).filter(
      (id) => Boolean(state.questionMap[id])
    );
    const reviewFirst = state.reviewQueue.filter((id) => state.questionMap[id]);
    const unmastered = deckIds.filter((id) => {
      const m = state.mastery[id];
      return (!m || !m.mastered) && !reviewFirst.includes(id);
    });
    const shuffledAll = deckIds.slice().sort(() => Math.random() - 0.5);
    const qIds = [];
    for (const id of [...reviewFirst, ...unmastered, ...shuffledAll]) {
      if (!qIds.includes(id)) qIds.push(id);
      if (qIds.length >= count) break;
    }
    return qIds;
  }

  function openChestEncounter(chest) {
    if (!engine.state || !chest) return;
    engine.setPaused(true);
    const regionId = engine.getRegionForZone(engine.state.zone);
    let qIds = engine.getNextUnmasteredCards(regionId, 1);
    if (qIds.length === 0) qIds = engine.getNextUnmasteredCards(null, 1);
    if (qIds.length === 0) qIds = getDeckCardPool(1);
    activeEncounter = {
      type: "questions",
      isChest: true,
      chest,
      npc: { name: chest.label, role: "chest" },
      questionIds: qIds,
      currentIndex: 0,
      correctCount: 0,
      isReview: false
    };
    encPortrait.innerHTML = `<span style="font-size:28px">${chest.legendary ? "💎" : "🧰"}</span>`;
    encNpcName.textContent = chest.label;
    setEncounterTrait(null);
    encNpcTitle.textContent = `Locked Treasure Chest • Reward: +${chest.coins} 🪙${chest.hints ? ` & +${chest.hints} ✨` : ""}`;
    encProgressPill.hidden = true;
    encTimerPill.hidden = true;
    encNarrativeView.hidden = false;
    encQuestionView.hidden = true;
    encNarrativeText.textContent = `A glowing anatomical lock seals the ${chest.label}! Master 1 study card to pop it open and claim +${chest.coins} Gold Coins${chest.hints ? ` and +${chest.hints} Hint Elixir${chest.hints > 1 ? "s" : ""}` : ""}.`;
    btnEncContinue.textContent = "Unlock Chest 🗝";
    encounterModal.hidden = false;
  }

  function clearLightningTimer() {
    if (lightningTimerId) {
      clearInterval(lightningTimerId);
      lightningTimerId = null;
    }
    encTimerPill.hidden = true;
  }

  function startLightningTimer() {
    clearLightningTimer();
    if (!activeEncounter || !activeEncounter.isLightning) return;
    activeEncounter.timeLeft = 60;
    encTimerPill.hidden = false;
    encTimerPill.textContent = "⚡ 60s";
    lightningTimerId = setInterval(() => {
      if (!activeEncounter || !activeEncounter.isLightning) {
        clearLightningTimer();
        return;
      }
      activeEncounter.timeLeft -= 1;
      encTimerPill.textContent = `⚡ ${Math.max(0, activeEncounter.timeLeft)}s`;
      if (activeEncounter.timeLeft <= 5 && activeEncounter.timeLeft > 0) {
        engine.sound.playTick();
      }
      if (activeEncounter.timeLeft <= 0) {
        clearLightningTimer();
        finishEncounterQuestions();
      }
    }, 1000);
  }

  // ================= ENCOUNTER / DIALOGUE LOGIC =================
  function openSignModal(text) {
    engine.setPaused(true);
    clearLightningTimer();
    activeEncounter = { type: "sign" };
    const zoneDef = AW.WorldData.ZONES[engine.state.zone];
    const isIndoors = Boolean(zoneDef && zoneDef.isInterior);
    encPortrait.innerHTML = `<span style="font-size:26px">${isIndoors ? "📜" : "🪧"}</span>`;
    encNpcName.textContent = isIndoors ? "Study Notes" : "Carved Signpost";
    setEncounterTrait(null);
    encNpcTitle.textContent = zoneDef ? zoneDef.name : engine.state.zone;
    encProgressPill.hidden = true;
    encNarrativeView.hidden = false;
    encQuestionView.hidden = true;
    encNarrativeText.textContent = text;
    btnEncContinue.textContent = "Close";
    encounterModal.hidden = false;
  }

  function openNpcEncounter(npc) {
    // Merchant Pip opens the Cosmetic, Pet & Trophy Shop directly!
    if (npc.role === "shop") {
      openShopModal();
      return;
    }

    engine.setPaused(true);
    clearLightningTimer();
    const state = engine.state;
    const completed = state.completedNpcs.includes(npc.id);

    encPortrait.innerHTML = buildNpcPortraitSvg(npc);
    encNpcName.textContent = npc.name;
    setEncounterTrait(npc);
    encNpcTitle.textContent = npc.title;
    encProgressPill.hidden = true;
    encounterModal.hidden = false;

    // Special Case 0: 60-Second Lightning Trial Podium
    if (npc.role === "lightning") {
      const qIds = getDeckCardPool(60);
      activeEncounter = {
        type: "questions",
        npc,
        questionIds: qIds,
        currentIndex: 0,
        correctCount: 0,
        isReview: true,
        isLightning: true,
        timeLeft: 60
      };
      encNarrativeView.hidden = false;
      encQuestionView.hidden = true;
      const best = state.lightningBest || 0;
      encNarrativeText.textContent = `Welcome to the 60-Second Lightning Trial! Race the clock to master as many cards from your deck as possible (+10 🪙 per card, plus streak multipliers). Current Personal Best: ${best} card${best === 1 ? "" : "s"}.`;
      btnEncContinue.textContent = "⚡ Start 60s Trial!";
      return;
    }

    // Special Case 1: Elder Veyra (Lantern Intro → Full-Deck Progress Guide → 100% Mastery Victory)
    if (npc.id === "npc_elder_veyra") {
      if (!state.hasLantern) {
        let qIds = engine.getNextUnmasteredCards(null, 1);
        if (qIds.length === 0) qIds = state.npcAssignments[npc.id] || getDeckCardPool(1);
        activeEncounter = {
          type: "questions",
          npc,
          questionIds: qIds,
          currentIndex: 0,
          correctCount: 0,
          isReview: false
        };
        encNarrativeView.hidden = false;
        encQuestionView.hidden = true;
        encNarrativeText.textContent = npc.greeting;
        btnEncContinue.textContent = "Accept Riddle";
        return;
      }
      if (engine.isVictoryReady() && !state.victoryTriggered) {
        activeEncounter = { type: "victory_elder", npc };
        encNarrativeView.hidden = false;
        encQuestionView.hidden = true;
        encNarrativeText.textContent = npc.victorySpeech;
        btnEncContinue.textContent = "Restore the Codex ✦";
        return;
      }
      const pO = engine.getRegionProgress("osseon");
      const pC = engine.getRegionProgress("cardia");
      const pS = engine.getRegionProgress("synapse");
      const stats = engine.getMasteryStats();
      activeEncounter = { type: "talk_only", npc };
      encNarrativeView.hidden = false;
      encQuestionView.hidden = true;
      encNarrativeText.textContent = state.victoryTriggered
        ? `All ${stats.mastered}/${stats.total} cards in your Codex shine brightly! Keep enjoying Lightning Trials, Pip's Boutique, or upload a new Anki deck anytime.`
        : `To lift the mist forever, master every card across all three realms and claim all 3 Seals (${stats.mastered}/${stats.total} mastered so far):\n• 🦴 Osseon Ridge (North): ${pO.mastered}/${pO.total}${state.seals.includes("seal_structure") ? " ✓ Seal Claimed" : ""}\n• ❤️ Cardia Harbor (East): ${pC.mastered}/${pC.total}${state.seals.includes("seal_flow") ? " ✓ Seal Claimed" : ""}\n• ⚡ Synapse Hollow (West): ${pS.mastered}/${pS.total}${state.seals.includes("seal_signal") ? " ✓ Seal Claimed" : ""}`;
      btnEncContinue.textContent = "Continue Journey";
      return;
    }

    // Special Case 2: Wandering Archivist Mael (Spaced-Repetition Review + Extra Deck Cards)
    if (npc.role === "archivist") {
      if (state.reviewQueue.length > 0) {
        const qIds = state.reviewQueue.slice(0, 5);
        activeEncounter = {
          type: "questions",
          npc,
          questionIds: qIds,
          currentIndex: 0,
          correctCount: 0,
          isReview: true
        };
        encNarrativeView.hidden = false;
        encQuestionView.hidden = true;
        encNarrativeText.textContent = `Welcome back! I found ${state.reviewQueue.length} concept(s) that slipped past you earlier. Let's review ${qIds.length} of them now so you can master them for good.`;
        btnEncContinue.textContent = "Begin Review";
      } else {
        const unmastered = engine.getAllUnmasteredIds();
        if (unmastered.length > 0) {
          const qIds = unmastered.slice(0, Math.max(5, engine.getEncounterBatchSize()));
          activeEncounter = {
            type: "questions",
            npc,
            questionIds: qIds,
            currentIndex: 0,
            correctCount: 0,
            isReview: true
          };
          encNarrativeView.hidden = false;
          encQuestionView.hidden = true;
          encNarrativeText.textContent = `Your study deck still holds ${unmastered.length} unmastered card(s)! Ready to study the next batch of ${qIds.length}? Every card you master counts toward its region's Seal!`;
          btnEncContinue.textContent = `Study ${qIds.length} Cards`;
        } else {
          activeEncounter = { type: "talk_only", npc };
          encNarrativeView.hidden = false;
          encQuestionView.hidden = true;
          encNarrativeText.textContent = npc.afterDone;
          btnEncContinue.textContent = "Close";
        }
      }
      return;
    }

    // Special Case 2b: Endless Study Lectern & Oracle Celestia (Unlimited Deck Practice)
    if (npc.role === "lectern") {
      const deckIds = ((state.deckMeta && state.deckMeta.deckIds) || Object.keys(state.questionMap)).filter(
        (id) => Boolean(state.questionMap[id])
      );
      const reviewFirst = state.reviewQueue.filter((id) => state.questionMap[id]);
      const unmastered = deckIds.filter((id) => {
        const m = state.mastery[id];
        return (!m || !m.mastered) && !reviewFirst.includes(id);
      });
      const batchTarget = Math.max(5, engine.getEncounterBatchSize());
      const pool = [...reviewFirst, ...unmastered];
      const fallbackPool = deckIds.slice().sort(() => Math.random() - 0.5);
      const qIds = [];
      for (const id of [...pool, ...fallbackPool]) {
        if (!qIds.includes(id)) qIds.push(id);
        if (qIds.length >= batchTarget) break;
      }
      activeEncounter = {
        type: "questions",
        npc,
        questionIds: qIds,
        currentIndex: 0,
        correctCount: 0,
        isReview: true
      };
      encNarrativeView.hidden = false;
      encQuestionView.hidden = true;
      const totalRemaining = reviewFirst.length + unmastered.length;
      encNarrativeText.textContent =
        totalRemaining > 0
          ? `${npc.name} opens to a fresh set of ${qIds.length} unmastered cards (${totalRemaining} remaining across all 3 realms). Every mastered card advances its region's Seal!`
          : `All cards in your deck are mastered! ${npc.name} has prepared a shuffled refresher set of ${qIds.length} cards for endless practice.`;
      btnEncContinue.textContent = "Begin Study Session";
      return;
    }

    // Special Case 3: Shrine Guardians — Scaled to FULL Regional Card Mastery!
    if (npc.role === "guardian") {
      const regionId = engine.getRegionForZone(npc.zone);
      const rp = engine.getRegionProgress(regionId);
      const hasSeal = Boolean(npc.sealId && state.seals.includes(npc.sealId));

      if (hasSeal) {
        activeEncounter = { type: "talk_only", npc };
        encNarrativeView.hidden = false;
        encQuestionView.hidden = true;
        encNarrativeText.textContent = npc.afterDone;
        btnEncContinue.textContent = "Close";
        return;
      }

      // All cards in this region already mastered via villagers, cottages, chests, or lectern!
      if (rp.remaining === 0) {
        activeEncounter = { type: "claim_seal_direct", npc };
        encNarrativeView.hidden = false;
        encQuestionView.hidden = true;
        encNarrativeText.textContent = `You have mastered all ${rp.total} study cards bound to this realm! My arcane shield dissolves before your wisdom—step forward and claim the ${npc.sealName}!`;
        btnEncContinue.textContent = `Claim ${npc.sealName} ✦`;
        return;
      }

      // Final Seal Boss Trial when down to the last bossTrialSize cards in the region
      if (rp.isFinalBossReady) {
        const qIds = engine.getNextUnmasteredCards(regionId, rp.remaining);
        activeEncounter = {
          type: "questions",
          npc,
          regionId,
          isFinalSealTrial: true,
          isVanguard: false,
          questionIds: qIds,
          currentIndex: 0,
          correctCount: 0,
          isReview: false
        };
        encNarrativeView.hidden = false;
        encQuestionView.hidden = true;
        encNarrativeText.textContent = `FINAL SEAL TRIAL (${rp.mastered}/${rp.total} mastered)! Only ${qIds.length} unmastered card${qIds.length === 1 ? "" : "s"} guard the ${npc.sealName}. Master them to shatter my Arcane Shield and claim the Seal!`;
        btnEncContinue.textContent = `⚔️ Begin Final Seal Trial (${qIds.length})`;
        return;
      }

      // Vanguard Boss Wave: region still has more cards than the final boss wave!
      const waveSize = Math.min(5, Math.max(engine.getEncounterBatchSize(), 4), rp.remaining - rp.bossTrialSize);
      const qIds = engine.getNextUnmasteredCards(regionId, Math.max(1, waveSize));
      activeEncounter = {
        type: "questions",
        npc,
        regionId,
        isFinalSealTrial: false,
        isVanguard: true,
        questionIds: qIds,
        currentIndex: 0,
        correctCount: 0,
        isReview: false
      };
      encNarrativeView.hidden = false;
      encQuestionView.hidden = true;
      encNarrativeText.textContent = `The ${npc.sealName} is fortified by ${rp.remaining} unmastered card${rp.remaining === 1 ? "" : "s"} in this realm (${rp.mastered}/${rp.total} mastered).\n\nHelp villagers and explore cottages—or strike my shield directly in a ${qIds.length}-card Vanguard Wave right now!`;
      btnEncContinue.textContent = `⚔️ Strike Shield (${qIds.length} Cards)`;
      return;
    }

    // Normal Villagers, Cottage NPCs, Healer & Relics — stay active as long as their region has unmastered cards!
    const regionId = engine.getRegionForZone(npc.zone);
    const batchSize = engine.getEncounterBatchSize();
    const qIds = engine.getNextUnmasteredCards(regionId, batchSize);
    const remainingCount = regionId ? engine.getRegionProgress(regionId).remaining : engine.getAllUnmasteredIds().length;

    if (qIds.length === 0) {
      if (npc.role === "healer") {
        engine.completeNpcEncounter(npc);
      }
      activeEncounter = { type: "talk_only", npc };
      encNarrativeView.hidden = false;
      encQuestionView.hidden = true;
      const sealHint =
        regionId &&
        !state.seals.includes(regionId === "osseon" ? "seal_structure" : regionId === "cardia" ? "seal_flow" : "seal_signal")
          ? " Every card in this realm is mastered—visit the Shrine Guardian to claim your Seal!"
          : "";
      encNarrativeText.textContent = npc.afterDone + sealHint;
      btnEncContinue.textContent = "Close";
      return;
    }

    activeEncounter = {
      type: "questions",
      npc,
      regionId,
      isRepeatBatch: completed,
      questionIds: qIds,
      currentIndex: 0,
      correctCount: 0,
      isReview: false
    };

    encNarrativeView.hidden = false;
    encQuestionView.hidden = true;
    if (!completed) {
      encNarrativeText.textContent = `${npc.greeting}\n\n(${qIds.length} card${qIds.length === 1 ? "" : "s"} in this quest • ${remainingCount} remaining ${regionId ? "in this realm" : "in your deck"})`;
      btnEncContinue.textContent = `Accept Quest (${qIds.length} Cards)`;
    } else {
      const repeatIntro =
        npc.repeatGreeting ||
        `Ready for another study batch? There are still ${remainingCount} unmastered card${remainingCount === 1 ? "" : "s"} ${regionId ? "in this realm" : "in your deck"}—let's tackle ${qIds.length} more together!`;
      encNarrativeText.textContent = `${repeatIntro}\n\n(${qIds.length} cards • ${remainingCount} remaining • +15 🪙 completion bonus)`;
      btnEncContinue.textContent = `Study ${qIds.length} More Cards ✦`;
    }
  }

  btnEncContinue.addEventListener("click", () => {
    if (!activeEncounter) return;
    if (activeEncounter.type === "sign" || activeEncounter.type === "talk_only" || activeEncounter.type === "reward") {
      closeEncounterModal();
      return;
    }
    if (activeEncounter.type === "claim_seal_direct") {
      const npc = activeEncounter.npc;
      engine.completeNpcEncounter(npc);
      activeEncounter = { type: "reward" };
      encNarrativeText.textContent = `${npc.rewardText} (+60 🪙)`;
      btnEncContinue.textContent = "Continue Journey";
      return;
    }
    if (activeEncounter.type === "victory_elder") {
      engine.completeNpcEncounter(activeEncounter.npc);
      closeEncounterModal();
      openVictoryModal();
      return;
    }
    if (activeEncounter.type === "questions") {
      if (activeEncounter.isLightning && !lightningTimerId) {
        startLightningTimer();
      }
      renderCurrentQuestion();
    }
  });

  function renderCurrentQuestion() {
    const enc = activeEncounter;
    const qId = enc.questionIds[enc.currentIndex];
    const q = engine.state.questionMap[qId];
    if (!q) {
      finishEncounterQuestions();
      return;
    }

    const seq = ++questionRenderSeq;
    const isFlashcard = q.questionType === "flashcard";
    enc.answered = false;
    enc.hintUsed = false;
    enc.revealed = false;
    enc.isFlashcard = isFlashcard;
    enc.currentQuestion = q;

    encNarrativeView.hidden = true;
    encQuestionView.hidden = false;

    encProgressPill.hidden = false;
    encProgressPill.textContent = enc.isLightning
      ? `Cleared: ${enc.correctCount}`
      : enc.isChest
      ? "Chest Lock"
      : `${enc.isReview ? "Review" : enc.npc.role === "guardian" ? "Trial" : "Riddle"} ${enc.currentIndex + 1} / ${enc.questionIds.length}`;

    // Shrine Guardian Arcane Shield Boss Bar
    const isBoss = Boolean(enc.npc && enc.npc.role === "guardian" && !enc.isReview);
    encBossBar.hidden = !isBoss;
    if (isBoss) {
      const totalHp = enc.questionIds.length;
      const remainingHp = Math.max(0, totalHp - enc.correctCount);
      encBossHpText.textContent = `${remainingHp} / ${totalHp} Shield`;
      encBossHpFill.style.width = `${Math.round((remainingHp / Math.max(1, totalHp)) * 100)}%`;
    }

    const sysMeta = AW.SYSTEM_META[q.system] || AW.SYSTEM_META.general;
    qSystemPill.textContent = sysMeta.name;
    qTypePill.textContent =
      q.ankiKind === "image-occlusion"
        ? "🖼 Anki Image Occlusion"
        : q.ankiKind === "cloze"
        ? "🃏 Anki Cloze (1–10)"
        : isFlashcard
        ? "🃏 Flashcard (1–10)"
        : "☑️ Multiple Choice";
    qTypePill.className = isFlashcard ? "pill pill-gold" : "pill pill-muted";
    qSourcePill.textContent = q.fromAnki ? `📦 ${q.ankiDeckName ? q.ankiDeckName.split(" › ").slice(-1)[0] : "Anki"}` : "Custom Question";
    qSourcePill.hidden = !q.fromUserNotes;
    const hasFrontDiagram = Boolean(q.imageUrl || q.ankiMediaId);
    qImagePill.hidden = !hasFrontDiagram;
    qDiffPill.textContent = (q.difficulty || "novice").replace(/^\w/, (c) => c.toUpperCase());

    const npcVoiceIntro = pickNpcLine(enc.npc, "questionIntros", enc.currentIndex);
    qNpcIntro.textContent = `"${npcVoiceIntro || q.npcIntro}"`;
    function syncQuestionOcclusion() {
      if (!activeEncounter || activeEncounter.currentQuestion !== q) return;
      AW.AnkiImporter.renderOcclusionSvg(
        qOcclusionSvg,
        q.occlusion,
        Boolean(activeEncounter.revealed),
        qImageEl.naturalWidth,
        qImageEl.naturalHeight
      );
    }

    qImageEl.onload = syncQuestionOcclusion;
    AW.AnkiImporter.renderOcclusionSvg(qOcclusionSvg, q.occlusion, false);
    if (hasFrontDiagram) {
      qImageBarLabel.textContent = q.occlusion
        ? "Anki Image Occlusion — click Reveal Answer to lift the mask"
        : q.fromAnki
        ? "Diagram from your Anki card"
        : "Diagram from your study notes";
      qImageEl.alt = q.imageCaption ? `Study diagram related to ${sysMeta.name}` : "Anatomy diagram from your study notes";
      qImageWrap.hidden = false;
      btnZoomQImage.hidden = false;
      if (q.imageUrl) {
        qImageEl.src = q.imageUrl;
      } else if (q.ankiMediaId) {
        qImageEl.removeAttribute("src");
        AW.AnkiImporter.resolveMediaUrl(q.ankiMediaId).then((url) => {
          if (seq !== questionRenderSeq) return;
          if (url) {
            qImageEl.src = url;
          } else {
            AW.AnkiImporter.renderOcclusionSvg(qOcclusionSvg, null, false);
            btnZoomQImage.hidden = true;
            qImageBarLabel.textContent =
              "Diagram unavailable after reload — re-upload your Anki file in ✏️ Questions to restore images.";
          }
        });
      }
    } else {
      qImageEl.removeAttribute("src");
      qImageWrap.hidden = true;
    }
    qPrompt.textContent = q.prompt;

    qHintBox.hidden = true;
    qHintText.textContent = q.hint;

    qFeedbackBox.hidden = true;
    btnNextQuestion.hidden = true;

    const canHint = engine.state.hints > 0;
    btnUseHint.disabled = !canHint;
    btnUseHint.textContent = canHint
      ? `🏮 Use Lantern Hint (${engine.state.hints} left)`
      : "🏮 No Hints Left";

    if (isFlashcard) {
      qOptions.hidden = true;
      qOptions.innerHTML = "";
      qFlashcardArea.hidden = false;
      fcScratchpad.value = "";
      fcScratchpad.disabled = false;
      btnRevealAnswer.hidden = false;
      fcAnswerBox.hidden = true;
      fcAnswerText.textContent = q.answer || q.explanation || "";
      fcAnswerImages.innerHTML = "";
      fcAnswerImages.hidden = true;
      fcRatingBox.hidden = true;
      fcRatingScale.innerHTML = "";
      for (let score = 1; score <= 10; score++) {
        const tier = score <= 4 ? "tier-low" : score <= 6 ? "tier-mid" : "tier-high";
        const rBtn = document.createElement("button");
        rBtn.type = "button";
        rBtn.className = `fc-rate-btn ${tier}`;
        rBtn.dataset.rating = String(score);
        rBtn.textContent = String(score);
        rBtn.title = `Rate ${score}/10`;
        rBtn.addEventListener("click", () => submitFlashcardRating(score, q));
        fcRatingScale.appendChild(rBtn);
      }
    } else {
      qFlashcardArea.hidden = true;
      qOptions.hidden = false;
      qOptions.innerHTML = "";
      q.options.forEach((optText, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "q-option-btn";
        btn.dataset.index = String(idx);
        btn.innerHTML = `<span class="q-option-key">${idx + 1}</span><span>${escapeHtml(optText)}</span>`;
        btn.addEventListener("click", () => submitAnswer(idx, q));
        qOptions.appendChild(btn);
      });
    }
  }

  btnRevealAnswer.addEventListener("click", () => {
    if (!activeEncounter || !activeEncounter.isFlashcard || activeEncounter.revealed) return;
    activeEncounter.revealed = true;
    btnRevealAnswer.hidden = true;
    fcScratchpad.disabled = true;
    fcAnswerBox.hidden = false;
    fcRatingBox.hidden = false;

    const q = activeEncounter.currentQuestion;
    if (q && q.occlusion) {
      AW.AnkiImporter.renderOcclusionSvg(
        qOcclusionSvg,
        q.occlusion,
        true,
        qImageEl.naturalWidth,
        qImageEl.naturalHeight
      );
      qImageBarLabel.textContent = "✓ Masked region uncovered — compare and rate 1–10";
    }

    // Lazily reveal any Back-side Anki answer diagrams
    if (q && Array.isArray(q.ankiAnswerMediaIds) && q.ankiAnswerMediaIds.length > 0) {
      const seq = questionRenderSeq;
      fcAnswerImages.innerHTML = "";
      Promise.all(q.ankiAnswerMediaIds.map((mId) => AW.AnkiImporter.resolveMediaUrl(mId))).then((urls) => {
        if (seq !== questionRenderSeq) return;
        const valid = urls.filter(Boolean);
        if (valid.length === 0) return;
        fcAnswerImages.hidden = false;
        valid.forEach((url, idx) => {
          const img = document.createElement("img");
          img.className = "fc-answer-img";
          img.src = url;
          img.alt = `${q.topic || "Anki"} answer diagram ${idx + 1}`;
          img.addEventListener("click", () => openImageLightbox(url, q.topic || "Answer Diagram"));
          fcAnswerImages.appendChild(img);
        });
      });
    }

    engine.sound.playInteract();
    if (fcRatingBox && typeof fcRatingBox.scrollIntoView === "function") {
      fcRatingBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  function triggerBossShieldHit() {
    if (!activeEncounter || !activeEncounter.npc || activeEncounter.npc.role !== "guardian") return;
    const totalHp = activeEncounter.questionIds.length;
    const remainingHp = Math.max(0, totalHp - activeEncounter.correctCount);
    encBossHpText.textContent = remainingHp === 0 ? "SHIELD SHATTERED!" : `${remainingHp} / ${totalHp} Shield`;
    encBossHpFill.style.width = `${Math.round((remainingHp / Math.max(1, totalHp)) * 100)}%`;
    encounterCard.classList.remove("boss-hit");
    void encounterCard.offsetWidth;
    encounterCard.classList.add("boss-hit");
  }

  function submitFlashcardRating(rating, q) {
    if (!activeEncounter || activeEncounter.answered) return;
    activeEncounter.answered = true;
    const isMastered = rating >= 7;
    const isBoss = Boolean(activeEncounter.npc && activeEncounter.npc.role === "guardian" && !activeEncounter.isReview);

    const res = engine.recordAnswer(q.id, isMastered, rating, {
      isBoss,
      isReview: activeEncounter.isReview,
      isLightning: activeEncounter.isLightning
    });
    if (isMastered) {
      activeEncounter.correctCount += 1;
      if (isBoss) triggerBossShieldHit();
      if (activeEncounter.isLightning) encProgressPill.textContent = `Cleared: ${activeEncounter.correctCount}`;
    }

    fcRatingScale.querySelectorAll(".fc-rate-btn").forEach((btn) => {
      const val = Number(btn.dataset.rating);
      btn.disabled = true;
      if (val === rating) btn.classList.add("selected");
    });

    btnUseHint.disabled = true;

    qFeedbackBox.hidden = false;
    qFeedbackBox.className = `feedback-box ${isMastered ? "correct" : "wrong"}`;
    const coinTag = isMastered && res.coinsEarned ? ` (+${res.coinsEarned} 🪙${res.multiplier > 1 ? ` • 🔥 ${res.streak} Streak!` : ""})` : "";
    const milestoneTag = res.milestoneReached ? ` • 🎉 ${res.milestoneReached} Mastered (+35 🪙 +1 ✨)!` : "";
    const realmUnlockTag =
      res.newlyUnlockedRealms && res.newlyUnlockedRealms.length
        ? ` • ✨ ${res.newlyUnlockedRealms.map((id) => `${AW.WorldData.MAP_THEMES[id].emoji} ${AW.WorldData.MAP_THEMES[id].name}`).join(" & ")} Unlocked!`
        : "";
    qFeedbackTitle.textContent = isMastered
      ? `✦ Rated ${rating}/10 — Mastered!${coinTag}${milestoneTag}${realmUnlockTag}`
      : `↺ Rated ${rating}/10 — Added to Archivist Mael's review ledger.`;
    const fcReaction = pickNpcLine(activeEncounter.npc, isMastered ? "correctLines" : "wrongLines");
    qFeedbackExplanation.textContent = fcReaction
      ? `${activeEncounter.npc.name}: "${fcReaction}"`
      : isMastered
      ? "Strong recall! This flashcard counts toward completing your current quest or trial."
      : "No worries—visit Archivist Mael in Crossroads Haven anytime to practice this flashcard again.";

    btnNextQuestion.hidden = false;
    btnNextQuestion.textContent =
      activeEncounter.isLightning
        ? "Next Card ⚡ →"
        : activeEncounter.currentIndex + 1 < activeEncounter.questionIds.length
        ? "Next Question →"
        : "Finish Encounter →";
  }

  function submitAnswer(selectedIdx, q) {
    if (!activeEncounter || activeEncounter.answered) return;
    activeEncounter.answered = true;
    const isCorrect = selectedIdx === q.correctIndex;
    const isBoss = Boolean(activeEncounter.npc && activeEncounter.npc.role === "guardian" && !activeEncounter.isReview);

    const res = engine.recordAnswer(q.id, isCorrect, null, {
      isBoss,
      isReview: activeEncounter.isReview,
      isLightning: activeEncounter.isLightning
    });
    if (isCorrect) {
      activeEncounter.correctCount += 1;
      if (isBoss) triggerBossShieldHit();
      if (activeEncounter.isLightning) encProgressPill.textContent = `Cleared: ${activeEncounter.correctCount}`;
    }

    const buttons = qOptions.querySelectorAll(".q-option-btn");
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correctIndex) btn.classList.add("correct");
      else if (idx === selectedIdx && !isCorrect) btn.classList.add("wrong");
    });

    btnUseHint.disabled = true;

    qFeedbackBox.hidden = false;
    qFeedbackBox.className = `feedback-box ${isCorrect ? "correct" : "wrong"}`;
    const coinTag = isCorrect && res.coinsEarned ? ` (+${res.coinsEarned} 🪙${res.multiplier > 1 ? ` • 🔥 ${res.streak} Streak!` : ""})` : "";
    const milestoneTag = res.milestoneReached ? ` • 🎉 ${res.milestoneReached} Mastered (+35 🪙 +1 ✨)!` : "";
    const realmUnlockTag =
      res.newlyUnlockedRealms && res.newlyUnlockedRealms.length
        ? ` • ✨ ${res.newlyUnlockedRealms.map((id) => `${AW.WorldData.MAP_THEMES[id].emoji} ${AW.WorldData.MAP_THEMES[id].name}`).join(" & ")} Unlocked!`
        : "";
    qFeedbackTitle.textContent = isCorrect
      ? `✦ Correct!${coinTag}${milestoneTag}${realmUnlockTag}`
      : "✕ Not quite — saved to Archivist Mael's review ledger.";
    const mcqReaction = pickNpcLine(activeEncounter.npc, isCorrect ? "correctLines" : "wrongLines");
    qFeedbackExplanation.textContent = mcqReaction
      ? `${activeEncounter.npc.name}: "${mcqReaction}"\n${q.explanation}`
      : q.explanation;

    btnNextQuestion.hidden = false;
    btnNextQuestion.textContent =
      activeEncounter.isLightning
        ? "Next Card ⚡ →"
        : activeEncounter.currentIndex + 1 < activeEncounter.questionIds.length
        ? "Next Question →"
        : "Finish Encounter →";
  }

  btnUseHint.addEventListener("click", () => {
    if (!activeEncounter || activeEncounter.answered || activeEncounter.hintUsed) return;
    if (engine.useHint()) {
      activeEncounter.hintUsed = true;
      qHintBox.hidden = false;
      btnUseHint.disabled = true;
      btnUseHint.textContent = "🏮 Hint Revealed";
    }
  });

  btnNextQuestion.addEventListener("click", () => {
    if (!activeEncounter) return;
    activeEncounter.currentIndex += 1;
    if (activeEncounter.isLightning && activeEncounter.currentIndex >= activeEncounter.questionIds.length) {
      // Loop shuffled deck if player clears every card before 60s expires!
      activeEncounter.questionIds = getDeckCardPool(60);
      activeEncounter.currentIndex = 0;
    }
    if (activeEncounter.currentIndex < activeEncounter.questionIds.length) {
      renderCurrentQuestion();
    } else {
      finishEncounterQuestions();
    }
  });

  function finishEncounterQuestions() {
    const enc = activeEncounter;
    clearLightningTimer();
    const total = enc.questionIds.length;
    encQuestionView.hidden = true;
    encNarrativeView.hidden = false;
    encProgressPill.hidden = true;
    encBossBar.hidden = true;

    if (enc.isLightning) {
      const score = enc.correctCount;
      const prevBest = engine.state.lightningBest || 0;
      const isNewRecord = score > prevBest && score > 0;
      if (isNewRecord) {
        engine.state.lightningBest = score;
        engine.state.coins += 25;
        engine.sound.playChestOpen();
        engine.saveProgress();
        engine.emitStateUpdate();
      }
      activeEncounter = { type: "reward" };
      encNarrativeText.textContent = isNewRecord
        ? `⚡ TIME'S UP! NEW PERSONAL BEST: ${score} card${score === 1 ? "" : "s"} mastered in 60 seconds! You earned a +25 🪙 New High Score bonus!`
        : `⚡ TIME'S UP! You mastered ${score} card${score === 1 ? "" : "s"} in 60 seconds (Personal Best: ${engine.state.lightningBest || 0}). Step up to the podium anytime to beat your record!`;
      btnEncContinue.textContent = "Awesome! ⚡";
      return;
    }

    if (enc.isChest) {
      activeEncounter = { type: "reward" };
      if (enc.correctCount >= 1) {
        const loot = engine.openChest(enc.chest);
        encNarrativeText.textContent = `🎉 The lock springs open! Inside the ${enc.chest.label} you found +${loot.coinsEarned} Gold Coins${loot.hintsEarned ? ` and +${loot.hintsEarned} Hint Elixir${loot.hintsEarned > 1 ? "s" : ""}` : ""}! Visit Merchant Pip (or click 🛍 Shop) to spend your coins!`;
        btnEncContinue.textContent = "Claim Treasure 🪙";
      } else {
        encNarrativeText.textContent = `The chest lock clicks shut for now—review that card in your Codex and try unlocking the ${enc.chest.label} again anytime!`;
        btnEncContinue.textContent = "Try Again Later";
      }
      return;
    }

    // Shrine Guardian Vanguard Wave or Final Seal Trial resolution
    if (enc.npc && enc.npc.role === "guardian" && !enc.isReview) {
      const rp = engine.getRegionProgress(enc.regionId || engine.getRegionForZone(enc.npc.zone));
      if (rp.remaining === 0) {
        engine.completeNpcEncounter(enc.npc);
        activeEncounter = { type: "reward" };
        encNarrativeText.textContent = `${enc.npc.rewardText} (${rp.mastered}/${rp.total} realm cards mastered • +60 🪙)`;
        btnEncContinue.textContent = "Claim Seal ✦";
        return;
      }
      activeEncounter = { type: "reward" };
      if (enc.isVanguard && enc.correctCount > 0) {
        const bonus = enc.correctCount === total ? 20 : 10;
        engine.state.coins += bonus;
        engine.saveProgress();
        engine.emitStateUpdate();
        encNarrativeText.textContent = `⚔️ Shield weakened! You mastered ${enc.correctCount} of ${total} cards (+${bonus} 🪙 Vanguard bonus). ${rp.remaining} unmastered card${rp.remaining === 1 ? "" : "s"} remain in this realm (${rp.mastered}/${rp.total} mastered).${rp.isFinalBossReady ? " Challenge me again for the FINAL SEAL TRIAL!" : ""}`;
        btnEncContinue.textContent = rp.isFinalBossReady ? "Ready for Final Trial!" : "Keep Weakening Shield";
      } else {
        encNarrativeText.textContent = `You mastered ${enc.correctCount} of ${total} card${total === 1 ? "" : "s"}. Only ${rp.remaining} unmastered card${rp.remaining === 1 ? "" : "s"} remain in this realm (${rp.mastered}/${rp.total})—challenge me again to shatter the final shield and claim the ${enc.npc.sealName}!`;
        btnEncContinue.textContent = "I'll Return Prepared";
      }
      return;
    }

    const passed = enc.isReview
      ? true
      : enc.correctCount >= Math.ceil(total / 2);

    if (enc.isReview) {
      activeEncounter = { type: "reward" };
      encNarrativeText.textContent =
        enc.correctCount === total
          ? `Marvelous! You mastered all ${total} review concept(s) and earned +1 Hint Elixir.`
          : `You answered ${enc.correctCount} of ${total} correctly. Any remaining tricky concepts stay safe in my ledger for next time!`;
      if (enc.correctCount === total) {
        engine.state.hints += 1;
        engine.saveProgress();
        engine.emitStateUpdate();
      }
      btnEncContinue.textContent = "Return to Village";
      return;
    }

    if (passed) {
      engine.completeNpcEncounter(enc.npc);
      activeEncounter = { type: "reward" };
      const rp = enc.regionId ? engine.getRegionProgress(enc.regionId) : null;
      const realmNote = rp
        ? rp.remaining === 0
          ? ` All ${rp.total} cards in this realm are mastered—visit the Shrine Guardian to claim your Seal!`
          : ` (${rp.mastered}/${rp.total} mastered in this realm)`
        : "";
      encNarrativeText.textContent = enc.isRepeatBatch
        ? `Brilliant study batch! You mastered ${enc.correctCount}/${total} cards and earned a +15 🪙 completion bonus.${realmNote}`
        : `${enc.npc.rewardText} (${enc.correctCount}/${total} correct)${realmNote}`;
      btnEncContinue.textContent = "Continue Journey";
    } else {
      activeEncounter = { type: "reward" };
      encNarrativeText.textContent = `You answered ${enc.correctCount} of ${total} correctly. Study the explanations in your Codex or speak with Archivist Mael in Crossroads Haven, then talk to me again whenever you are ready!`;
      btnEncContinue.textContent = "I'll Return Prepared";
    }
  }

  function closeEncounterModal() {
    clearLightningTimer();
    encounterModal.hidden = true;
    activeEncounter = null;
    if (victoryModal.hidden && pendingRealmUnlocks.length > 0) {
      openNextRealmUnlockModal();
      return;
    }
    engine.setPaused(false);
  }

  btnCloseEncounter.addEventListener("click", closeEncounterModal);

  // ================= CODEX & MAP MODAL =================
  function openCodexModal(defaultTab = "quests") {
    if (!engine.state) return;
    engine.setPaused(true);
    const rank = engine.getScholarRank();
    const totalChests = Object.values(AW.WorldData.CHESTS_BY_ZONE || {}).reduce((acc, arr) => acc + arr.length, 0);
    codexDeckSubtitle.textContent = `${rank.icon} ${rank.title} • ${engine.state.deckMeta.deckName} • Chests: ${engine.state.openedChests.length}/${totalChests} • Best Streak: ${engine.state.bestStreak || 0}`;
    switchCodexTab(defaultTab);
    codexModal.hidden = false;
  }

  function closeCodexModal() {
    codexModal.hidden = true;
    engine.setPaused(false);
  }

  btnCloseCodex.addEventListener("click", closeCodexModal);

  codexTabs.forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => switchCodexTab(tabBtn.dataset.tab));
  });

  function switchCodexTab(tabName) {
    codexTabs.forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
    tabQuests.hidden = tabName !== "quests";
    tabMastery.hidden = tabName !== "mastery";
    tabMap.hidden = tabName !== "map";

    if (tabName === "quests") renderQuestsTab();
    if (tabName === "mastery") renderMasteryTab();
    if (tabName === "map") renderMapTab();
  }

  function renderQuestsTab() {
    const state = engine.state;
    const items = AW.WorldData.QUEST_DEFS.map((q) => {
      const done = state.completedQuests.includes(q.id);
      const badge = done
        ? `<span class="pill pill-emerald">Completed</span>`
        : `<span class="pill ${q.type === "Main Quest" ? "pill-gold" : "pill-cyan"}">${escapeHtml(q.type)}</span>`;
      return `<div class="codex-item">
        <div class="codex-item-head">
          <strong>${escapeHtml(q.title)} <span class="muted">• ${escapeHtml(q.zone)}</span></strong>
          ${badge}
        </div>
        <p>${escapeHtml(q.description)}</p>
      </div>`;
    });
    tabQuests.innerHTML = `<div class="codex-list">${items.join("")}</div>`;
  }

  let codexMasteryFilter = "all";
  let codexMasteryQuery = "";

  function renderMasteryTab() {
    const state = engine.state;
    const ids = state.deckMeta.deckIds || Object.keys(state.questionMap);
    let masteredCount = 0;
    let reviewCount = 0;
    let unseenCount = 0;

    const entries = [];
    for (const id of ids) {
      const q = state.questionMap[id];
      if (!q) continue;
      const m = state.mastery[id];
      let bucket = "unseen";
      if (m && m.mastered) {
        bucket = "mastered";
        masteredCount++;
      } else if (m && m.needsReview) {
        bucket = "review";
        reviewCount++;
      } else {
        unseenCount++;
      }
      entries.push({ id, q, m, bucket });
    }

    const qLower = codexMasteryQuery.trim().toLowerCase();
    const filtered = entries.filter(({ q, bucket }) => {
      if (codexMasteryFilter !== "all" && bucket !== codexMasteryFilter) return false;
      if (qLower) {
        const hay = `${q.topic || ""} ${q.prompt || ""} ${q.sourceSnippet || ""} ${q.ankiDeckName || ""}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    const filterButtons = [
      { key: "all", label: `All (${entries.length})` },
      { key: "review", label: `Needs Review (${reviewCount})` },
      { key: "unseen", label: `Unseen (${unseenCount})` },
      { key: "mastered", label: `Mastered (${masteredCount})` }
    ]
      .map(
        (f) =>
          `<button type="button" class="codex-filter-chip ${codexMasteryFilter === f.key ? "active" : ""}" data-filter="${f.key}">${f.label}</button>`
      )
      .join("");

    const rows = filtered.slice(0, 120).map(({ q, m }) => {
      const sysName = (AW.SYSTEM_META[q.system] || AW.SYSTEM_META.general).name;
      const ratingNote = m && Number.isFinite(m.lastRating) ? ` (${m.lastRating}/10)` : "";
      let statusPill = `<span class="pill pill-muted">Unseen</span>`;
      if (m && m.mastered) statusPill = `<span class="pill pill-emerald">Mastered${ratingNote}</span>`;
      else if (m && m.needsReview) statusPill = `<span class="pill pill-crimson">Needs Review${ratingNote}</span>`;

      const typeBadge = q.ankiKind === "image-occlusion" ? "🖼 " : q.questionType === "flashcard" ? "🃏 " : "";
      const thumbHtml = q.imageUrl
        ? `<img class="codex-thumb" src="${escapeHtml(q.imageUrl)}" alt="${escapeHtml(q.imageCaption || q.topic)}" data-zoom-src="${escapeHtml(q.imageUrl)}" data-zoom-caption="${escapeHtml(q.imageCaption || q.topic)}" />`
        : "";

      return `<div class="codex-item">
        <div class="codex-item-head">
          <strong>${typeBadge}${q.imageUrl && q.ankiKind !== "image-occlusion" ? "🖼 " : ""}${escapeHtml(q.topic)} <span class="muted">• ${escapeHtml(sysName)}</span></strong>
          ${statusPill}
        </div>
        <div class="codex-item-body">
          ${thumbHtml}
          <p>${escapeHtml(q.sourceSnippet || q.explanation)}</p>
        </div>
      </div>`;
    });

    const moreNote =
      filtered.length > 120
        ? `<p class="muted" style="text-align:center; font-size:0.8rem">Showing first 120 of ${filtered.length} matching cards — use search above to narrow down.</p>`
        : "";

    tabMastery.innerHTML = `
      <div class="codex-filter-bar">
        <div class="codex-filter-chips">${filterButtons}</div>
        <input id="codex-mastery-search" type="search" class="codex-search-input" placeholder="Search cards…" value="${escapeHtml(codexMasteryQuery)}" />
      </div>
      <div class="codex-list">${rows.length ? rows.join("") : `<p class="muted" style="text-align:center; padding:16px 0">No cards match this filter.</p>`}${moreNote}</div>
    `;

    tabMastery.querySelectorAll(".codex-filter-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        codexMasteryFilter = btn.dataset.filter;
        renderMasteryTab();
      });
    });

    const searchInput = document.getElementById("codex-mastery-search");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        codexMasteryQuery = searchInput.value;
        const caret = searchInput.selectionStart;
        renderMasteryTab();
        const nextInp = document.getElementById("codex-mastery-search");
        if (nextInp) {
          nextInp.focus();
          if (caret !== null) nextInp.setSelectionRange(caret, caret);
        }
      });
    }

    tabMastery.querySelectorAll(".codex-thumb").forEach((imgEl) => {
      imgEl.addEventListener("click", () => {
        openImageLightbox(imgEl.dataset.zoomSrc, imgEl.dataset.zoomCaption);
      });
    });
  }

  function renderMapTab() {
    const state = engine.state;
    const sanctuaryOpen = engine.isSecretSanctuaryUnlocked();
    const nodes = [
      { id: "osseon", cls: "map-pos-osseon", seal: "seal_structure", sealLabel: "🦴 Seal of Structure" },
      { id: "synapse", cls: "map-pos-synapse", seal: "seal_signal", sealLabel: "⚡ Seal of Signal" },
      { id: "crossroads", cls: "map-pos-crossroads", seal: null, sealLabel: "🏮 Starting Sanctuary" },
      { id: "cardia", cls: "map-pos-cardia", seal: "seal_flow", sealLabel: "❤️ Seal of Flow" },
      { id: "sanctuary", cls: "map-pos-sanctuary", seal: null, sealLabel: sanctuaryOpen ? "✨ Secret Realm Unlocked" : "🔒 50% Mastery or 2 Seals", isSecret: true }
    ];

    const currentZoneDef = AW.WorldData.ZONES[state.zone];
    const effectiveVillage = (currentZoneDef && currentZoneDef.parentZone) || state.zone;
    const isIndoors = Boolean(currentZoneDef && currentZoneDef.isInterior);

    const html = nodes
      .map((n) => {
        const z = AW.WorldData.ZONES[n.id];
        const isCurrent = effectiveVillage === n.id;
        const hasSeal = n.seal && state.seals.includes(n.seal);
        const rp = n.seal ? engine.getRegionProgress(n.id) : null;
        const rpPct = rp && rp.total > 0 ? Math.round((rp.mastered / rp.total) * 100) : 0;
        const progressHtml = rp
          ? `<div class="map-region-progress">
              <div class="map-region-bar"><div class="map-region-fill" style="width:${rpPct}%"></div></div>
              <span class="map-region-count">${rp.mastered}/${rp.total} Mastered${rp.remaining === 0 ? " ✓" : ` • ${rp.remaining} left`}</span>
            </div>`
          : "";
        const canTravel = !isCurrent && (n.id === "crossroads" || state.visitedZones.includes(n.id) || (n.isSecret && sanctuaryOpen));
        const pill = isCurrent
          ? `<span class="pill pill-gold">${isIndoors ? `Indoors: ${escapeHtml(currentZoneDef.name)}` : "You Are Here"}</span>`
          : hasSeal
          ? `<span class="pill pill-emerald">✓ Seal Claimed</span>`
          : `<span class="pill ${n.isSecret && sanctuaryOpen ? "pill-cyan" : "pill-muted"}">${n.sealLabel}</span>`;
        const travelBtn = canTravel
          ? `<button type="button" class="btn-secondary map-fast-travel-btn" data-travel-zone="${n.id}">✨ Fast Travel</button>`
          : "";
        return `<div class="map-node ${n.cls} ${isCurrent ? "current" : ""}">
          <h4>${escapeHtml(z.name)}</h4>
          <p>${escapeHtml(z.subtitle)}</p>
          ${progressHtml}
          ${pill}
          ${travelBtn}
        </div>`;
      })
      .join("");

    const unlockedRealms = engine.getUnlockedRealms();
    const thresholds = engine.getRealmThresholds();
    const realmCardsHtml = (AW.WorldData.REALM_ORDER || ["forest", "bubblegum", "ocean"])
      .map((rId, idx) => {
        const def = AW.WorldData.MAP_THEMES[rId];
        const isUnlocked = unlockedRealms.includes(rId);
        const isActive = (state.mapTheme || "forest") === rId;
        const req = thresholds[rId];
        const statusHtml = isActive
          ? `<span class="pill pill-gold">✓ Active</span>`
          : isUnlocked
          ? `<button type="button" class="btn-secondary map-realm-switch-btn" data-switch-realm="${rId}" style="padding:5px 10px; font-size:0.76rem; width:100%">✨ Enter Realm</button>`
          : `<span class="muted">🔒 ${thresholds.mastered}/${req.cards} cards or ${req.seals} Seal${req.seals > 1 ? "s" : ""}</span>`;
        return `<div class="map-realm-card ${isActive ? "active" : ""} ${!isUnlocked ? "locked" : ""}">
          <strong>${idx + 1}. ${def.emoji} ${escapeHtml(def.name)}</strong>
          ${statusHtml}
        </div>`;
      })
      .join("");

    tabMap.innerHTML = `
      <div class="map-realms-strip">${realmCardsHtml}</div>
      <p class="muted" style="margin-top:0">Walk along the North, East, West, or South Starlight paths—or click <strong>✨ Fast Travel</strong> on any visited village to teleport instantly!</p>
      <div class="world-map-grid">${html}</div>
    `;

    tabMap.querySelectorAll(".map-realm-switch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextRealm = btn.dataset.switchRealm;
        closeCodexModal();
        engine.setMapTheme(nextRealm);
        syncRealmUi();
      });
    });

    tabMap.querySelectorAll(".map-fast-travel-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dest = btn.dataset.travelZone;
        closeCodexModal();
        engine.fastTravelTo(dest);
      });
    });
  }

  // ================= VICTORY MODAL =================
  function openVictoryModal() {
    engine.setPaused(true);
    const stats = engine.getMasteryStats();
    const acc = stats.attempts > 0 ? Math.round((stats.correct / stats.attempts) * 100) : 100;
    victoryStats.innerHTML = `
      <div class="stat-tile">
        <span class="stat-num">${stats.mastered}/${stats.total}</span>
        <span class="stat-label">Concepts Mastered</span>
      </div>
      <div class="stat-tile">
        <span class="stat-num">${acc}%</span>
        <span class="stat-label">Answer Accuracy</span>
      </div>
      <div class="stat-tile">
        <span class="stat-num">${engine.state.seals.length}/3</span>
        <span class="stat-label">Seals Restored</span>
      </div>
    `;
    victoryModal.hidden = false;
  }

  btnVictoryContinue.addEventListener("click", () => {
    victoryModal.hidden = true;
    engine.setPaused(false);
  });

  btnVictoryNewNotes.addEventListener("click", () => {
    engine.saveProgress();
    victoryModal.hidden = true;
    gameScreen.hidden = true;
    setupScreen.hidden = false;
    clearOverwriteArm();
    selectedSaveSlot = engine.activeSlot || 1;
    renderAllSaveSlotViews();
    syncRealmUi();
    syncResumeButtons();
  });

  // ================= IMAGE ZOOM LIGHTBOX =================
  function openImageLightbox(src, caption, occlusion, revealed) {
    if (!src) return;
    const renderLbOcclusion = () => {
      AW.AnkiImporter.renderOcclusionSvg(
        lightboxOcclusionSvg,
        occlusion || null,
        Boolean(revealed),
        lightboxImg.naturalWidth,
        lightboxImg.naturalHeight
      );
    };
    lightboxImg.onload = renderLbOcclusion;
    lightboxImg.src = src;
    lightboxCaption.textContent = caption || "Study Diagram";
    renderLbOcclusion();
    imageLightbox.hidden = false;
  }

  function closeImageLightbox() {
    imageLightbox.hidden = true;
    lightboxImg.removeAttribute("src");
    AW.AnkiImporter.renderOcclusionSvg(lightboxOcclusionSvg, null, false);
  }

  btnCloseLightbox.addEventListener("click", closeImageLightbox);
  imageLightbox.addEventListener("click", (e) => {
    if (e.target === imageLightbox) closeImageLightbox();
  });

  qImageEl.addEventListener("click", () => {
    if (!qImageEl.src) return;
    const curQ = activeEncounter && activeEncounter.currentQuestion;
    const isRevealed = Boolean(activeEncounter && (activeEncounter.revealed || activeEncounter.answered));
    const caption = isRevealed
      ? (curQ && curQ.imageCaption) || "Study Diagram"
      : "Study Diagram (click Reveal Answer to uncover label)";
    openImageLightbox(qImageEl.src, caption, curQ ? curQ.occlusion : null, isRevealed);
  });

  btnZoomQImage.addEventListener("click", () => qImageEl.click());

  // ================= KEYBOARD & TOUCH CONTROLS =================
  window.addEventListener("keydown", (e) => {
    if (!imageLightbox.hidden) {
      if (e.code === "Escape") closeImageLightbox();
      return;
    }
    if (gameScreen.hidden) return;

    // Prevent page scrolling on arrow keys / Space during gameplay
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      if (document.activeElement && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
        e.preventDefault();
      }
    }

    // Modal shortcuts
    if (!encounterModal.hidden) {
      if (e.code === "Escape") {
        closeEncounterModal();
        return;
      }
      const inInput = document.activeElement && ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName);
      if (!encQuestionView.hidden && activeEncounter && !activeEncounter.answered) {
        if (activeEncounter.isFlashcard) {
          if (!activeEncounter.revealed && ((!inInput && (e.code === "Enter" || e.code === "Space")) || (inInput && (e.metaKey || e.ctrlKey) && e.code === "Enter"))) {
            e.preventDefault();
            btnRevealAnswer.click();
          } else if (activeEncounter.revealed && !inInput) {
            const ratingKey = e.key === "0" ? 10 : Number(e.key);
            if (ratingKey >= 1 && ratingKey <= 10) {
              const rBtn = fcRatingScale.querySelector(`[data-rating="${ratingKey}"]`);
              if (rBtn) rBtn.click();
            }
          }
        } else {
          const num = Number(e.key);
          if (num >= 1 && num <= 4) {
            const btn = qOptions.querySelector(`[data-index="${num - 1}"]`);
            if (btn) btn.click();
          }
        }
      } else if (!inInput && (e.code === "Enter" || e.code === "Space")) {
        if (!encNarrativeView.hidden) btnEncContinue.click();
        else if (!btnNextQuestion.hidden) btnNextQuestion.click();
      }
      return;
    }

    if (!slotsModal.hidden) {
      const inSlotInput = document.activeElement && ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName);
      if (e.code === "Escape" && !inSlotInput) {
        closeSlotsModal();
      }
      return;
    }

    if (!shopModal.hidden) {
      if (e.code === "Escape" || e.code === "KeyB") {
        closeShopModal();
      }
      return;
    }

    if (!codexModal.hidden) {
      const inCodexInput = document.activeElement && ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName);
      if (e.code === "Escape" || (!inCodexInput && (e.code === "KeyC" || e.code === "KeyM"))) {
        closeCodexModal();
      }
      return;
    }

    if (!realmUnlockModal.hidden) {
      if (e.code === "Escape") {
        closeRealmUnlockModal(false);
      } else if (e.code === "Enter") {
        closeRealmUnlockModal(true);
      }
      return;
    }

    if (!victoryModal.hidden) {
      if (e.code === "Escape") {
        victoryModal.hidden = true;
        engine.setPaused(false);
      }
      return;
    }

    engine.sound.init();
    engine.keys[e.code] = true;

    if (e.code === "KeyE" || e.code === "Space" || e.code === "Enter") {
      engine.interact();
    } else if (e.code === "KeyL") {
      engine.toggleLantern();
    } else if (e.code === "KeyC") {
      openCodexModal("quests");
    } else if (e.code === "KeyM") {
      openCodexModal("map");
    } else if (e.code === "KeyB") {
      openShopModal();
    }
  });

  window.addEventListener("keyup", (e) => {
    engine.keys[e.code] = false;
  });

  // Prevent stuck movement keys if window loses focus or user switches browser tabs
  function clearMovementInputs() {
    engine.keys = {};
    engine.touchDir = { x: 0, y: 0 };
  }
  window.addEventListener("blur", clearMovementInputs);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearMovementInputs();
  });

  // Tapping or clicking anywhere on the map walks there smoothly (or interacts with tapped NPCs/chests/doors!)
  canvas.addEventListener("pointerdown", (e) => {
    if (engine.paused || gameScreen.hidden) return;
    if (e.button !== undefined && e.button !== 0) return;
    engine.sound.init();
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    engine.handleCanvasTap(cx, cy);
  });

  // Register lightweight PWA service worker so users can install Anatomy World on Phone & Laptop
  if (typeof navigator !== "undefined" && "serviceWorker" in navigator && window.location && /^https?:/.test(window.location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }

  // Touch D-Pad
  const dirVectors = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  document.querySelectorAll(".dpad-btn").forEach((btn) => {
    const dir = dirVectors[btn.dataset.dir];
    const start = (e) => {
      e.preventDefault();
      engine.sound.init();
      engine.touchDir = { ...dir };
    };
    const end = (e) => {
      e.preventDefault();
      engine.touchDir = { x: 0, y: 0 };
    };
    btn.addEventListener("pointerdown", start);
    btn.addEventListener("pointerup", end);
    btn.addEventListener("pointercancel", end);
    btn.addEventListener("pointerleave", end);
  });

  document.getElementById("touch-interact").addEventListener("click", () => {
    engine.sound.init();
    engine.interact();
  });

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
})();

(function () {
  const AW = window.AnatomyWorld;

  // DOM Elements — Setup Screen
  const setupScreen = document.getElementById("setup-screen");
  const gameScreen = document.getElementById("game-screen");
  const tabBtnNotes = document.getElementById("tab-btn-notes");
  const tabBtnManual = document.getElementById("tab-btn-manual");
  const paneNotes = document.getElementById("pane-notes");
  const paneManual = document.getElementById("pane-manual");
  const manualCountBadge = document.getElementById("manual-count-badge");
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

  const dropZone = document.getElementById("drop-zone");
  const fileInput = document.getElementById("file-input");
  const fileStatus = document.getElementById("file-status");
  const attachedImagesSection = document.getElementById("attached-images-section");
  const attachedImagesCount = document.getElementById("attached-images-count");
  const attachedImagesGrid = document.getElementById("attached-images-grid");
  const btnAddMoreImages = document.getElementById("btn-add-more-images");
  const imageOnlyInput = document.getElementById("image-only-input");
  const notesTextarea = document.getElementById("notes-textarea");
  const btnLoadSample = document.getElementById("btn-load-sample");
  const aiProvider = document.getElementById("ai-provider");
  const apiKeyWrap = document.getElementById("api-key-wrap");
  const apiKeyInput = document.getElementById("api-key-input");
  const apiKeyHelpLink = document.getElementById("api-key-help-link");
  const rememberApiKey = document.getElementById("remember-api-key");
  const agentStatusPill = document.getElementById("agent-status-pill");
  const btnAnalyze = document.getElementById("btn-analyze");
  const btnPlayBuiltin = document.getElementById("btn-play-builtin");
  const btnContinueSave = document.getElementById("btn-continue-save");
  const analysisBox = document.getElementById("analysis-box");
  const analysisLog = document.getElementById("analysis-log");
  const deckPreview = document.getElementById("deck-preview");
  const deckPreviewTitle = document.getElementById("deck-preview-title");
  const deckPreviewCount = document.getElementById("deck-preview-count");
  const deckPreviewList = document.getElementById("deck-preview-list");
  const btnEnterWorld = document.getElementById("btn-enter-world");
  const setupError = document.getElementById("setup-error");

  // DOM Elements — HUD
  const canvas = document.getElementById("game-canvas");
  const hudHearts = document.getElementById("hud-hearts");
  const hudSeals = document.getElementById("hud-seals");
  const btnLantern = document.getElementById("btn-lantern");
  const lanternLabel = document.getElementById("lantern-label");
  const hudHintsCount = document.getElementById("hud-hints-count");
  const hudZoneName = document.getElementById("hud-zone-name");
  const hudMasteryFill = document.getElementById("hud-mastery-fill");
  const hudMasteryText = document.getElementById("hud-mastery-text");
  const hudObjective = document.getElementById("hud-objective");
  const btnOpenCodex = document.getElementById("btn-open-codex");
  const btnOpenMap = document.getElementById("btn-open-map");
  const btnMute = document.getElementById("btn-mute");
  const btnNewNotes = document.getElementById("btn-new-notes");

  // DOM Elements — Encounter Modal
  const encounterModal = document.getElementById("encounter-modal");
  const encPortrait = document.getElementById("enc-portrait");
  const encNpcName = document.getElementById("enc-npc-name");
  const encNpcTitle = document.getElementById("enc-npc-title");
  const encProgressPill = document.getElementById("enc-progress-pill");
  const btnCloseEncounter = document.getElementById("btn-close-encounter");
  const encNarrativeView = document.getElementById("enc-narrative-view");
  const encNarrativeText = document.getElementById("enc-narrative-text");
  const btnEncContinue = document.getElementById("btn-enc-continue");
  const encQuestionView = document.getElementById("enc-question-view");
  const qSystemPill = document.getElementById("q-system-pill");
  const qTypePill = document.getElementById("q-type-pill");
  const qSourcePill = document.getElementById("q-source-pill");
  const qImagePill = document.getElementById("q-image-pill");
  const qDiffPill = document.getElementById("q-diff-pill");
  const qNpcIntro = document.getElementById("q-npc-intro");
  const qImageWrap = document.getElementById("q-image-wrap");
  const qImageEl = document.getElementById("q-image-el");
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

  // DOM Elements — Lightbox
  const imageLightbox = document.getElementById("image-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const btnCloseLightbox = document.getElementById("btn-close-lightbox");

  // State
  const CUSTOM_Q_STORAGE_KEY = "anatomy_world_custom_questions_v1";
  let uploadedFileName = null;
  let attachedImages = [];
  let manualQuestions = loadManualQuestionsFromStorage();
  let manualQuestionType = "flashcard";
  let pendingManualImage = null;
  let preparedDeck = null;
  let activeEncounter = null;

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
      localStorage.setItem(CUSTOM_Q_STORAGE_KEY, JSON.stringify(manualQuestions));
    } catch (_) {}
  }

  const engine = new AW.GameEngine(canvas, {
    onStateChange: renderHud,
    onNpcInteract: openNpcEncounter,
    onSignRead: openSignModal
  });

  if (engine.hasSavedGame()) {
    btnContinueSave.hidden = false;
  }

  // ================= MANUAL QUESTION BUILDER =================
  function switchSetupMode(mode) {
    tabBtnNotes.classList.toggle("active", mode === "notes");
    tabBtnManual.classList.toggle("active", mode === "manual");
    paneNotes.hidden = mode !== "notes";
    paneManual.hidden = mode !== "manual";
  }

  tabBtnNotes.addEventListener("click", () => switchSetupMode("notes"));
  tabBtnManual.addEventListener("click", () => switchSetupMode("manual"));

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

  function renderManualQuestionsList() {
    manualCountBadge.textContent = String(manualQuestions.length);
    manualListWrap.hidden = manualQuestions.length === 0;
    btnPlayManualOnly.hidden = manualQuestions.length === 0;
    manualQList.innerHTML = "";

    manualQuestions.forEach((q, idx) => {
      const li = document.createElement("li");
      li.className = "deck-preview-row";
      const typeTag = q.questionType === "flashcard" ? "🃏 Flashcard (1–10)" : "☑️ Multiple Choice";
      const imgTag = q.imageUrl ? " • 🖼" : "";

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

  btnClearManual.addEventListener("click", () => {
    manualQuestions = [];
    saveManualQuestionsToStorage();
    renderManualQuestionsList();
  });

  btnPlayManualOnly.addEventListener("click", () => {
    if (manualQuestions.length === 0) return;
    const deck = AW.NoteAnalyzer.buildManualDeck(manualQuestions);
    launchGameWithDeck(deck);
  });

  // ================= SETUP SCREEN LOGIC =================
  const KEY_STORAGE_PREFIX = "anatomy_world_key_";

  function syncProviderUi() {
    const prov = aiProvider.value;
    const needsKey = prov === "gemini" || prov === "openai";
    apiKeyWrap.hidden = !needsKey;
    if (prov === "gemini") {
      apiKeyInput.placeholder = "Paste your free Gemini API key (AIza...)";
      apiKeyHelpLink.href = "https://aistudio.google.com/apikey";
      apiKeyHelpLink.textContent = "Get free Gemini key ↗";
      apiKeyHelpLink.hidden = false;
    } else if (prov === "openai") {
      apiKeyInput.placeholder = "Paste your OpenAI API key (sk-...)";
      apiKeyHelpLink.href = "https://platform.openai.com/api-keys";
      apiKeyHelpLink.textContent = "OpenAI API keys ↗";
      apiKeyHelpLink.hidden = false;
    }
    if (needsKey) {
      try {
        apiKeyInput.value = localStorage.getItem(KEY_STORAGE_PREFIX + prov) || "";
      } catch (_) {}
    }
  }

  aiProvider.addEventListener("change", syncProviderUi);
  syncProviderUi();

  function persistKeyPreference() {
    const prov = aiProvider.value;
    if (prov !== "gemini" && prov !== "openai") return;
    try {
      if (rememberApiKey.checked && apiKeyInput.value.trim()) {
        localStorage.setItem(KEY_STORAGE_PREFIX + prov, apiKeyInput.value.trim());
      } else {
        localStorage.removeItem(KEY_STORAGE_PREFIX + prov);
      }
    } catch (_) {}
  }

  apiKeyInput.addEventListener("change", persistKeyPreference);
  rememberApiKey.addEventListener("change", persistKeyPreference);

  btnLoadSample.addEventListener("click", () => {
    notesTextarea.value = AW.SAMPLE_STUDY_NOTES;
    uploadedFileName = "Sample Human Anatomy Notes.md";
    fileStatus.textContent = "Loaded sample study notes (18 anatomy concepts)";
    fileStatus.hidden = false;
    setupError.hidden = true;
  });

  dropZone.addEventListener("click", () => fileInput.click());
  dropZone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.classList.add("dragover");
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.classList.remove("dragover");
  });

  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.classList.remove("dragover");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFilesSelection(Array.from(e.dataTransfer.files));
    }
  });

  fileInput.addEventListener("change", () => {
    if (fileInput.files && fileInput.files.length > 0) {
      handleFilesSelection(Array.from(fileInput.files));
      fileInput.value = "";
    }
  });

  btnAddMoreImages.addEventListener("click", () => imageOnlyInput.click());
  imageOnlyInput.addEventListener("change", () => {
    if (imageOnlyInput.files && imageOnlyInput.files.length > 0) {
      handleFilesSelection(Array.from(imageOnlyInput.files));
      imageOnlyInput.value = "";
    }
  });

  // Allow pasting images/screenshots (Cmd+V / Ctrl+V) directly on the setup screen
  window.addEventListener("paste", async (e) => {
    if (setupScreen.hidden || !e.clipboardData) return;
    const items = Array.from(e.clipboardData.items || []);
    const imgFiles = [];
    for (const item of items) {
      if (item.type && item.type.startsWith("image/")) {
        const f = item.getAsFile();
        if (f) imgFiles.push(f);
      }
    }
    if (imgFiles.length > 0) {
      e.preventDefault();
      await handleFilesSelection(imgFiles);
    }
  });

  function renderAttachedImagesGallery() {
    attachedImagesCount.textContent = String(attachedImages.length);
    attachedImagesSection.hidden = attachedImages.length === 0;
    attachedImagesGrid.innerHTML = "";

    attachedImages.forEach((img, idx) => {
      const card = document.createElement("div");
      card.className = "attached-img-card";

      const thumb = document.createElement("img");
      thumb.className = "attached-img-thumb";
      thumb.src = img.dataUrl;
      thumb.alt = img.caption || "Study diagram";
      thumb.title = "Click to zoom";
      thumb.addEventListener("click", () => openImageLightbox(img.dataUrl, img.caption));

      const captionInput = document.createElement("input");
      captionInput.type = "text";
      captionInput.className = "attached-img-caption";
      captionInput.value = img.caption || "";
      captionInput.placeholder = "Diagram label...";
      captionInput.title = "Edit diagram topic / label";
      captionInput.addEventListener("input", () => {
        img.caption = captionInput.value.trim() || img.name;
        img.system = AW.NoteAnalyzer.classifySystem(`${img.caption} ${img.context || ""}`);
      });

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "attached-img-remove";
      removeBtn.textContent = "✕";
      removeBtn.title = "Remove diagram";
      removeBtn.addEventListener("click", () => {
        attachedImages.splice(idx, 1);
        renderAttachedImagesGallery();
      });

      card.appendChild(thumb);
      card.appendChild(captionInput);
      card.appendChild(removeBtn);
      attachedImagesGrid.appendChild(card);
    });
  }

  async function handleFilesSelection(files) {
    setupError.hidden = true;
    const addedTexts = [];
    let addedImgCount = 0;
    const names = [];

    fileStatus.textContent = `Reading ${files[0].name}...`;
    fileStatus.hidden = false;

    for (const file of files) {
      try {
        const res = await AW.NoteAnalyzer.extractContentFromFile(file, (progressMsg) => {
          fileStatus.textContent = `${file.name}: ${progressMsg}`;
          fileStatus.hidden = false;
        });
        names.push(file.name);
        if (res.text && res.text.trim()) {
          addedTexts.push(res.text.trim());
        }
        if (res.images && res.images.length > 0) {
          for (const img of res.images) {
            if (!attachedImages.some((existing) => existing.dataUrl.slice(0, 120) === img.dataUrl.slice(0, 120))) {
              attachedImages.push(img);
              addedImgCount++;
            }
          }
        }
      } catch (err) {
        showSetupError(`${file.name}: ${err.message}`);
      }
    }

    if (addedTexts.length > 0) {
      const existing = notesTextarea.value.trim();
      notesTextarea.value = existing ? `${existing}\n\n${addedTexts.join("\n\n")}` : addedTexts.join("\n\n");
    }

    if (names.length > 0) {
      uploadedFileName = names.length === 1 ? names[0] : `${names[0]} (+${names.length - 1} more)`;
      const parts = [];
      if (notesTextarea.value.trim()) parts.push(`${notesTextarea.value.length.toLocaleString()} chars`);
      if (attachedImages.length > 0) parts.push(`${attachedImages.length} diagram(s)`);
      fileStatus.textContent = `Loaded ${uploadedFileName}${parts.length ? " • " + parts.join(", ") : ""}`;
      fileStatus.hidden = false;
    }

    if (addedImgCount > 0 || attachedImages.length > 0) {
      renderAttachedImagesGallery();
    }
  }

  function showSetupError(msg) {
    setupError.textContent = msg;
    setupError.hidden = false;
  }

  function appendLog(msg) {
    const line = document.createElement("div");
    line.textContent = `› ${msg}`;
    analysisLog.appendChild(line);
    analysisLog.scrollTop = analysisLog.scrollHeight;
  }

  function renderDeckPreview() {
    if (!preparedDeck) return;
    deckPreviewTitle.textContent = preparedDeck.deckName;
    const withImgs = preparedDeck.questions.filter((q) => Boolean(q.imageUrl)).length;
    const imgBadge = withImgs ? ` • ${withImgs} with Diagrams` : "";
    deckPreviewCount.textContent = `${preparedDeck.questions.length} Questions${imgBadge}`;
    deckPreviewList.innerHTML = "";

    preparedDeck.questions.forEach((q, idx) => {
      const li = document.createElement("li");
      li.className = "deck-preview-row";
      const sysName = (AW.SYSTEM_META[q.system] || AW.SYSTEM_META.general).name;
      const icon = q.questionType === "flashcard" ? "🃏 " : q.imageUrl ? "🖼 " : "☑️ ";

      const textWrap = document.createElement("div");
      textWrap.className = "deck-preview-text";
      textWrap.innerHTML = `<div class="deck-preview-topic">${icon}<strong>${escapeHtml(q.topic)}</strong> <span class="muted">• ${escapeHtml(sysName)}</span></div><div class="deck-preview-prompt">${escapeHtml(q.prompt)}</div>`;

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "deck-remove-btn";
      delBtn.title = "Remove this question";
      delBtn.setAttribute("aria-label", `Remove question about ${q.topic}`);
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", () => {
        preparedDeck.questions.splice(idx, 1);
        renderDeckPreview();
      });

      li.appendChild(textWrap);
      li.appendChild(delBtn);
      deckPreviewList.appendChild(li);
    });

    btnEnterWorld.disabled = preparedDeck.questions.length === 0;
  }

  btnAnalyze.addEventListener("click", async () => {
    setupError.hidden = true;
    analysisBox.hidden = false;
    deckPreview.hidden = true;
    analysisLog.innerHTML = "";
    btnAnalyze.disabled = true;
    agentStatusPill.textContent = "Analyzing...";
    agentStatusPill.className = "pill pill-gold";

    try {
      persistKeyPreference();
      const hasNotesOrImgs = notesTextarea.value.trim().length > 0 || attachedImages.length > 0;
      let deck;

      if (!hasNotesOrImgs && manualQuestions.length > 0) {
        appendLog(`Prepared ${manualQuestions.length} manually typed question(s) (Flashcard & Multiple Choice).`);
        deck = AW.NoteAnalyzer.buildManualDeck(manualQuestions);
      } else {
        deck = await AW.NoteAnalyzer.analyzeStudyNotes({
          text: notesTextarea.value,
          images: attachedImages,
          provider: aiProvider.value,
          apiKey: apiKeyInput.value,
          sourceName: uploadedFileName || "Pasted Study Notes",
          onLog: appendLog
        });
        // Merge any manually typed questions right at the front of the deck so both can be mixed!
        if (manualQuestions.length > 0) {
          deck.questions = [...manualQuestions.map((q) => ({ ...q })), ...deck.questions];
          appendLog(`Merged ${manualQuestions.length} custom manual question(s) into your study deck.`);
        }
      }

      preparedDeck = deck;
      renderDeckPreview();

      deckPreview.hidden = false;
      agentStatusPill.textContent =
        deck.modeUsed === "gemini"
          ? "Gemini AI Ready"
          : deck.modeUsed === "chrome-nano"
          ? "Gemini Nano Ready"
          : deck.modeUsed === "openai"
          ? "OpenAI Ready"
          : "Deck Ready";
      agentStatusPill.className = "pill pill-emerald";
    } catch (err) {
      showSetupError(err.message);
      agentStatusPill.textContent = "Needs Attention";
      agentStatusPill.className = "pill pill-crimson";
    } finally {
      btnAnalyze.disabled = false;
    }
  });

  btnEnterWorld.addEventListener("click", () => {
    if (!preparedDeck) return;
    launchGameWithDeck(preparedDeck);
  });

  btnPlayBuiltin.addEventListener("click", () => {
    const deck = AW.NoteAnalyzer.buildBuiltinDeck();
    launchGameWithDeck(deck);
  });

  btnContinueSave.addEventListener("click", () => {
    engine.sound.init();
    if (engine.loadSavedGame()) {
      setupScreen.hidden = true;
      gameScreen.hidden = false;
    }
  });

  function launchGameWithDeck(deck) {
    engine.sound.init();
    setupScreen.hidden = true;
    gameScreen.hidden = false;
    engine.startNewGame(deck);
  }

  // ================= HUD RENDERING =================
  function renderHud(state, objectiveText) {
    // Hearts
    let heartsHtml = "";
    for (let i = 0; i < state.maxHearts; i++) {
      heartsHtml += `<span class="${i < state.hearts ? "heart-full" : "heart-empty"}">❤️</span>`;
    }
    hudHearts.innerHTML = heartsHtml;

    // Seals
    hudSeals.querySelectorAll(".seal-slot").forEach((el) => {
      const unlocked = state.seals.includes(el.dataset.seal);
      el.classList.toggle("unlocked", unlocked);
    });

    // Lantern
    btnLantern.disabled = !state.hasLantern;
    btnLantern.classList.toggle("active", state.hasLantern && state.lanternActive);
    lanternLabel.textContent = !state.hasLantern ? "Locked" : state.lanternActive ? "Lit" : "Dim";

    // Hints
    hudHintsCount.textContent = String(state.hints);

    // Zone
    const zoneDef = AW.WorldData.ZONES[state.zone];
    hudZoneName.textContent = zoneDef ? zoneDef.name : state.zone;

    // Mastery
    const stats = engine.getMasteryStats();
    const pct = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;
    hudMasteryFill.style.width = `${pct}%`;
    hudMasteryText.textContent = `${stats.mastered}/${stats.total} Mastered`;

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

  btnOpenCodex.addEventListener("click", () => openCodexModal("quests"));
  btnOpenMap.addEventListener("click", () => openCodexModal("map"));

  btnNewNotes.addEventListener("click", () => {
    engine.setPaused(true);
    gameScreen.hidden = true;
    setupScreen.hidden = false;
    if (engine.hasSavedGame()) btnContinueSave.hidden = false;
  });

  // ================= PORTRAIT GENERATOR =================
  function buildNpcPortraitSvg(npc) {
    const c = npc.colors || { cloak: "#4a3b6b", trim: "#e6b85c", skin: "#e6c8ab", hood: "#352852" };
    if (npc.role === "relic") {
      return `<svg viewBox="0 0 64 64" width="48" height="48">
        <polygon points="32,6 50,54 14,54" fill="${c.cloak}" stroke="${c.trim}" stroke-width="2.5"/>
        <line x1="32" y1="18" x2="32" y2="44" stroke="${c.trim}" stroke-width="3" stroke-linecap="round"/>
        <line x1="22" y1="30" x2="42" y2="30" stroke="${c.trim}" stroke-width="3" stroke-linecap="round"/>
      </svg>`;
    }
    const eyeColor = npc.role === "guardian" ? c.trim : "#141822";
    return `<svg viewBox="0 0 64 64" width="48" height="48">
      <path d="M12 60 L18 34 L46 34 L52 60 Z" fill="${c.cloak}"/>
      <rect x="28" y="34" width="8" height="26" fill="${c.trim}"/>
      <circle cx="32" cy="24" r="13" fill="${c.skin}"/>
      <path d="M17 24 C17 10, 47 10, 47 24 C43 18, 21 18, 17 24 Z" fill="${c.hood}"/>
      <circle cx="27" cy="25" r="2.2" fill="${eyeColor}"/>
      <circle cx="37" cy="25" r="2.2" fill="${eyeColor}"/>
    </svg>`;
  }

  // ================= ENCOUNTER / DIALOGUE LOGIC =================
  function openSignModal(text) {
    engine.setPaused(true);
    activeEncounter = { type: "sign" };
    encPortrait.innerHTML = `<span style="font-size:26px">🪧</span>`;
    encNpcName.textContent = "Carved Signpost";
    encNpcTitle.textContent = AW.WorldData.ZONES[engine.state.zone].name;
    encProgressPill.hidden = true;
    encNarrativeView.hidden = false;
    encQuestionView.hidden = true;
    encNarrativeText.textContent = text;
    btnEncContinue.textContent = "Close";
    encounterModal.hidden = false;
  }

  function openNpcEncounter(npc) {
    engine.setPaused(true);
    const state = engine.state;
    const completed = state.completedNpcs.includes(npc.id);

    encPortrait.innerHTML = buildNpcPortraitSvg(npc);
    encNpcName.textContent = npc.name;
    encNpcTitle.textContent = npc.title;
    encProgressPill.hidden = true;
    encounterModal.hidden = false;

    // Special Case 1: Elder Veyra Victory Celebration
    if (npc.id === "npc_elder_veyra" && state.seals.length >= 3 && !state.victoryTriggered) {
      activeEncounter = { type: "victory_elder", npc };
      encNarrativeView.hidden = false;
      encQuestionView.hidden = true;
      encNarrativeText.textContent = npc.victorySpeech;
      btnEncContinue.textContent = "Restore the Codex ✦";
      return;
    }

    // Special Case 2: Wandering Archivist Mael (Spaced-Repetition Review)
    if (npc.role === "archivist") {
      if (state.reviewQueue.length > 0) {
        const qIds = state.reviewQueue.slice(0, 3);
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
        activeEncounter = { type: "talk_only", npc };
        encNarrativeView.hidden = false;
        encQuestionView.hidden = true;
        encNarrativeText.textContent = npc.afterDone;
        btnEncContinue.textContent = "Close";
      }
      return;
    }

    // Special Case 3: Already Completed NPC
    if (completed) {
      if (npc.role === "healer") {
        engine.completeNpcEncounter(npc);
      }
      activeEncounter = { type: "talk_only", npc };
      encNarrativeView.hidden = false;
      encQuestionView.hidden = true;
      encNarrativeText.textContent = npc.afterDone;
      btnEncContinue.textContent = "Close";
      return;
    }

    // Normal Quest / Shrine Trial Encounter
    const qIds = state.npcAssignments[npc.id] || [];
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
    btnEncContinue.textContent = npc.role === "guardian" ? "Begin Shrine Trial" : "Accept Riddle";
  }

  btnEncContinue.addEventListener("click", () => {
    if (!activeEncounter) return;
    if (activeEncounter.type === "sign" || activeEncounter.type === "talk_only" || activeEncounter.type === "reward") {
      closeEncounterModal();
      return;
    }
    if (activeEncounter.type === "victory_elder") {
      engine.completeNpcEncounter(activeEncounter.npc);
      closeEncounterModal();
      openVictoryModal();
      return;
    }
    if (activeEncounter.type === "questions") {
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

    const isFlashcard = q.questionType === "flashcard";
    enc.answered = false;
    enc.hintUsed = false;
    enc.revealed = false;
    enc.isFlashcard = isFlashcard;

    encNarrativeView.hidden = true;
    encQuestionView.hidden = false;

    encProgressPill.hidden = false;
    encProgressPill.textContent = `${enc.isReview ? "Review" : enc.npc.role === "guardian" ? "Trial" : "Riddle"} ${enc.currentIndex + 1} / ${enc.questionIds.length}`;

    const sysMeta = AW.SYSTEM_META[q.system] || AW.SYSTEM_META.general;
    qSystemPill.textContent = sysMeta.name;
    qTypePill.textContent = isFlashcard ? "🃏 Flashcard (1–10)" : "☑️ Multiple Choice";
    qTypePill.className = isFlashcard ? "pill pill-gold" : "pill pill-muted";
    qSourcePill.hidden = !q.fromUserNotes;
    qImagePill.hidden = !q.imageUrl;
    qDiffPill.textContent = (q.difficulty || "novice").replace(/^\w/, (c) => c.toUpperCase());

    qNpcIntro.textContent = `"${q.npcIntro}"`;
    if (q.imageUrl) {
      qImageEl.src = q.imageUrl;
      qImageEl.alt = q.imageCaption ? `Study diagram related to ${sysMeta.name}` : "Anatomy diagram from your study notes";
      qImageWrap.hidden = false;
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
    engine.sound.playInteract();
  });

  function submitFlashcardRating(rating, q) {
    if (!activeEncounter || activeEncounter.answered) return;
    activeEncounter.answered = true;
    const isMastered = rating >= 7;

    engine.recordAnswer(q.id, isMastered, rating);
    if (isMastered) activeEncounter.correctCount += 1;

    fcRatingScale.querySelectorAll(".fc-rate-btn").forEach((btn) => {
      const val = Number(btn.dataset.rating);
      btn.disabled = true;
      if (val === rating) btn.classList.add("selected");
    });

    btnUseHint.disabled = true;

    qFeedbackBox.hidden = false;
    qFeedbackBox.className = `feedback-box ${isMastered ? "correct" : "wrong"}`;
    qFeedbackTitle.textContent = isMastered
      ? `✦ Rated ${rating}/10 — Mastered & recorded in your Codex!`
      : `↺ Rated ${rating}/10 — Added to Archivist Mael's review ledger.`;
    qFeedbackExplanation.textContent = isMastered
      ? "Strong recall! This flashcard counts toward completing your current quest or trial."
      : "No worries—visit Archivist Mael in Crossroads Haven anytime to practice this flashcard again.";

    btnNextQuestion.hidden = false;
    btnNextQuestion.textContent =
      activeEncounter.currentIndex + 1 < activeEncounter.questionIds.length
        ? "Next Question →"
        : "Finish Encounter →";
  }

  function submitAnswer(selectedIdx, q) {
    if (!activeEncounter || activeEncounter.answered) return;
    activeEncounter.answered = true;
    const isCorrect = selectedIdx === q.correctIndex;

    engine.recordAnswer(q.id, isCorrect);
    if (isCorrect) activeEncounter.correctCount += 1;

    const buttons = qOptions.querySelectorAll(".q-option-btn");
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correctIndex) btn.classList.add("correct");
      else if (idx === selectedIdx && !isCorrect) btn.classList.add("wrong");
    });

    btnUseHint.disabled = true;

    qFeedbackBox.hidden = false;
    qFeedbackBox.className = `feedback-box ${isCorrect ? "correct" : "wrong"}`;
    qFeedbackTitle.textContent = isCorrect
      ? "✦ Correct! Concept recorded in your Codex."
      : "✕ Not quite — saved to Archivist Mael's review ledger.";
    qFeedbackExplanation.textContent = q.explanation;

    btnNextQuestion.hidden = false;
    btnNextQuestion.textContent =
      activeEncounter.currentIndex + 1 < activeEncounter.questionIds.length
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
    if (activeEncounter.currentIndex < activeEncounter.questionIds.length) {
      renderCurrentQuestion();
    } else {
      finishEncounterQuestions();
    }
  });

  function finishEncounterQuestions() {
    const enc = activeEncounter;
    const total = enc.questionIds.length;
    const passed = enc.isReview
      ? true
      : enc.npc.role === "guardian"
      ? enc.correctCount >= Math.max(2, total - 1)
      : enc.correctCount >= Math.ceil(total / 2);

    encQuestionView.hidden = true;
    encNarrativeView.hidden = false;
    encProgressPill.hidden = true;

    if (enc.isReview) {
      activeEncounter = { type: "reward" };
      encNarrativeText.textContent =
        enc.correctCount === total
          ? `Marvelous! You mastered all ${total} review concept(s). Your Vitality Hearts feel steadier.`
          : `You answered ${enc.correctCount} of ${total} correctly. Any remaining tricky concepts stay safe in my ledger for next time!`;
      if (enc.correctCount > 0) {
        engine.state.hearts = Math.min(engine.state.maxHearts, engine.state.hearts + 1);
        engine.saveProgress();
        engine.emitStateUpdate();
      }
      btnEncContinue.textContent = "Return to Village";
      return;
    }

    if (passed) {
      engine.completeNpcEncounter(enc.npc);
      activeEncounter = { type: "reward" };
      encNarrativeText.textContent = `${enc.npc.rewardText} (${enc.correctCount}/${total} correct)`;
      btnEncContinue.textContent = "Continue Journey";
    } else {
      activeEncounter = { type: "reward" };
      encNarrativeText.textContent = `You answered ${enc.correctCount} of ${total} correctly. Study the explanations in your Codex or speak with Archivist Mael in Crossroads Haven, then challenge me again whenever you are ready!`;
      btnEncContinue.textContent = "I'll Return Prepared";
    }
  }

  function closeEncounterModal() {
    encounterModal.hidden = true;
    activeEncounter = null;
    engine.setPaused(false);
  }

  btnCloseEncounter.addEventListener("click", closeEncounterModal);

  // ================= CODEX & MAP MODAL =================
  function openCodexModal(defaultTab = "quests") {
    if (!engine.state) return;
    engine.setPaused(true);
    codexDeckSubtitle.textContent = `Active Deck: ${engine.state.deckMeta.deckName} (${engine.state.deckMeta.totalDeckQuestions} concepts)`;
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

  function renderMasteryTab() {
    const state = engine.state;
    const ids = state.deckMeta.deckIds || Object.keys(state.questionMap);
    const rows = ids.map((id) => {
      const q = state.questionMap[id];
      if (!q) return "";
      const m = state.mastery[id];
      const sysName = (AW.SYSTEM_META[q.system] || AW.SYSTEM_META.general).name;
      const ratingNote = m && Number.isFinite(m.lastRating) ? ` (${m.lastRating}/10)` : "";
      let statusPill = `<span class="pill pill-muted">Unseen</span>`;
      if (m && m.mastered) statusPill = `<span class="pill pill-emerald">Mastered${ratingNote}</span>`;
      else if (m && m.needsReview) statusPill = `<span class="pill pill-crimson">Needs Review${ratingNote}</span>`;

      const typeBadge = q.questionType === "flashcard" ? "🃏 " : "";
      const thumbHtml = q.imageUrl
        ? `<img class="codex-thumb" src="${escapeHtml(q.imageUrl)}" alt="${escapeHtml(q.imageCaption || q.topic)}" data-zoom-src="${escapeHtml(q.imageUrl)}" data-zoom-caption="${escapeHtml(q.imageCaption || q.topic)}" />`
        : "";

      return `<div class="codex-item">
        <div class="codex-item-head">
          <strong>${typeBadge}${q.imageUrl ? "🖼 " : ""}${escapeHtml(q.topic)} <span class="muted">• ${escapeHtml(sysName)}</span></strong>
          ${statusPill}
        </div>
        <div class="codex-item-body">
          ${thumbHtml}
          <p>${escapeHtml(q.sourceSnippet || q.explanation)}</p>
        </div>
      </div>`;
    });
    tabMastery.innerHTML = `<div class="codex-list">${rows.join("")}</div>`;
    tabMastery.querySelectorAll(".codex-thumb").forEach((imgEl) => {
      imgEl.addEventListener("click", () => {
        openImageLightbox(imgEl.dataset.zoomSrc, imgEl.dataset.zoomCaption);
      });
    });
  }

  function renderMapTab() {
    const state = engine.state;
    const nodes = [
      { id: "osseon", cls: "map-pos-osseon", seal: "seal_structure", sealLabel: "🦴 Seal of Structure" },
      { id: "synapse", cls: "map-pos-synapse", seal: "seal_signal", sealLabel: "⚡ Seal of Signal" },
      { id: "crossroads", cls: "map-pos-crossroads", seal: null, sealLabel: "🏮 Starting Sanctuary" },
      { id: "cardia", cls: "map-pos-cardia", seal: "seal_flow", sealLabel: "❤️ Seal of Flow" }
    ];

    const html = nodes
      .map((n) => {
        const z = AW.WorldData.ZONES[n.id];
        const isCurrent = state.zone === n.id;
        const hasSeal = n.seal && state.seals.includes(n.seal);
        const pill = isCurrent
          ? `<span class="pill pill-gold">You Are Here</span>`
          : hasSeal
          ? `<span class="pill pill-emerald">Seal Claimed</span>`
          : `<span class="pill pill-muted">${n.sealLabel}</span>`;
        return `<div class="map-node ${n.cls} ${isCurrent ? "current" : ""}">
          <h4>${escapeHtml(z.name)}</h4>
          <p>${escapeHtml(z.subtitle)}</p>
          ${pill}
        </div>`;
      })
      .join("");

    tabMap.innerHTML = `
      <p class="muted" style="margin-top:0">Walk along the North, East, or West paths out of Crossroads Haven to travel between villages.</p>
      <div class="world-map-grid">${html}</div>
    `;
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
    victoryModal.hidden = true;
    gameScreen.hidden = true;
    setupScreen.hidden = false;
  });

  // ================= IMAGE ZOOM LIGHTBOX =================
  function openImageLightbox(src, caption) {
    if (!src) return;
    lightboxImg.src = src;
    lightboxCaption.textContent = caption || "Study Diagram";
    imageLightbox.hidden = false;
  }

  function closeImageLightbox() {
    imageLightbox.hidden = true;
    lightboxImg.removeAttribute("src");
  }

  btnCloseLightbox.addEventListener("click", closeImageLightbox);
  imageLightbox.addEventListener("click", (e) => {
    if (e.target === imageLightbox) closeImageLightbox();
  });

  qImageEl.addEventListener("click", () => {
    if (!qImageEl.src) return;
    const caption = activeEncounter && activeEncounter.answered ? (engine.state.questionMap[activeEncounter.questionIds[activeEncounter.currentIndex]] || {}).imageCaption : "Study Diagram (answer to reveal label)";
    openImageLightbox(qImageEl.src, caption);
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
          if (!activeEncounter.revealed && !inInput && (e.code === "Enter" || e.code === "Space")) {
            btnRevealAnswer.click();
          } else if (activeEncounter.revealed) {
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

    if (!codexModal.hidden) {
      if (e.code === "Escape" || e.code === "KeyC" || e.code === "KeyM") {
        closeCodexModal();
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
    }
  });

  window.addEventListener("keyup", (e) => {
    engine.keys[e.code] = false;
  });

  // Clicking on the canvas near an NPC triggers interact
  canvas.addEventListener("click", () => {
    if (!engine.paused && !gameScreen.hidden) {
      engine.sound.init();
      engine.interact();
    }
  });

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
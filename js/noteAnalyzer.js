(function () {
  window.AnatomyWorld = window.AnatomyWorld || {};

  const MYSTERIOUS_INTROS = {
    skeletal: [
      "The pale stones of the Ridge remember every frame that walked this earth. Tell me, traveler...",
      "A hairline crack runs through this bone-white arch. Only true structural knowledge can mend it...",
      "Carved into the limestone is a riddle left by the ancient masons..."
    ],
    circulatory: [
      "Listen to the crimson canals beneath our docks—their rhythm falters. Answer wisely...",
      "Before I lift the harbor sluice gate, prove you understand the tide within...",
      "The lantern boats drift only when the current is known. Tell me..."
    ],
    nervous: [
      "A faint cyan spark flickers along the tangled roots. Can you decipher its signal?",
      "The mist whispers a question from your own codex, traveler...",
      "Deep within Synapse Hollow, only clear thought pierces the veil..."
    ],
    respiratory: [
      "A cold wind sighs through the harbor towers. Answer before the lantern dims...",
      "Every breath carries a hidden exchange. Recall what your parchment records..."
    ],
    muscular: [
      "Tension holds these ancient timber beams in place. Tell me how motion is born...",
      "Strength without leverage fails in the mist. Answer this riddle of movement..."
    ],
    general: [
      "A torn page from your study codex drifted onto the obelisk. Speak its truth...",
      "The Archivist's lantern reveals an inscription drawn from your notes...",
      "Before the mist parts, prove you remember what you inscribed..."
    ]
  };

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h).toString(36);
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function classifySystem(text) {
    const lower = text.toLowerCase();
    const meta = window.AnatomyWorld.SYSTEM_META;
    let bestSystem = "general";
    let bestScore = 0;

    for (const key of Object.keys(meta)) {
      if (key === "general") continue;
      let score = 0;
      for (const kw of meta[key].keywords) {
        const regex = new RegExp("\\b" + kw.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
        if (regex.test(lower)) {
          score += kw.includes(" ") ? 3 : 2;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestSystem = key;
      }
    }
    return bestSystem;
  }

  function pickIntro(system, idx) {
    const list = MYSTERIOUS_INTROS[system] || MYSTERIOUS_INTROS.general;
    return list[idx % list.length];
  }

  function cleanText(s) {
    return (s || "")
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/__(.*?)__/g, "$1")
      .replace(/`(.*?)`/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
  }

  function truncate(s, maxLen) {
    if (!s) return "";
    if (s.length <= maxLen) return s;
    return s.slice(0, maxLen - 1).trimEnd() + "…";
  }

  // Lightweight client-side text extraction for .txt, .md, .csv, and basic uncompressed .pdf files
  async function extractTextFromFile(file) {
    const name = (file.name || "").toLowerCase();
    if (name.endsWith(".pdf")) {
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const decoder = new TextDecoder("latin1");
      const raw = decoder.decode(bytes);
      const chunks = [];
      // Extract literal strings inside PDF text blocks (works for uncompressed text PDFs)
      const btBlocks = raw.match(/BT[\s\S]*?ET/g) || [];
      for (const block of btBlocks) {
        const matches = block.match(/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g) || [];
        for (const m of matches) {
          const inner = m
            .slice(1, -1)
            .replace(/\\n/g, "\n")
            .replace(/\\r/g, " ")
            .replace(/\\t/g, " ")
            .replace(/\\\(/g, "(")
            .replace(/\\\)/g, ")")
            .replace(/\\\\/g, "\\");
          if (/[a-zA-Z]{2,}/.test(inner)) {
            chunks.push(inner);
          }
        }
      }
      const extracted = chunks.join(" ").replace(/\s+/g, " ").trim();
      if (extracted.length < 40) {
        throw new Error(
          "This PDF appears compressed or image-scanned. For best results, export/paste its text into the notes box or upload a .txt / .md file."
        );
      }
      return extracted;
    }
    return await file.text();
  }

  // Extract structured term-definition facts from freeform notes
  function extractFactsFromNotes(rawText) {
    const lines = rawText
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    let currentHeading = "General Anatomy";
    const facts = [];
    const seenTerms = new Set();

    const VERB_PATTERN =
      /^(?:The\s+)?([A-Za-z][a-zA-Z0-9\s()/-]{2,48}?)\s+(is|are|consists of|contains|connects|attaches|pumps|carries|controls|regulates|coordinates|produces|secretes|protects|separates|divides|forms|enables|allows|supplies|innervates|prevents|reduces|increases|transports|filters|absorbs|supports|stabilizes|maintains|receives|delivers|triggers|stores|releases|transmits|wraps|lines|surrounds|covers|serves as|acts as|helps)\s+(.{12,})$/i;

    for (const rawLine of lines) {
      if (/^#{1,6}\s+/.test(rawLine)) {
        currentHeading = cleanText(rawLine.replace(/^#{1,6}\s+/, ""));
        continue;
      }

      const line = rawLine.replace(/^[-*•\d.)]+\s+/, "").trim();
      if (line.length < 18) continue;

      // Pattern 1: "Term: Definition" or "Term - Definition" or "Term — Definition"
      const colonMatch = line.match(/^([^:–—.!?]{2,60}?)\s*(?::|—|–|\s-\s)\s+(.{12,})$/);
      if (colonMatch) {
        const term = cleanText(colonMatch[1]).replace(/^(the|a|an)\s+/i, "").trim();
        const definition = cleanText(colonMatch[2]);
        const words = term.split(/\s+/);
        if (words.length <= 7 && term.length >= 3 && !seenTerms.has(term.toLowerCase())) {
          seenTerms.add(term.toLowerCase());
          facts.push({
            term,
            definition,
            heading: currentHeading,
            system: classifySystem(`${currentHeading} ${term} ${definition}`),
            sourceLine: cleanText(line)
          });
        }
        continue;
      }

      // Otherwise split multi-sentence paragraphs into individual sentences so each fact is captured
      const sentences = line
        .split(/(?<=[.!?])\s+/)
        .map((s) => s.trim())
        .filter((s) => s.length >= 18);

      for (const sent of sentences) {
        let term = null;
        let definition = null;
        const verbMatch = sent.match(VERB_PATTERN);
        if (verbMatch) {
          term = cleanText(verbMatch[1]);
          definition = cleanText(verbMatch[2] + " " + verbMatch[3]);
        } else {
          const boldMatch = sent.match(/\*\*([^*]{2,45})\*\*/);
          if (boldMatch) {
            term = cleanText(boldMatch[1]);
            definition = cleanText(sent);
          }
        }

        if (term && definition) {
          term = term.replace(/^(the|a|an)\s+/i, "").trim();
          const words = term.split(/\s+/);
          if (words.length > 7 || term.length < 3) continue;
          const normKey = term.toLowerCase();
          if (seenTerms.has(normKey)) continue;
          seenTerms.add(normKey);

          facts.push({
            term,
            definition,
            heading: currentHeading,
            system: classifySystem(`${currentHeading} ${term} ${definition}`),
            sourceLine: cleanText(sent)
          });
        }
      }
    }

    return facts;
  }

  function buildHintForTerm(term, system) {
    const sysName = (window.AnatomyWorld.SYSTEM_META[system] || window.AnatomyWorld.SYSTEM_META.general).name;
    const firstChar = term.charAt(0).toUpperCase();
    const wordCount = term.trim().split(/\s+/).length;
    return `Linked to the ${sysName}. Starts with "${firstChar}" (${wordCount === 1 ? "1 word" : wordCount + " words"}).`;
  }

  function buildHintForDefinition(definition, system) {
    const sysName = (window.AnatomyWorld.SYSTEM_META[system] || window.AnatomyWorld.SYSTEM_META.general).name;
    const keywords = definition
      .replace(/[^a-zA-Z\s]/g, "")
      .split(/\s+/)
      .filter((w) => w.length >= 6);
    const clueWord = keywords[0] ? `Look for a phrase involving "${keywords[0].toLowerCase()}".` : "Recall its core physiological role.";
    return `Think within the ${sysName}. ${clueWord}`;
  }

  function analyzeNotesLocally(rawText, onLog) {
    const log = onLog || function () {};
    log("Scanning manuscript structure and anatomical keywords...");
    const facts = extractFactsFromNotes(rawText);
    log(`Extracted ${facts.length} distinct anatomical concepts from your study notes.`);

    if (facts.length === 0) {
      throw new Error(
        "Could not extract structured concepts from those notes. Try using lines like 'Term: explanation' or clear factual sentences (e.g., 'The femur is the longest bone in the body.')."
      );
    }

    const termsPool = window.AnatomyWorld.ANATOMY_TERMS_POOL;
    const allNoteTerms = facts.map((f) => f.term);
    const allNoteDefs = facts.map((f) => f.definition);

    const questions = facts.slice(0, 30).map((fact, idx) => {
      // Alternate between asking for the Term given the Definition (65%) and asking for the Role/Definition given the Term (35%)
      const askForTerm = idx % 3 !== 2 || allNoteDefs.length < 4;
      const difficulty = idx < 5 ? "novice" : idx < 12 ? "adept" : "master";

      if (askForTerm) {
        // Distractors: prefer other terms from the SAME system in user notes, then other user note terms, then built-in pool
        const sameSysUser = facts
          .filter((f) => f.term.toLowerCase() !== fact.term.toLowerCase() && f.system === fact.system)
          .map((f) => f.term);
        const otherUser = allNoteTerms.filter((t) => t.toLowerCase() !== fact.term.toLowerCase());
        const poolSys = (termsPool[fact.system] || []).filter(
          (t) => t.toLowerCase() !== fact.term.toLowerCase()
        );
        const poolGeneral = termsPool.general.filter(
          (t) => t.toLowerCase() !== fact.term.toLowerCase()
        );

        const distractors = [];
        const addCandidates = (arr) => {
          for (const item of shuffleArray(arr)) {
            if (distractors.length >= 3) break;
            if (
              item.toLowerCase() !== fact.term.toLowerCase() &&
              !distractors.some((d) => d.toLowerCase() === item.toLowerCase())
            ) {
              distractors.push(item);
            }
          }
        };

        addCandidates(sameSysUser);
        addCandidates(otherUser);
        addCandidates(poolSys);
        addCandidates(poolGeneral);

        const options = shuffleArray([fact.term, ...distractors.slice(0, 3)]);
        const correctIndex = options.indexOf(fact.term);

        // Make sure the prompt doesn't accidentally contain the exact answer word
        const safeRegex = new RegExp("\\b" + fact.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "gi");
        let cleanDef = fact.definition.replace(safeRegex, "this structure");
        cleanDef = cleanDef.replace(/^(is|are)\s+/i, "");
        cleanDef = cleanDef.charAt(0).toLowerCase() + cleanDef.slice(1);
        cleanDef = cleanDef.replace(/\.$/, "");

        return {
          id: "note-" + hashString(fact.term + idx),
          topic: fact.term,
          system: fact.system,
          difficulty,
          npcIntro: pickIntro(fact.system, idx),
          prompt: `According to your study codex, which anatomical structure or concept is described as: ${truncate(cleanDef, 170)}?`,
          options,
          correctIndex,
          hint: buildHintForTerm(fact.term, fact.system),
          explanation: `From your notes (${fact.heading}): ${fact.sourceLine}`,
          sourceSnippet: truncate(fact.sourceLine, 160),
          fromUserNotes: true
        };
      } else {
        // Ask for definition/function of the Term
        const correctDef = truncate(
          fact.definition.charAt(0).toUpperCase() + fact.definition.slice(1),
          135
        );
        const distractors = [];
        const otherDefs = shuffleArray(
          facts
            .filter((f) => f.term.toLowerCase() !== fact.term.toLowerCase())
            .map((f) => {
              const safeR = new RegExp("\\b" + f.term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "gi");
              const d = f.definition.replace(safeR, "it");
              return truncate(d.charAt(0).toUpperCase() + d.slice(1), 135);
            })
        );
        for (const d of otherDefs) {
          if (distractors.length >= 3) break;
          if (d !== correctDef && !distractors.includes(d)) {
            distractors.push(d);
          }
        }

        const options = shuffleArray([correctDef, ...distractors.slice(0, 3)]);
        const correctIndex = options.indexOf(correctDef);

        return {
          id: "note-" + hashString(fact.term + "-def-" + idx),
          topic: fact.term,
          system: fact.system,
          difficulty,
          npcIntro: pickIntro(fact.system, idx),
          prompt: `Which statement accurately describes "${fact.term}" based on your study notes?`,
          options,
          correctIndex,
          hint: buildHintForDefinition(fact.definition, fact.system),
          explanation: `From your notes (${fact.heading}): ${fact.sourceLine}`,
          sourceSnippet: truncate(fact.sourceLine, 160),
          fromUserNotes: true
        };
      }
    });

    const systemCounts = {};
    for (const q of questions) {
      systemCounts[q.system] = (systemCounts[q.system] || 0) + 1;
    }
    const summary = Object.entries(systemCounts)
      .map(([sys, count]) => `${(window.AnatomyWorld.SYSTEM_META[sys] || { name: sys }).name}: ${count}`)
      .join(", ");
    log(`Mapped ${questions.length} in-world quests & riddles (${summary}).`);

    return questions;
  }

  function buildLLMPrompt(notesText) {
    return `You are the AI Archivist Agent for "Anatomy World: The Veiled Corpus", a mysterious Zelda-inspired top-down adventure game where villagers, healers, and shrine guardians ask the player human anatomy questions derived from their own study notes.

Analyze the student's study notes below and return ONLY valid JSON (no markdown fences, no commentary) matching this exact schema:
{
  "questions": [
    {
      "topic": "Short concept name (2-5 words)",
      "system": "skeletal" | "circulatory" | "nervous" | "respiratory" | "muscular" | "general",
      "difficulty": "novice" | "adept" | "master",
      "npcIntro": "One atmospheric, mysterious RPG sentence framing the question in-world (max 140 chars)",
      "prompt": "Clear, unambiguous human anatomy question testing understanding of the notes",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "hint": "Helpful hint that does not give away the answer directly",
      "explanation": "Concise explanation grounded in the student's notes",
      "sourceSnippet": "Brief quote or paraphrase of the note line used"
    }
  ]
}

Rules:
- Generate between 10 and 20 high-quality questions covering the breadth of the provided notes.
- Randomize which index (0-3) is correct across questions.
- Make all 4 options plausible, similar in length, and clearly distinct.
- Do not include the answer verbatim inside the prompt.
- Categorize each question into the closest system: skeletal, circulatory, nervous, respiratory, muscular, or general.

STUDENT STUDY NOTES:
"""
${notesText.slice(0, 18000)}
"""`;
  }

  function normalizeLLMQuestions(parsed) {
    const rawList = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.questions) ? parsed.questions : [];
    const validSystems = new Set(["skeletal", "circulatory", "nervous", "respiratory", "muscular", "general"]);
    const validDiff = new Set(["novice", "adept", "master"]);

    const cleaned = [];
    for (let i = 0; i < rawList.length; i++) {
      const q = rawList[i];
      if (!q || !q.prompt || !Array.isArray(q.options) || q.options.length < 4) continue;
      const options = q.options.slice(0, 4).map((o) => cleanText(String(o)));
      let correctIndex = Number(q.correctIndex);
      if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
        correctIndex = 0;
      }
      const system = validSystems.has(q.system) ? q.system : classifySystem(q.prompt + " " + (q.topic || ""));
      const difficulty = validDiff.has(q.difficulty) ? q.difficulty : i < 5 ? "novice" : i < 11 ? "adept" : "master";

      // Shuffle options to guarantee varied answer positions
      const correctText = options[correctIndex];
      const shuffled = shuffleArray(options);
      const newCorrectIdx = shuffled.indexOf(correctText);

      cleaned.push({
        id: "ai-" + hashString(q.prompt + i),
        topic: cleanText(q.topic || `Concept ${i + 1}`),
        system,
        difficulty,
        npcIntro: cleanText(q.npcIntro || pickIntro(system, i)),
        prompt: cleanText(q.prompt),
        options: shuffled,
        correctIndex: newCorrectIdx,
        hint: cleanText(q.hint || buildHintForTerm(correctText, system)),
        explanation: cleanText(q.explanation || `The correct answer is ${correctText}.`),
        sourceSnippet: cleanText(q.sourceSnippet || "Generated from uploaded study notes"),
        fromUserNotes: true
      });
    }
    return cleaned;
  }

  async function analyzeNotesWithGemini(notesText, apiKey, onLog) {
    const log = onLog || function () {};
    log("Contacting Gemini AI Agent to analyze your anatomy notes...");
    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
      encodeURIComponent(apiKey.trim());

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildLLMPrompt(notesText) }] }],
        generationConfig: {
          temperature: 0.4,
          responseMimeType: "application/json"
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 160) || response.statusText}`);
    }

    const data = await response.json();
    const text =
      data &&
      data.candidates &&
      data.candidates[0] &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts[0] &&
      data.candidates[0].content.parts[0].text;

    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }

    const jsonText = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(jsonText);
    const questions = normalizeLLMQuestions(parsed);
    if (questions.length === 0) {
      throw new Error("AI response did not contain valid questions.");
    }
    log(`Gemini AI Agent crafted ${questions.length} in-world anatomy encounters from your notes.`);
    return questions;
  }

  async function analyzeNotesWithOpenAI(notesText, apiKey, onLog) {
    const log = onLog || function () {};
    log("Contacting OpenAI Agent to analyze your anatomy notes...");
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + apiKey.trim()
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You generate strictly valid JSON anatomy RPG questions from study notes." },
          { role: "user", content: buildLLMPrompt(notesText) }
        ]
      })
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => "");
      throw new Error(`OpenAI API error (${response.status}): ${errText.slice(0, 160) || response.statusText}`);
    }

    const data = await response.json();
    const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!text) throw new Error("OpenAI returned an empty response.");
    const parsed = JSON.parse(text);
    const questions = normalizeLLMQuestions(parsed);
    if (questions.length === 0) throw new Error("AI response did not contain valid questions.");
    log(`OpenAI Agent crafted ${questions.length} in-world anatomy encounters from your notes.`);
    return questions;
  }

  async function analyzeStudyNotes({ text, provider, apiKey, sourceName, onLog }) {
    const log = onLog || function () {};
    const trimmed = (text || "").trim();
    if (!trimmed) {
      throw new Error("Please paste or upload study notes first, or choose the Built-in Anatomy Pack.");
    }

    let questions = null;
    let modeUsed = "local";

    if (provider === "gemini" && apiKey && apiKey.trim()) {
      try {
        questions = await analyzeNotesWithGemini(trimmed, apiKey, log);
        modeUsed = "gemini";
      } catch (err) {
        log(`Live Gemini call failed (${err.message}). Falling back to Smart Local Analyzer...`);
        questions = analyzeNotesLocally(trimmed, log);
        modeUsed = "local-fallback";
      }
    } else if (provider === "openai" && apiKey && apiKey.trim()) {
      try {
        questions = await analyzeNotesWithOpenAI(trimmed, apiKey, log);
        modeUsed = "openai";
      } catch (err) {
        log(`Live OpenAI call failed (${err.message}). Falling back to Smart Local Analyzer...`);
        questions = analyzeNotesLocally(trimmed, log);
        modeUsed = "local-fallback";
      }
    } else {
      questions = analyzeNotesLocally(trimmed, log);
      modeUsed = "local";
    }

    return {
      deckName: sourceName || "Uploaded Study Notes",
      modeUsed,
      createdAt: new Date().toISOString(),
      questions
    };
  }

  function buildBuiltinDeck() {
    return {
      deckName: "Built-in Anatomy Codex",
      modeUsed: "builtin",
      createdAt: new Date().toISOString(),
      questions: window.AnatomyWorld.FALLBACK_QUESTIONS.map((q) => ({ ...q }))
    };
  }

  // Assigns questions across all NPCs & Shrine Guardians, always prioritizing uploaded user notes first
  function assignDeckToEncounters(deck, npcsByZone) {
    const userQs = deck.questions.filter((q) => q.fromUserNotes);
    const fallbackQs = window.AnatomyWorld.FALLBACK_QUESTIONS.slice();
    const usedIds = new Set();

    function takeQuestion(preferredSystems) {
      // 1. Unused user question matching preferred system
      let found = userQs.find((q) => !usedIds.has(q.id) && preferredSystems.includes(q.system));
      // 2. Any unused user question (prioritize student's notes!)
      if (!found) {
        found = userQs.find((q) => !usedIds.has(q.id));
      }
      // 3. If user deck has fewer questions than total world slots, cycle user questions before falling back if deck >= 6
      if (!found && userQs.length >= 6) {
        const matchingCycle = userQs.filter((q) => preferredSystems.includes(q.system));
        const pool = matchingCycle.length > 0 ? matchingCycle : userQs;
        found = pool[usedIds.size % pool.length];
        if (found) return found.id;
      }
      // 4. Built-in matching system
      if (!found) {
        found = fallbackQs.find((q) => !usedIds.has(q.id) && preferredSystems.includes(q.system));
      }
      // 5. Any unused built-in
      if (!found) {
        found = fallbackQs.find((q) => !usedIds.has(q.id));
      }
      // 6. Final safety fallback
      if (!found) {
        found = deck.questions[usedIds.size % deck.questions.length] || fallbackQs[0];
        return found.id;
      }
      usedIds.add(found.id);
      return found.id;
    }

    const assignments = {};
    const allNpcs = Object.values(npcsByZone).flat();

    // Ensure every question referenced exists in a unified lookup map
    const questionMap = {};
    for (const q of deck.questions) questionMap[q.id] = q;
    for (const q of fallbackQs) {
      if (!questionMap[q.id]) questionMap[q.id] = q;
    }

    for (const npc of allNpcs) {
      if (!npc.questionCount || npc.role === "archivist") continue;
      const qIds = [];
      for (let i = 0; i < npc.questionCount; i++) {
        qIds.push(takeQuestion(npc.preferredSystems || ["general"]));
      }
      assignments[npc.id] = qIds;
    }

    return { assignments, questionMap };
  }

  window.AnatomyWorld.NoteAnalyzer = {
    extractTextFromFile,
    analyzeStudyNotes,
    analyzeNotesLocally,
    buildBuiltinDeck,
    assignDeckToEncounters,
    classifySystem
  };
})();

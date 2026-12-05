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
    const lower = (text || "").toLowerCase();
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
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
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

  function filenameToCaption(filename) {
    const base = String(filename || "Anatomy Diagram")
      .replace(/^.*[\\/]/, "")
      .replace(/\.[^.]+$/, "")
      .replace(/[_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!base) return "Anatomy Diagram";
    return base.replace(/\b\w/g, (c) => c.toUpperCase());
  }

  function bytesToBase64(bytes) {
    let binary = "";
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function mimeFromFilename(name) {
    const lower = (name || "").toLowerCase();
    if (lower.endsWith(".png")) return "image/png";
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
    if (lower.endsWith(".webp")) return "image/webp";
    if (lower.endsWith(".gif")) return "image/gif";
    if (lower.endsWith(".svg")) return "image/svg+xml";
    return "image/png";
  }

  // Compress/resize large images via offscreen Canvas so they render fast and fit safely in saves
  function compressImageDataUrl(dataUrl, maxDim = 760) {
    return new Promise((resolve) => {
      if (typeof document === "undefined" || typeof Image === "undefined") {
        resolve(dataUrl);
        return;
      }
      if (!dataUrl || dataUrl.startsWith("data:image/svg")) {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (!w || !h) {
            resolve(dataUrl);
            return;
          }
          if (w > maxDim || h > maxDim) {
            const ratio = Math.min(maxDim / w, maxDim / h);
            w = Math.max(1, Math.round(w * ratio));
            h = Math.max(1, Math.round(h * ratio));
          }
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const out = c.toDataURL("image/jpeg", 0.84);
          resolve(out.length < dataUrl.length ? out : dataUrl);
        } catch (_) {
          resolve(dataUrl);
        }
      };
      img.onerror = () => resolve(dataUrl);
      img.src = dataUrl;
    });
  }

  function readBlobAsDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read image file."));
      reader.readAsDataURL(blob);
    });
  }

  async function createStudyImageFromFile(file, contextHint) {
    const rawUrl = await readBlobAsDataUrl(file);
    const dataUrl = await compressImageDataUrl(rawUrl);
    const caption = filenameToCaption(file.name);
    return {
      id: "img-" + hashString((file.name || "") + dataUrl.slice(0, 64) + Math.random()),
      name: file.name || "pasted-diagram.png",
      caption,
      context: contextHint || caption,
      system: classifySystem(`${caption} ${contextHint || ""}`),
      dataUrl
    };
  }

  // Minimal pure-JS ZIP reader using browser DecompressionStream('deflate-raw') for .docx files
  async function inflateRawBytes(compressed) {
    if (typeof DecompressionStream !== "undefined") {
      const ds = new DecompressionStream("deflate-raw");
      const stream = new Blob([compressed]).stream().pipeThrough(ds);
      const buf = await new Response(stream).arrayBuffer();
      return new Uint8Array(buf);
    }
    throw new Error("Browser does not support DecompressionStream for .docx extraction.");
  }

  async function unzipEntries(arrayBuffer) {
    const view = new DataView(arrayBuffer);
    const bytes = new Uint8Array(arrayBuffer);
    // Find End of Central Directory signature 0x06054b50
    let eocdOffset = -1;
    const minOff = Math.max(0, bytes.length - 65558);
    for (let i = bytes.length - 22; i >= minOff; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }
    if (eocdOffset === -1) throw new Error("Invalid ZIP/DOCX archive.");

    const cdCount = view.getUint16(eocdOffset + 10, true);
    const cdOffset = view.getUint32(eocdOffset + 16, true);
    const decoder = new TextDecoder("utf-8");
    const entries = {};
    let ptr = cdOffset;

    for (let i = 0; i < cdCount; i++) {
      if (view.getUint32(ptr, true) !== 0x02014b50) break;
      const compression = view.getUint16(ptr + 10, true);
      const compSize = view.getUint32(ptr + 20, true);
      const nameLen = view.getUint16(ptr + 28, true);
      const extraLen = view.getUint16(ptr + 30, true);
      const commentLen = view.getUint16(ptr + 32, true);
      const localHeaderOffset = view.getUint32(ptr + 42, true);
      const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
      ptr += 46 + nameLen + extraLen + commentLen;

      if (name.endsWith("/")) continue;
      const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
      const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
      const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
      const slice = bytes.subarray(dataStart, dataStart + compSize);

      if (compression === 0) {
        entries[name] = slice;
      } else if (compression === 8) {
        entries[name] = await inflateRawBytes(slice);
      }
    }
    return entries;
  }

  async function extractFromDocx(arrayBuffer) {
    const entries = await unzipEntries(arrayBuffer);
    const decoder = new TextDecoder("utf-8");

    // 1. Map relationship IDs (rId -> target path like media/image1.png)
    const relMap = {};
    if (entries["word/_rels/document.xml.rels"]) {
      const relXml = decoder.decode(entries["word/_rels/document.xml.rels"]);
      const relRegex = /Id="([^"]+)"[^>]*Target="([^"]+)"/g;
      let m;
      while ((m = relRegex.exec(relXml)) !== null) {
        relMap[m[1]] = m[2];
      }
    }

    // 2. Load embedded media files as data URLs
    const mediaDataUrls = {};
    for (const [entryPath, data] of Object.entries(entries)) {
      if (/^word\/media\/.+\.(png|jpe?g|gif|webp|bmp)$/i.test(entryPath)) {
        const mime = mimeFromFilename(entryPath);
        const rawUrl = `data:${mime};base64,${bytesToBase64(data)}`;
        mediaDataUrls[entryPath.replace(/^word\//, "")] = await compressImageDataUrl(rawUrl);
      }
    }

    // 3. Parse paragraphs from word/document.xml preserving text and inline image placement
    const lines = [];
    const images = [];
    const seenMedia = new Set();

    if (entries["word/document.xml"]) {
      const docXml = decoder.decode(entries["word/document.xml"]);
      const paragraphs = docXml.match(/<w:p[\s>][\s\S]*?<\/w:p>/g) || [];
      let lastHeading = "Study Notes";
      let lastParagraph = "";

      for (const pXml of paragraphs) {
        const texts = [];
        const tRegex = /<w:t[^>]*>([\s\S]*?)<\/w:t>/g;
        let tm;
        while ((tm = tRegex.exec(pXml)) !== null) {
          texts.push(
            tm[1]
              .replace(/&amp;/g, "&")
              .replace(/&lt;/g, "<")
              .replace(/&gt;/g, ">")
              .replace(/&quot;/g, '"')
              .replace(/&apos;/g, "'")
          );
        }
        const paraText = texts.join("").replace(/\s+/g, " ").trim();
        if (paraText) {
          lines.push(paraText);
          if (paraText.length < 70 && !/[.!?]$/.test(paraText)) {
            lastHeading = paraText;
          }
          lastParagraph = paraText;
        }

        // Check for embedded drawings/blips referencing rId
        const embedRegex = /r:embed="([^"]+)"/g;
        let em;
        while ((em = embedRegex.exec(pXml)) !== null) {
          const target = relMap[em[1]];
          if (target && mediaDataUrls[target] && !seenMedia.has(target)) {
            seenMedia.add(target);
            const descrMatch = pXml.match(/descr="([^"]+)"/) || pXml.match(/name="([^"]+)"/);
            const rawCaption = descrMatch ? descrMatch[1] : "";
            const caption =
              rawCaption && !/^Picture\s*\d+$/i.test(rawCaption)
                ? cleanText(rawCaption)
                : lastHeading || filenameToCaption(target);
            const context = `${lastHeading} ${lastParagraph} ${caption}`.trim();
            images.push({
              id: "img-" + hashString(target + images.length),
              name: target.replace(/^.*\//, ""),
              caption,
              context,
              system: classifySystem(context),
              dataUrl: mediaDataUrls[target]
            });
          }
        }
      }
    }

    // Include any unreferenced media files too
    for (const [target, dataUrl] of Object.entries(mediaDataUrls)) {
      if (seenMedia.has(target)) continue;
      const caption = filenameToCaption(target);
      images.push({
        id: "img-" + hashString(target),
        name: target.replace(/^.*\//, ""),
        caption,
        context: caption,
        system: classifySystem(caption),
        dataUrl
      });
    }

    return { text: lines.join("\n"), images };
  }

  async function extractFromHtml(rawHtml) {
    const images = [];
    let text = "";

    if (typeof DOMParser !== "undefined") {
      const doc = new DOMParser().parseFromString(rawHtml, "text/html");
      const imgEls = Array.from(doc.querySelectorAll("img"));
      let idx = 0;
      for (const el of imgEls) {
        const src = el.getAttribute("src") || "";
        if (!src || (!src.startsWith("data:image/") && !/^https?:\/\//i.test(src))) continue;
        const alt = cleanText(el.getAttribute("alt") || el.getAttribute("title") || "");
        const prevText = cleanText(
          (el.parentElement && el.parentElement.textContent) ||
            (el.previousElementSibling && el.previousElementSibling.textContent) ||
            ""
        );
        const caption = alt || truncate(prevText, 50) || `Study Diagram ${idx + 1}`;
        const finalUrl = src.startsWith("data:image/") ? await compressImageDataUrl(src) : src;
        images.push({
          id: "img-" + hashString(caption + idx),
          name: `diagram-${idx + 1}.jpg`,
          caption,
          context: `${caption} ${prevText}`.trim(),
          system: classifySystem(`${caption} ${prevText}`),
          dataUrl: finalUrl
        });
        idx++;
      }
      // Remove script/style before extracting readable lines
      doc.querySelectorAll("script, style").forEach((n) => n.remove());
      text = (doc.body ? doc.body.innerText || doc.body.textContent : "") || "";
    } else {
      // Fallback regex parser (e.g., Node tests)
      const imgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/gi;
      let m;
      let idx = 0;
      while ((m = imgRegex.exec(rawHtml)) !== null) {
        const src = m[1];
        if (!src.startsWith("data:image/") && !/^https?:\/\//i.test(src)) continue;
        const altM = m[0].match(/alt=["']([^"']+)["']/i);
        const caption = cleanText((altM && altM[1]) || `Study Diagram ${idx + 1}`);
        images.push({
          id: "img-" + hashString(caption + idx),
          name: `diagram-${idx + 1}.jpg`,
          caption,
          context: caption,
          system: classifySystem(caption),
          dataUrl: src
        });
        idx++;
      }
      text = rawHtml.replace(/<[^>]+>/g, "\n").replace(/\n{2,}/g, "\n").trim();
    }

    return { text: text.trim(), images };
  }

  // Check whether a decoded string is actually readable human text (not compressed binary gibberish)
  function isReadableText(str) {
    if (!str) return false;
    const trimmed = str.trim();
    if (trimmed.length < 2) return false;
    let printable = 0;
    let letters = 0;
    for (let i = 0; i < trimmed.length; i++) {
      const code = trimmed.charCodeAt(i);
      if ((code >= 32 && code <= 126) || code === 9 || code === 10 || (code >= 0x2010 && code <= 0x2026)) {
        printable++;
        if ((code >= 65 && code <= 90) || (code >= 97 && code <= 122)) letters++;
      }
    }
    const printableRatio = printable / trimmed.length;
    const letterRatio = letters / trimmed.length;
    return printableRatio >= 0.92 && letterRatio >= 0.35;
  }

  // Lazy-load Mozilla PDF.js (UMD v3.11.174 — works on GitHub Pages HTTPS and local file://)
  let pdfJsPromise = null;
  function loadPdfJs() {
    if (typeof window !== "undefined" && window.pdfjsLib) {
      return Promise.resolve(window.pdfjsLib);
    }
    if (typeof document === "undefined") {
      return Promise.resolve(null);
    }
    if (pdfJsPromise) return pdfJsPromise;

    const sources = [
      {
        lib: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
        worker: "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js"
      },
      {
        lib: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js",
        worker: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"
      }
    ];

    pdfJsPromise = new Promise((resolve) => {
      let idx = 0;
      const tryNext = () => {
        if (idx >= sources.length) {
          resolve(null);
          return;
        }
        const src = sources[idx++];
        const script = document.createElement("script");
        script.src = src.lib;
        script.async = true;
        script.onload = () => {
          if (window.pdfjsLib) {
            if (window.location && window.location.protocol !== "file:") {
              window.pdfjsLib.GlobalWorkerOptions.workerSrc = src.worker;
            }
            resolve(window.pdfjsLib);
          } else {
            tryNext();
          }
        };
        script.onerror = tryNext;
        document.head.appendChild(script);
      };
      tryNext();
    });

    return pdfJsPromise;
  }

  // Group PDF.js textContent items back into clean visual lines using Y coordinates
  function reconstructPdfPageLines(textContent) {
    const items = (textContent && textContent.items) || [];
    const rows = [];

    for (const item of items) {
      const str = (item.str || "").replace(/\s+/g, " ");
      if (!str.trim()) continue;
      const y = item.transform ? Math.round(item.transform[5] / 3) * 3 : 0;
      const x = item.transform ? item.transform[4] : 0;
      const fontSize = item.transform ? Math.abs(item.transform[0]) || Math.abs(item.transform[3]) || 12 : 12;

      let row = rows.find((r) => Math.abs(r.y - y) <= 4);
      if (!row) {
        row = { y, maxFont: fontSize, parts: [] };
        rows.push(row);
      }
      row.maxFont = Math.max(row.maxFont, fontSize);
      row.parts.push({ x, str });
    }

    // Sort top-to-bottom (higher Y is higher on a PDF page)
    rows.sort((a, b) => b.y - a.y);

    const lines = [];
    const avgFont =
      rows.length > 0
        ? rows.reduce((acc, r) => acc + r.maxFont, 0) / rows.length
        : 12;

    for (const row of rows) {
      row.parts.sort((a, b) => a.x - b.x);
      const joined = row.parts.map((p) => p.str).join(" ").replace(/\s+/g, " ").trim();
      if (!joined) continue;
      // Ignore pure page numbers like "12" or "Slide 3"
      if (/^(?:page\s*)?\d{1,3}$/i.test(joined)) continue;
      const isHeading = row.maxFont >= avgFont * 1.22 && joined.length <= 80 && !/[.!?]$/.test(joined);
      lines.push(isHeading ? `## ${joined}` : joined);
    }

    return lines;
  }

  async function extractPdfWithPdfJs(arrayBuffer, onProgress) {
    const pdfjsLib = await loadPdfJs();
    if (!pdfjsLib) return null;

    const progress = onProgress || function () {};
    const disableWorker =
      typeof window !== "undefined" && window.location && window.location.protocol === "file:";
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(arrayBuffer.slice(0)),
      disableWorker
    });
    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    const maxTextPages = Math.min(numPages, 60);
    const maxImageCaptures = 12;

    const allLines = [];
    const images = [];
    const OPS = pdfjsLib.OPS || {};
    const imageOps = new Set(
      [OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintImageMaskXObject, OPS.paintJpegXObject].filter(
        (v) => v !== undefined
      )
    );

    for (let pageNum = 1; pageNum <= maxTextPages; pageNum++) {
      progress(`Reading PDF page ${pageNum} of ${maxTextPages}...`);
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageLines = reconstructPdfPageLines(textContent);

      const pageHeadingLine = pageLines.find((l) => l.startsWith("## ")) || pageLines[0] || `Slide ${pageNum}`;
      const pageTitle = cleanText(pageHeadingLine.replace(/^##\s+/, "")) || `Page ${pageNum}`;
      const pageText = pageLines.join("\n");
      if (pageText.trim()) {
        allLines.push(pageText);
      }

      // Check whether this page contains embedded diagrams/images (or is an image-only scanned page)
      let hasVisualDiagram = pageLines.length <= 2;
      if (!hasVisualDiagram && imageOps.size > 0 && typeof page.getOperatorList === "function") {
        try {
          const opList = await page.getOperatorList();
          const fnArr = (opList && opList.fnArray) || [];
          let imgOpCount = 0;
          for (let k = 0; k < fnArr.length; k++) {
            if (imageOps.has(fnArr[k])) imgOpCount++;
          }
          // Skip tiny decorative logos by checking if page has images (capture up to maxImageCaptures)
          if (imgOpCount > 0) hasVisualDiagram = true;
        } catch (_) {}
      }

      // Render diagram/slide pages onto an offscreen canvas so diagrams + arrows + callouts appear in-game!
      if (hasVisualDiagram && images.length < maxImageCaptures && typeof document !== "undefined") {
        try {
          const baseVp = page.getViewport({ scale: 1 });
          const targetWidth = 760;
          const scale = Math.min(1.8, Math.max(0.8, targetWidth / Math.max(1, baseVp.width)));
          const vp = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(vp.width);
          canvas.height = Math.round(vp.height);
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;
          const dataUrl = canvas.toDataURL("image/jpeg", 0.82);

          const caption = truncate(pageTitle, 55) || `PDF Slide ${pageNum}`;
          const context = `${pageTitle} ${cleanText(pageText).slice(0, 320)}`.trim();
          images.push({
            id: `img-pdf-p${pageNum}-` + hashString(caption + pageNum),
            name: `page-${pageNum}.jpg`,
            caption,
            context,
            heading: pageTitle,
            system: classifySystem(context),
            dataUrl
          });
        } catch (_) {}
      }
    }

    return {
      text: allLines.join("\n\n").trim(),
      images
    };
  }

  // Offline / Node fallback PDF parser: decompresses FlateDecode streams cleanly & filters out binary noise
  async function inflateZlibBytes(compressed) {
    if (typeof DecompressionStream === "undefined") return null;
    for (const fmt of ["deflate", "deflate-raw"]) {
      try {
        const ds = new DecompressionStream(fmt);
        const stream = new Blob([compressed]).stream().pipeThrough(ds);
        const buf = await new Response(stream).arrayBuffer();
        return new Uint8Array(buf);
      } catch (_) {}
    }
    return null;
  }

  function extractReadablePdfOperators(contentStr) {
    const out = [];
    const btBlocks = contentStr.match(/BT[\s\S]*?ET/g) || [];
    for (const block of btBlocks) {
      const matches = block.match(/\(([^()\\]*(?:\\.[^()\\]*)*)\)/g) || [];
      const lineParts = [];
      for (const m of matches) {
        const inner = m
          .slice(1, -1)
          .replace(/\\n/g, "\n")
          .replace(/\\r/g, " ")
          .replace(/\\t/g, " ")
          .replace(/\\\(/g, "(")
          .replace(/\\\)/g, ")")
          .replace(/\\\\/g, "\\");
        if (isReadableText(inner)) {
          lineParts.push(inner.trim());
        }
      }
      if (lineParts.length > 0) {
        const joined = lineParts.join(" ").replace(/\s+/g, " ").trim();
        if (isReadableText(joined) && joined.length >= 3) {
          out.push(joined);
        }
      }
    }
    return out;
  }

  async function extractPdfFallbackOffline(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const decoder = new TextDecoder("latin1");
    const raw = decoder.decode(bytes);
    const textChunks = [];

    // 1. Decompress FlateDecode content streams and extract only verified readable text
    const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
    let sm;
    while ((sm = streamRegex.exec(raw)) !== null && textChunks.length < 600) {
      const headerWindow = raw.slice(Math.max(0, sm.index - 220), sm.index);
      // Skip embedded image XObjects when looking for text
      if (/\/Subtype\s*\/Image\b/i.test(headerWindow)) continue;

      const streamStart = sm.index + sm[0].indexOf("\n") + 1;
      const streamBodyLen = sm[1].length;
      const streamSlice = bytes.subarray(streamStart, streamStart + streamBodyLen);

      let decodedStream = null;
      if (/\/FlateDecode\b/i.test(headerWindow)) {
        const inflated = await inflateZlibBytes(streamSlice);
        if (inflated) decodedStream = decoder.decode(inflated);
      } else if (!/\/DCTDecode|\/JPXDecode|\/CCITTFaxDecode/i.test(headerWindow)) {
        decodedStream = sm[1];
      }

      if (decodedStream && decodedStream.includes("BT")) {
        const ops = extractReadablePdfOperators(decodedStream);
        for (const line of ops) textChunks.push(line);
      }
    }

    // Also inspect top-level uncompressed BT...ET blocks outside streams
    if (textChunks.length === 0) {
      const stripped = raw.replace(/stream[\s\S]*?endstream/g, " ");
      for (const line of extractReadablePdfOperators(stripped)) {
        textChunks.push(line);
      }
    }

    const text = textChunks.join("\n").trim();

    // 2. Scan for embedded JPEG images inside PDF binary (DCTDecode streams)
    const images = [];
    let pos = 0;
    while (pos < bytes.length - 4 && images.length < 12) {
      if (bytes[pos] === 0xff && bytes[pos + 1] === 0xd8 && bytes[pos + 2] === 0xff) {
        let end = -1;
        for (let j = pos + 3; j < bytes.length - 1; j++) {
          if (bytes[j] === 0xff && bytes[j + 1] === 0xd9) {
            end = j + 2;
            break;
          }
        }
        if (end !== -1 && end - pos > 1200 && end - pos < 4 * 1024 * 1024) {
          const jpegBytes = bytes.subarray(pos, end);
          const rawUrl = `data:image/jpeg;base64,${bytesToBase64(jpegBytes)}`;
          const dataUrl = await compressImageDataUrl(rawUrl);
          images.push({
            id: "img-pdf-" + images.length + "-" + hashString(rawUrl.slice(0, 64)),
            name: `pdf-diagram-${images.length + 1}.jpg`,
            caption: `PDF Diagram ${images.length + 1}`,
            context: text.slice(0, 300),
            system: classifySystem(text.slice(0, 400)),
            dataUrl
          });
          pos = end;
          continue;
        }
      }
      pos++;
    }

    if (text.length < 25 && images.length === 0) {
      throw new Error(
        "Could not decode text from this PDF offline. Connect to the internet so PDF.js can decode compressed fonts, or paste the PDF's text & screenshots directly."
      );
    }

    return { text, images };
  }

  async function extractFromPdf(arrayBuffer, onProgress) {
    try {
      const pdfJsResult = await extractPdfWithPdfJs(arrayBuffer, onProgress);
      if (pdfJsResult && (pdfJsResult.text.length >= 20 || pdfJsResult.images.length > 0)) {
        return pdfJsResult;
      }
    } catch (_) {
      // Fall back to offline FlateDecode parser
    }
    return await extractPdfFallbackOffline(arrayBuffer);
  }

  // Parse markdown/inline image links (![alt](url)) from notes text
  function extractMarkdownImages(rawText, existingImages) {
    const found = [];
    const byFilename = {};
    for (const img of existingImages || []) {
      const base = (img.name || "").replace(/^.*[\\/]/, "").toLowerCase();
      if (base) byFilename[base] = img;
    }

    const lines = (rawText || "").replace(/\r\n/g, "\n").split("\n");
    let currentHeading = "General Anatomy";

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (/^#{1,6}\s+/.test(line)) {
        currentHeading = cleanText(line.replace(/^#{1,6}\s+/, ""));
        continue;
      }

      const mdRegex = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
      let m;
      while ((m = mdRegex.exec(line)) !== null) {
        const alt = cleanText(m[1]);
        const src = m[2].trim();
        const surrounding = `${currentHeading} ${cleanText(lines[i - 1] || "")} ${cleanText(lines[i + 1] || "")}`.trim();

        if (src.startsWith("data:image/") || /^https?:\/\//i.test(src)) {
          const caption = alt || currentHeading || "Anatomy Diagram";
          found.push({
            id: "img-md-" + hashString(src.slice(0, 80) + i),
            name: caption.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".png",
            caption,
            context: `${caption} ${surrounding}`.trim(),
            system: classifySystem(`${caption} ${surrounding}`),
            dataUrl: src,
            heading: currentHeading
          });
        } else {
          // Match local relative markdown image filename against uploaded images
          const refBase = src.replace(/^.*[\\/]/, "").toLowerCase();
          if (byFilename[refBase]) {
            if (alt) byFilename[refBase].caption = alt;
            byFilename[refBase].context = `${byFilename[refBase].context || ""} ${surrounding}`.trim();
            byFilename[refBase].heading = currentHeading;
            byFilename[refBase].system = classifySystem(`${byFilename[refBase].caption} ${byFilename[refBase].context}`);
          }
        }
      }
    }

    return found;
  }

  // Unified extraction entry point for any uploaded file (.txt, .md, .csv, .html, .docx, .pdf, or image)
  async function extractContentFromFile(file, onProgress) {
    const name = (file.name || "").toLowerCase();
    const type = (file.type || "").toLowerCase();

    if (type.startsWith("image/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(name)) {
      const img = await createStudyImageFromFile(file);
      return { text: "", images: [img], kind: "image" };
    }

    if (name.endsWith(".docx")) {
      const buf = await file.arrayBuffer();
      const res = await extractFromDocx(buf);
      return { text: res.text, images: res.images, kind: "docx" };
    }

    if (name.endsWith(".html") || name.endsWith(".htm")) {
      const raw = await file.text();
      const res = await extractFromHtml(raw);
      return { text: res.text, images: res.images, kind: "html" };
    }

    if (name.endsWith(".pdf")) {
      const buf = await file.arrayBuffer();
      const res = await extractFromPdf(buf, onProgress);
      return { text: res.text, images: res.images, kind: "pdf" };
    }

    const text = await file.text();
    const mdImages = extractMarkdownImages(text, []);
    return { text, images: mdImages, kind: "text" };
  }

  // Backward-compatible wrapper
  async function extractTextFromFile(file) {
    const res = await extractContentFromFile(file);
    return res.text;
  }

  // Extract structured term-definition facts from freeform notes
  function extractFactsFromNotes(rawText) {
    const lines = (rawText || "")
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    let currentHeading = "General Anatomy";
    const facts = [];
    const seenTerms = new Set();

    const VERB_PATTERN =
      /^(?:The\s+)?([A-Za-z][a-zA-Z0-9\s()/-]{2,48}?)\s+(is|are|consists of|contains|connects|attaches|pumps|carries|controls|regulates|coordinates|produces|secretes|protects|separates|divides|forms|enables|allows|supplies|innervates|prevents|reduces|increases|transports|filters|absorbs|supports|stabilizes|maintains|receives|delivers|triggers|stores|releases|transmits|wraps|lines|surrounds|covers|serves as|acts as|helps)\s+(.{12,})$/i;

    // Also track slide-style sections: "## Topic Heading" followed by descriptive bullet lines
    const headingBuffers = {};

    for (const rawLine of lines) {
      if (/^#{1,6}\s+/.test(rawLine)) {
        currentHeading = cleanText(rawLine.replace(/^#{1,6}\s+/, ""));
        if (currentHeading && !headingBuffers[currentHeading]) {
          headingBuffers[currentHeading] = [];
        }
        continue;
      }

      // Skip standalone markdown image lines from text parsing (handled by image extractor)
      if (/^!\[[^\]]*\]\([^)]+\)$/.test(rawLine)) continue;

      const line = rawLine.replace(/^[-*•▪◦●\d.)]+\s+/, "").trim();
      if (line.length < 18) continue;
      if (!isReadableText(line)) continue;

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

      let matchedInLine = false;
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
          matchedInLine = true;

          facts.push({
            term,
            definition,
            heading: currentHeading,
            system: classifySystem(`${currentHeading} ${term} ${definition}`),
            sourceLine: cleanText(sent)
          });
        }
      }

      // Capture bullet/body lines under lecture slide headings as fallback slide facts
      if (!matchedInLine && currentHeading && currentHeading !== "General Anatomy") {
        if (!headingBuffers[currentHeading]) headingBuffers[currentHeading] = [];
        if (headingBuffers[currentHeading].length < 3) {
          headingBuffers[currentHeading].push(cleanText(line));
        }
      }
    }

    // Turn lecture-slide heading + bullet blocks into structured facts (great for university slide PDFs!)
    const ignoredHeadings = /^(week\s*\d+|lecture\s*\d+|objectives|learning outcomes|overview|outline|summary|references|questions|agenda|introduction|contents?)$/i;
    for (const [heading, bullets] of Object.entries(headingBuffers)) {
      if (!bullets || bullets.length === 0) continue;
      const cleanHeading = heading.replace(/^(the|a|an)\s+/i, "").trim();
      const words = cleanHeading.split(/\s+/);
      if (words.length > 6 || cleanHeading.length < 3 || ignoredHeadings.test(cleanHeading)) continue;
      const normKey = cleanHeading.toLowerCase();
      if (seenTerms.has(normKey)) continue;
      const combined = bullets.join("; ");
      if (combined.length < 22) continue;
      seenTerms.add(normKey);
      facts.push({
        term: cleanHeading,
        definition: combined,
        heading: cleanHeading,
        system: classifySystem(`${cleanHeading} ${combined}`),
        sourceLine: `${cleanHeading}: ${combined}`
      });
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

  function tokenizeWords(text) {
    return (text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !["the", "and", "for", "with", "from", "this", "that", "diagram", "image", "figure", "study", "notes", "system", "anatomy"].includes(w));
  }

  function scoreImageMatch(question, img) {
    const qTokens = new Set(tokenizeWords(`${question.topic} ${question.prompt} ${question.sourceSnippet || ""}`));
    const imgTokens = tokenizeWords(`${img.caption} ${img.name} ${img.context || ""} ${img.heading || ""}`);
    let score = 0;

    // Strong boost if the exact topic appears in image caption/context
    const topicLower = (question.topic || "").toLowerCase();
    const imgAll = `${img.caption} ${img.name} ${img.context || ""}`.toLowerCase();
    if (topicLower.length >= 4 && imgAll.includes(topicLower)) {
      score += 10;
    }

    for (const tok of imgTokens) {
      if (qTokens.has(tok)) score += 3;
    }

    if (img.system && question.system && img.system === question.system && img.system !== "general") {
      score += 2;
    }

    return score;
  }

  // Create a visual identification question for an image that wasn't already paired with a text question
  function buildVisualQuestionForImage(img, allImages, allTerms, idx) {
    const system = img.system || classifySystem(`${img.caption} ${img.context || ""}`);
    const answerLabel = cleanText(img.caption || filenameToCaption(img.name));
    const termsPool = window.AnatomyWorld.ANATOMY_TERMS_POOL;

    const distractors = [];
    const addCandidates = (arr) => {
      for (const item of shuffleArray(arr)) {
        if (distractors.length >= 3) break;
        const cleanItem = cleanText(item);
        if (
          cleanItem &&
          cleanItem.toLowerCase() !== answerLabel.toLowerCase() &&
          !distractors.some((d) => d.toLowerCase() === cleanItem.toLowerCase())
        ) {
          distractors.push(cleanItem);
        }
      }
    };

    addCandidates(allImages.map((i) => i.caption));
    addCandidates(allTerms);
    addCandidates(termsPool[system] || []);
    addCandidates(termsPool.general || []);

    const options = shuffleArray([answerLabel, ...distractors.slice(0, 3)]);
    const correctIndex = options.indexOf(answerLabel);

    return {
      id: "note-img-" + hashString(img.id + idx),
      topic: answerLabel,
      system,
      difficulty: idx < 3 ? "novice" : "adept",
      npcIntro: pickIntro(system, idx),
      prompt: "Examine this diagram from your study notes. Which anatomical structure or topic does it illustrate?",
      options,
      correctIndex,
      hint: buildHintForTerm(answerLabel, system),
      explanation: `Diagram from your study notes: "${answerLabel}"${img.context && img.context !== answerLabel ? ` — ${truncate(img.context, 140)}` : "."}`,
      sourceSnippet: `Study Diagram: ${answerLabel}`,
      imageUrl: img.dataUrl,
      imageCaption: answerLabel,
      fromUserNotes: true
    };
  }

  // Attach study images to matching questions and ensure EVERY uploaded image appears in at least one question
  function attachImagesToQuestions(questions, studyImages, onLog) {
    const log = onLog || function () {};
    if (!studyImages || studyImages.length === 0) return questions;

    const usedImageIds = new Set();
    const updated = questions.map((q) => ({ ...q }));

    // Pass 1: Keep any image already explicitly linked (e.g. by multimodal LLM)
    for (const q of updated) {
      if (q.imageUrl) {
        const match = studyImages.find((img) => img.dataUrl === q.imageUrl);
        if (match) usedImageIds.add(match.id);
      }
    }

    // Pass 2: Match each question to the highest-scoring study image
    for (const q of updated) {
      if (q.imageUrl) continue;
      let bestImg = null;
      let bestScore = 0;
      for (const img of studyImages) {
        const sc = scoreImageMatch(q, img);
        // Slightly prefer images not yet shown so all uploaded diagrams get representation
        const adjusted = sc + (usedImageIds.has(img.id) ? 0 : 1.5);
        if (sc >= 3 && adjusted > bestScore) {
          bestScore = adjusted;
          bestImg = img;
        }
      }
      if (bestImg) {
        q.imageUrl = bestImg.dataUrl;
        q.imageCaption = bestImg.caption;
        usedImageIds.add(bestImg.id);
      }
    }

    // Pass 3: For any remaining unattached images, either attach to a same-system question or create a visual question
    const allTerms = updated.map((q) => q.topic);
    let extraCount = 0;
    for (let i = 0; i < studyImages.length; i++) {
      const img = studyImages[i];
      if (usedImageIds.has(img.id)) continue;

      const candidate = updated.find(
        (q) => !q.imageUrl && (q.system === img.system || img.system === "general")
      );
      if (candidate && /^PDF Diagram|^Study Diagram/i.test(img.caption)) {
        candidate.imageUrl = img.dataUrl;
        candidate.imageCaption = img.caption;
        usedImageIds.add(img.id);
      } else {
        updated.unshift(buildVisualQuestionForImage(img, studyImages, allTerms, extraCount));
        usedImageIds.add(img.id);
        extraCount++;
      }
    }

    const withImgCount = updated.filter((q) => Boolean(q.imageUrl)).length;
    log(`Linked ${usedImageIds.size} study diagram(s) across ${withImgCount} in-game encounter(s).`);
    return updated;
  }

  function mergeStudyImages(rawText, attachedImages) {
    const merged = [];
    const seenUrls = new Set();

    const baseList = (attachedImages || []).map((img) => ({ ...img }));
    const mdImgs = extractMarkdownImages(rawText, baseList);

    for (const img of [...baseList, ...mdImgs]) {
      if (!img || !img.dataUrl) continue;
      const key = img.dataUrl.slice(0, 120);
      if (seenUrls.has(key)) continue;
      seenUrls.add(key);
      merged.push(img);
    }
    return merged;
  }

  function analyzeNotesLocally(rawText, onLog, attachedImages) {
    const log = onLog || function () {};
    const studyImages = mergeStudyImages(rawText, attachedImages);
    if (studyImages.length > 0) {
      log(`Detected ${studyImages.length} study diagram(s) to weave into village encounters.`);
    }

    log("Scanning manuscript structure and anatomical keywords...");
    const facts = extractFactsFromNotes(rawText);
    log(`Extracted ${facts.length} distinct anatomical concepts from your study notes.`);

    if (facts.length === 0 && studyImages.length === 0) {
      throw new Error(
        "Could not extract structured concepts or images from those notes. Try using lines like 'Term: explanation', clear sentences, or attach anatomy diagram images."
      );
    }

    const termsPool = window.AnatomyWorld.ANATOMY_TERMS_POOL;
    const allNoteTerms = facts.map((f) => f.term);
    const allNoteDefs = facts.map((f) => f.definition);

    let questions = facts.slice(0, 30).map((fact, idx) => {
      const askForTerm = idx % 3 !== 2 || allNoteDefs.length < 4;
      const difficulty = idx < 5 ? "novice" : idx < 12 ? "adept" : "master";

      if (askForTerm) {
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

    questions = attachImagesToQuestions(questions, studyImages, log);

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

  function buildLLMPrompt(notesText, studyImages) {
    const imgManifest =
      studyImages && studyImages.length > 0
        ? `\nATTACHED STUDY IMAGES (indexed 0 to ${studyImages.length - 1}):\n` +
          studyImages.map((img, i) => `- Image ${i}: "${img.caption}" (${img.name})`).join("\n") +
          `\nWhenever a question relates to one of these attached diagrams (or tests identifying something shown in it), set "imageIndex" to that image's integer index (0..${studyImages.length - 1}); otherwise set "imageIndex": null. Aim to include every attached image in at least one question!\n`
        : "";

    return `You are the AI Archivist Agent for "Anatomy World: The Veiled Corpus", a mysterious Zelda-inspired top-down adventure game where villagers, healers, and shrine guardians ask the player human anatomy questions derived from their own study notes and diagrams.

Analyze the student's study notes (and any attached diagrams) below and return ONLY valid JSON (no markdown fences, no commentary) matching this exact schema:
{
  "questions": [
    {
      "topic": "Short concept name (2-5 words)",
      "system": "skeletal" | "circulatory" | "nervous" | "respiratory" | "muscular" | "general",
      "difficulty": "novice" | "adept" | "master",
      "npcIntro": "One atmospheric, mysterious RPG sentence framing the question in-world (max 140 chars)",
      "prompt": "Clear, unambiguous human anatomy question testing understanding of the notes or diagram",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "hint": "Helpful hint that does not give away the answer directly",
      "explanation": "Concise explanation grounded in the student's notes",
      "sourceSnippet": "Brief quote or paraphrase of the note line used",
      "imageIndex": null
    }
  ]
}

Rules:
- Generate between 10 and 20 high-quality questions covering the breadth of the provided notes and images.
- Randomize which index (0-3) is correct across questions.
- Make all 4 options plausible, similar in length, and clearly distinct.
- Do not include the answer verbatim inside the prompt.
- Categorize each question into the closest system: skeletal, circulatory, nervous, respiratory, muscular, or general.
${imgManifest}
STUDENT STUDY NOTES:
"""
${(notesText || "(No text notes provided—generate visual anatomy questions from the attached diagrams.)").slice(0, 18000)}
"""`;
  }

  function normalizeLLMQuestions(parsed, studyImages) {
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

      const correctText = options[correctIndex];
      const shuffled = shuffleArray(options);
      const newCorrectIdx = shuffled.indexOf(correctText);

      let imageUrl = null;
      let imageCaption = null;
      if (
        studyImages &&
        Number.isInteger(q.imageIndex) &&
        q.imageIndex >= 0 &&
        q.imageIndex < studyImages.length
      ) {
        imageUrl = studyImages[q.imageIndex].dataUrl;
        imageCaption = studyImages[q.imageIndex].caption;
      }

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
        imageUrl,
        imageCaption,
        fromUserNotes: true
      });
    }
    return cleaned;
  }

  function parseDataUrlParts(dataUrl) {
    const m = String(dataUrl || "").match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!m) return null;
    return { mimeType: m[1], base64: m[2] };
  }

  async function analyzeNotesWithGemini(notesText, apiKey, onLog, studyImages) {
    const log = onLog || function () {};
    log("Contacting Gemini AI Agent to analyze your anatomy notes" + (studyImages.length ? ` and ${studyImages.length} diagram(s)` : "") + "...");
    const endpoint =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" +
      encodeURIComponent(apiKey.trim());

    const parts = [{ text: buildLLMPrompt(notesText, studyImages) }];
    for (let i = 0; i < Math.min(studyImages.length, 8); i++) {
      const parsedImg = parseDataUrlParts(studyImages[i].dataUrl);
      if (parsedImg) {
        parts.push({ text: `Attached Image ${i} (${studyImages[i].caption}):` });
        parts.push({ inline_data: { mime_type: parsedImg.mimeType, data: parsedImg.base64 } });
      }
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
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

    if (!text) throw new Error("Gemini returned an empty response.");

    const jsonText = text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(jsonText);
    let questions = normalizeLLMQuestions(parsed, studyImages);
    if (questions.length === 0) throw new Error("AI response did not contain valid questions.");
    questions = attachImagesToQuestions(questions, studyImages, log);
    log(`Gemini AI Agent crafted ${questions.length} in-world anatomy encounters from your notes.`);
    return questions;
  }

  async function analyzeNotesWithOpenAI(notesText, apiKey, onLog, studyImages) {
    const log = onLog || function () {};
    log("Contacting OpenAI Agent to analyze your anatomy notes" + (studyImages.length ? ` and ${studyImages.length} diagram(s)` : "") + "...");

    const userContent = [{ type: "text", text: buildLLMPrompt(notesText, studyImages) }];
    for (let i = 0; i < Math.min(studyImages.length, 8); i++) {
      if (studyImages[i].dataUrl) {
        userContent.push({ type: "text", text: `Attached Image ${i} (${studyImages[i].caption}):` });
        userContent.push({ type: "image_url", image_url: { url: studyImages[i].dataUrl, detail: "low" } });
      }
    }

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
          { role: "system", content: "You generate strictly valid JSON anatomy RPG questions from study notes and diagrams." },
          { role: "user", content: userContent }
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
    let questions = normalizeLLMQuestions(parsed, studyImages);
    if (questions.length === 0) throw new Error("AI response did not contain valid questions.");
    questions = attachImagesToQuestions(questions, studyImages, log);
    log(`OpenAI Agent crafted ${questions.length} in-world anatomy encounters from your notes.`);
    return questions;
  }

  async function analyzeStudyNotes({ text, images, provider, apiKey, sourceName, onLog }) {
    const log = onLog || function () {};
    const trimmed = (text || "").trim();
    const studyImages = mergeStudyImages(trimmed, images || []);

    if (!trimmed && studyImages.length === 0) {
      throw new Error("Please paste or upload study notes or anatomy diagrams first, or choose the Built-in Anatomy Pack.");
    }

    let questions = null;
    let modeUsed = "local";

    if (provider === "gemini" && apiKey && apiKey.trim()) {
      try {
        questions = await analyzeNotesWithGemini(trimmed, apiKey, log, studyImages);
        modeUsed = "gemini";
      } catch (err) {
        log(`Live Gemini call failed (${err.message}). Falling back to Smart Local Analyzer...`);
        questions = analyzeNotesLocally(trimmed, log, studyImages);
        modeUsed = "local-fallback";
      }
    } else if (provider === "openai" && apiKey && apiKey.trim()) {
      try {
        questions = await analyzeNotesWithOpenAI(trimmed, apiKey, log, studyImages);
        modeUsed = "openai";
      } catch (err) {
        log(`Live OpenAI call failed (${err.message}). Falling back to Smart Local Analyzer...`);
        questions = analyzeNotesLocally(trimmed, log, studyImages);
        modeUsed = "local-fallback";
      }
    } else {
      questions = analyzeNotesLocally(trimmed, log, studyImages);
      modeUsed = "local";
    }

    return {
      deckName: sourceName || "Uploaded Study Notes",
      modeUsed,
      createdAt: new Date().toISOString(),
      imageCount: studyImages.length,
      questions
    };
  }

  function buildBuiltinDeck() {
    return {
      deckName: "Built-in Anatomy Codex",
      modeUsed: "builtin",
      createdAt: new Date().toISOString(),
      imageCount: 0,
      questions: window.AnatomyWorld.FALLBACK_QUESTIONS.map((q) => ({ ...q }))
    };
  }

  // Assigns questions across all NPCs & Shrine Guardians, prioritizing user notes (and diagram questions!) first
  function assignDeckToEncounters(deck, npcsByZone) {
    // Prioritize questions that include study diagrams so the player sees their images early!
    const userQs = deck.questions
      .filter((q) => q.fromUserNotes)
      .sort((a, b) => (b.imageUrl ? 1 : 0) - (a.imageUrl ? 1 : 0));
    const fallbackQs = window.AnatomyWorld.FALLBACK_QUESTIONS.slice();
    const usedIds = new Set();

    function takeQuestion(preferredSystems) {
      let found = userQs.find((q) => !usedIds.has(q.id) && preferredSystems.includes(q.system));
      if (!found) {
        found = userQs.find((q) => !usedIds.has(q.id));
      }
      if (!found && userQs.length >= 6) {
        const matchingCycle = userQs.filter((q) => preferredSystems.includes(q.system));
        const pool = matchingCycle.length > 0 ? matchingCycle : userQs;
        found = pool[usedIds.size % pool.length];
        if (found) return found.id;
      }
      if (!found) {
        found = fallbackQs.find((q) => !usedIds.has(q.id) && preferredSystems.includes(q.system));
      }
      if (!found) {
        found = fallbackQs.find((q) => !usedIds.has(q.id));
      }
      if (!found) {
        found = deck.questions[usedIds.size % deck.questions.length] || fallbackQs[0];
        return found.id;
      }
      usedIds.add(found.id);
      return found.id;
    }

    const assignments = {};
    const allNpcs = Object.values(npcsByZone).flat();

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
    extractContentFromFile,
    extractTextFromFile,
    createStudyImageFromFile,
    extractMarkdownImages,
    analyzeStudyNotes,
    analyzeNotesLocally,
    buildBuiltinDeck,
    assignDeckToEncounters,
    classifySystem
  };
})();

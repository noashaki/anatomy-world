(function () {
  window.AnatomyWorld = window.AnatomyWorld || {};

  // In-memory store + IndexedDB persistence for Anki media (survives page reload without hitting localStorage limits!)
  const mediaResolvers = new Map();
  const mediaUrlCache = new Map();
  const IDB_NAME = "AnatomyWorldAnkiMedia";
  const IDB_STORE = "mediaBlobs";
  let idbPromise = null;

  function openMediaDb() {
    if (typeof indexedDB === "undefined") return Promise.resolve(null);
    if (idbPromise) return idbPromise;
    idbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return idbPromise;
  }

  async function idbGetBlob(key) {
    const db = await openMediaDb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function idbPutBlob(key, blob) {
    const db = await openMediaDb();
    if (!db || !blob) return;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(blob, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch (_) {
        resolve();
      }
    });
  }

  // ================= SCRIPT LOADERS (LAZY CDN) =================
  let fzstdPromise = null;
  function loadFzstd() {
    if (typeof window !== "undefined" && window.fzstd && typeof window.fzstd.decompress === "function") {
      return Promise.resolve(window.fzstd);
    }
    if (typeof document === "undefined") {
      return Promise.reject(new Error("fzstd library is not loaded."));
    }
    if (fzstdPromise) return fzstdPromise;

    const urls = [
      "https://cdn.jsdelivr.net/npm/fzstd@0.1.1/umd/index.js",
      "https://unpkg.com/fzstd@0.1.1/umd/index.js"
    ];

    fzstdPromise = (async () => {
      for (const url of urls) {
        try {
          await injectScript(url);
          if (window.fzstd && typeof window.fzstd.decompress === "function") {
            return window.fzstd;
          }
        } catch (_) {}
      }
      fzstdPromise = null;
      throw new Error("Could not load Zstandard decoder (fzstd). Please check your internet connection and try again.");
    })();
    return fzstdPromise;
  }

  let sqlJsPromise = null;
  function loadSqlJs() {
    if (typeof window !== "undefined" && window.__ankiSqlJs) {
      return Promise.resolve(window.__ankiSqlJs);
    }
    if (typeof document === "undefined") {
      return Promise.reject(new Error("sql.js library is not loaded."));
    }
    if (sqlJsPromise) return sqlJsPromise;

    const sources = [
      {
        script: "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-wasm.js",
        base: "https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/"
      },
      {
        script: "https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-wasm.js",
        base: "https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/"
      }
    ];

    sqlJsPromise = (async () => {
      for (const src of sources) {
        try {
          if (typeof window.initSqlJs !== "function") {
            await injectScript(src.script);
          }
          if (typeof window.initSqlJs === "function") {
            const SQL = await window.initSqlJs({
              locateFile: (file) => src.base + file
            });
            window.__ankiSqlJs = SQL;
            return SQL;
          }
        } catch (_) {}
      }
      sqlJsPromise = null;
      throw new Error("Could not load SQLite engine (sql.js). Please check your internet connection and try again.");
    })();
    return sqlJsPromise;
  }

  function injectScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Failed to load " + src));
      document.head.appendChild(s);
    });
  }

  // ================= ZSTD & ZIP SLICE READER =================
  function isZstdBytes(bytes) {
    return (
      bytes &&
      bytes.length >= 4 &&
      bytes[0] === 0x28 &&
      bytes[1] === 0xb5 &&
      bytes[2] === 0x2f &&
      bytes[3] === 0xfd
    );
  }

  async function maybeDecompressZstd(bytes) {
    if (!isZstdBytes(bytes)) return bytes;
    const fzstd = await loadFzstd();
    return fzstd.decompress(bytes);
  }

  async function inflateRawBytes(compressed) {
    if (typeof DecompressionStream !== "undefined") {
      const ds = new DecompressionStream("deflate-raw");
      const stream = new Blob([compressed]).stream().pipeThrough(ds);
      const buf = await new Response(stream).arrayBuffer();
      return new Uint8Array(buf);
    }
    throw new Error("Your browser does not support DecompressionStream for ZIP extraction.");
  }

  function readUint64LE(view, offset) {
    const lo = view.getUint32(offset, true);
    const hi = view.getUint32(offset + 4, true);
    return hi * 4294967296 + lo;
  }

  // Reads ONLY the Central Directory + requested entries via Blob.slice(), so 300MB+ .colpkg files open in <100ms
  class ZipSliceReader {
    constructor(blob) {
      this.blob = blob;
      this.size = blob.size;
      this.entries = new Map();
    }

    async readSlice(start, end) {
      const safeStart = Math.max(0, start);
      const safeEnd = Math.min(this.size, end);
      const buf = await this.blob.slice(safeStart, safeEnd).arrayBuffer();
      return new Uint8Array(buf);
    }

    async init() {
      const tailLen = Math.min(this.size, 65560);
      const tailStart = this.size - tailLen;
      const tail = await this.readSlice(tailStart, this.size);
      const tailView = new DataView(tail.buffer, tail.byteOffset, tail.byteLength);

      let eocdRel = -1;
      for (let i = tail.length - 22; i >= 0; i--) {
        if (tailView.getUint32(i, true) === 0x06054b50) {
          eocdRel = i;
          break;
        }
      }
      if (eocdRel === -1) {
        throw new Error("This file does not appear to be a valid Anki .colpkg or .apkg archive.");
      }

      let cdCount = tailView.getUint16(eocdRel + 10, true);
      let cdSize = tailView.getUint32(eocdRel + 12, true);
      let cdOffset = tailView.getUint32(eocdRel + 16, true);

      // Handle ZIP64 End of Central Directory if fields are 0xFFFF / 0xFFFFFFFF
      if (cdCount === 0xffff || cdSize === 0xffffffff || cdOffset === 0xffffffff) {
        const locRel = eocdRel - 20;
        if (locRel >= 0 && tailView.getUint32(locRel, true) === 0x07064b50) {
          const z64EocdOffset = readUint64LE(tailView, locRel + 8);
          const z64Bytes = await this.readSlice(z64EocdOffset, z64EocdOffset + 56);
          const z64View = new DataView(z64Bytes.buffer, z64Bytes.byteOffset, z64Bytes.byteLength);
          if (z64View.getUint32(0, true) === 0x06064b50) {
            cdCount = readUint64LE(z64View, 32);
            cdSize = readUint64LE(z64View, 40);
            cdOffset = readUint64LE(z64View, 48);
          }
        }
      }

      const cdBytes = await this.readSlice(cdOffset, cdOffset + cdSize);
      const cdView = new DataView(cdBytes.buffer, cdBytes.byteOffset, cdBytes.byteLength);
      const decoder = new TextDecoder("utf-8");

      let ptr = 0;
      for (let i = 0; i < cdCount && ptr + 46 <= cdBytes.length; i++) {
        if (cdView.getUint32(ptr, true) !== 0x02014b50) break;
        const compression = cdView.getUint16(ptr + 10, true);
        let compSize = cdView.getUint32(ptr + 20, true);
        let uncompSize = cdView.getUint32(ptr + 24, true);
        const nameLen = cdView.getUint16(ptr + 28, true);
        const extraLen = cdView.getUint16(ptr + 30, true);
        const commentLen = cdView.getUint16(ptr + 32, true);
        let localHeaderOffset = cdView.getUint32(ptr + 42, true);

        const name = decoder.decode(cdBytes.subarray(ptr + 46, ptr + 46 + nameLen));

        // Parse ZIP64 extra field (0x0001) if needed
        if (compSize === 0xffffffff || uncompSize === 0xffffffff || localHeaderOffset === 0xffffffff) {
          let exPtr = ptr + 46 + nameLen;
          const exEnd = exPtr + extraLen;
          while (exPtr + 4 <= exEnd) {
            const headerId = cdView.getUint16(exPtr, true);
            const dataSize = cdView.getUint16(exPtr + 2, true);
            exPtr += 4;
            if (headerId === 0x0001) {
              let fPtr = exPtr;
              if (uncompSize === 0xffffffff && fPtr + 8 <= exPtr + dataSize) {
                uncompSize = readUint64LE(cdView, fPtr);
                fPtr += 8;
              }
              if (compSize === 0xffffffff && fPtr + 8 <= exPtr + dataSize) {
                compSize = readUint64LE(cdView, fPtr);
                fPtr += 8;
              }
              if (localHeaderOffset === 0xffffffff && fPtr + 8 <= exPtr + dataSize) {
                localHeaderOffset = readUint64LE(cdView, fPtr);
              }
              break;
            }
            exPtr += dataSize;
          }
        }

        ptr += 46 + nameLen + extraLen + commentLen;
        if (name.endsWith("/")) continue;
        this.entries.set(name, { name, compression, compSize, uncompSize, localHeaderOffset });
      }
      return this;
    }

    has(name) {
      return this.entries.has(name);
    }

    async readEntry(name) {
      const meta = this.entries.get(name);
      if (!meta) return null;
      const lh = await this.readSlice(meta.localHeaderOffset, meta.localHeaderOffset + 30);
      const lhView = new DataView(lh.buffer, lh.byteOffset, lh.byteLength);
      const lhNameLen = lhView.getUint16(26, true);
      const lhExtraLen = lhView.getUint16(28, true);
      const dataStart = meta.localHeaderOffset + 30 + lhNameLen + lhExtraLen;
      const raw = await this.readSlice(dataStart, dataStart + meta.compSize);

      if (meta.compression === 0) return raw;
      if (meta.compression === 8) return await inflateRawBytes(raw);
      throw new Error(`Unsupported ZIP compression method (${meta.compression}) for ${name}.`);
    }
  }

  // ================= PROTOBUF MEDIA INDEX PARSER (ANKI V3) =================
  function readVarint(bytes, state) {
    let result = 0;
    let shift = 0;
    while (state.pos < bytes.length) {
      const b = bytes[state.pos++];
      result += (b & 0x7f) * Math.pow(2, shift);
      if ((b & 0x80) === 0) break;
      shift += 7;
    }
    return result;
  }

  function skipProtobufField(bytes, state, wireType) {
    if (wireType === 0) readVarint(bytes, state);
    else if (wireType === 1) state.pos += 8;
    else if (wireType === 2) {
      const len = readVarint(bytes, state);
      state.pos += len;
    } else if (wireType === 5) state.pos += 4;
    else state.pos = bytes.length;
  }

  function parseAnkiMediaProtobuf(bytes) {
    const decoder = new TextDecoder("utf-8");
    const nameToKey = new Map();
    const state = { pos: 0 };
    let entryIndex = 0;

    while (state.pos < bytes.length) {
      const tag = readVarint(bytes, state);
      const fieldNum = tag >>> 3;
      const wireType = tag & 7;

      if (fieldNum === 1 && wireType === 2) {
        const msgLen = readVarint(bytes, state);
        const msgEnd = Math.min(bytes.length, state.pos + msgLen);
        const sub = { pos: state.pos };
        let fileName = "";
        while (sub.pos < msgEnd) {
          const subTag = readVarint(bytes, sub);
          const subField = subTag >>> 3;
          const subWire = subTag & 7;
          if (subField === 1 && subWire === 2) {
            const strLen = readVarint(bytes, sub);
            fileName = decoder.decode(bytes.subarray(sub.pos, sub.pos + strLen));
            sub.pos += strLen;
          } else {
            skipProtobufField(bytes, sub, subWire);
          }
        }
        state.pos = msgEnd;
        const key = String(entryIndex++);
        if (fileName) registerMediaFilenameVariants(nameToKey, fileName, key);
      } else {
        skipProtobufField(bytes, state, wireType);
      }
    }
    return nameToKey;
  }

  function registerMediaFilenameVariants(map, fileName, key) {
    map.set(fileName, key);
    try {
      const nfc = fileName.normalize("NFC");
      if (!map.has(nfc)) map.set(nfc, key);
      const nfd = fileName.normalize("NFD");
      if (!map.has(nfd)) map.set(nfd, key);
    } catch (_) {}
    const lower = fileName.toLowerCase();
    if (!map.has(lower)) map.set(lower, key);
    try {
      const decoded = decodeURIComponent(fileName);
      if (!map.has(decoded)) map.set(decoded, key);
    } catch (_) {}
  }

  async function parseMediaMap(zip) {
    const nameToKey = new Map();
    if (!zip.has("media")) return nameToKey;
    const raw = await zip.readEntry("media");
    if (!raw || raw.length === 0) return nameToKey;
    const bytes = await maybeDecompressZstd(raw);

    // Check if JSON (Anki v1/v2) vs Protobuf (Anki v3)
    const firstNonSpace = bytes.find((b) => b !== 32 && b !== 9 && b !== 10 && b !== 13);
    if (firstNonSpace === 0x7b) {
      try {
        const jsonText = new TextDecoder("utf-8").decode(bytes);
        const obj = JSON.parse(jsonText);
        for (const [key, fname] of Object.entries(obj)) {
          if (fname) registerMediaFilenameVariants(nameToKey, String(fname), String(key));
        }
        return nameToKey;
      } catch (_) {}
    }
    return parseAnkiMediaProtobuf(bytes);
  }

  function lookupMediaKey(mediaMap, rawSrc) {
    if (!rawSrc || !mediaMap || mediaMap.size === 0) return null;
    const candidates = [rawSrc.trim()];
    try {
      candidates.push(decodeURIComponent(rawSrc.trim()));
    } catch (_) {}
    const unescaped = rawSrc.trim().replace(/&amp;/g, "&").replace(/&quot;/g, '"');
    candidates.push(unescaped);
    try {
      candidates.push(decodeURIComponent(unescaped));
    } catch (_) {}

    for (const cand of candidates) {
      if (mediaMap.has(cand)) return mediaMap.get(cand);
      try {
        const nfc = cand.normalize("NFC");
        if (mediaMap.has(nfc)) return mediaMap.get(nfc);
        const nfd = cand.normalize("NFD");
        if (mediaMap.has(nfd)) return mediaMap.get(nfd);
      } catch (_) {}
      const lower = cand.toLowerCase();
      if (mediaMap.has(lower)) return mediaMap.get(lower);
    }
    return null;
  }

  function mimeFromImageFilename(name) {
    const lower = String(name || "").toLowerCase();
    if (lower.endsWith(".png")) return "image/png";
    if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
    if (lower.endsWith(".webp")) return "image/webp";
    if (lower.endsWith(".gif")) return "image/gif";
    if (lower.endsWith(".svg")) return "image/svg+xml";
    if (lower.endsWith(".bmp")) return "image/bmp";
    return "image/png";
  }

  function detectImageMimeFromBytes(bytes, fallbackName) {
    if (bytes && bytes.length >= 4) {
      if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
      if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
      if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return "image/gif";
      if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) return "image/webp";
    }
    return mimeFromImageFilename(fallbackName);
  }

  // ================= HTML / CLOZE / IMAGE OCCLUSION HELPERS =================
  function extractImageSrcs(html) {
    const out = [];
    const regex = /<img\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/gi;
    let m;
    while ((m = regex.exec(String(html || ""))) !== null) {
      const src = (m[1] || m[2] || m[3] || "").trim();
      if (src) out.push(src);
    }
    return out;
  }

  function decodeHtmlEntities(str) {
    return String(str || "")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
      .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
  }

  function htmlToReadableText(html) {
    if (!html) return "";
    let s = String(html);
    // Remove style/script blocks & [sound:...] tags
    s = s.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, " ");
    s = s.replace(/\[sound:[^\]]+\]/gi, " ");
    // Preserve structure: line breaks, list items, block boundaries
    s = s.replace(/<br\s*\/?>/gi, "\n");
    s = s.replace(/<\/(div|p|h[1-6]|tr|blockquote)>/gi, "\n");
    s = s.replace(/<li\b[^>]*>/gi, "\n• ");
    s = s.replace(/<\/li>/gi, "");
    s = s.replace(/<img\b[^>]*>/gi, " ");
    s = s.replace(/<[^>]+>/g, "");
    s = decodeHtmlEntities(s);
    // Normalize whitespace while preserving intentional newlines
    const lines = s
      .split(/\r?\n/)
      .map((line) => line.replace(/[ \t\u00a0]+/g, " ").trim())
      .filter((line, idx, arr) => line.length > 0 || (idx > 0 && arr[idx - 1].length > 0));
    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }

  function formatDeckName(rawName) {
    return String(rawName || "Anki Deck")
      .replace(/\x1f/g, " › ")
      .replace(/::/g, " › ")
      .trim();
  }

  function shortDeckName(rawName) {
    const formatted = formatDeckName(rawName);
    const parts = formatted.split(" › ");
    return parts[parts.length - 1] || formatted;
  }

  function parseClozeCard(rawText, rawExtra, targetCloze) {
    const regex = /\{\{c(\d+)::([\s\S]*?)(?:::([\s\S]*?))?\}\}/g;
    const hiddenAnswers = [];

    const promptHtml = String(rawText || "").replace(regex, (_, numStr, ans, hint) => {
      const n = Number(numStr);
      if (n === targetCloze) {
        const cleanAns = htmlToReadableText(ans);
        if (cleanAns) hiddenAnswers.push(cleanAns);
        const cleanHint = hint ? htmlToReadableText(hint) : "";
        return cleanHint ? `[${cleanHint}]` : "[ ... ]";
      }
      return ans;
    });

    const revealedFullHtml = String(rawText || "").replace(regex, (_, numStr, ans) => {
      const n = Number(numStr);
      return n === targetCloze ? `【${ans}】` : ans;
    });

    const promptText = htmlToReadableText(promptHtml);
    const fullText = htmlToReadableText(revealedFullHtml);
    const extraText = htmlToReadableText(rawExtra);

    let answerText = "";
    if (hiddenAnswers.length > 0) {
      answerText = hiddenAnswers.join(" • ");
      if (fullText && fullText !== answerText) {
        answerText += "\n\nFull card: " + fullText;
      }
    } else {
      answerText = fullText;
    }
    if (extraText) {
      answerText += (answerText ? "\n\n" : "") + extraText;
    }

    return {
      promptText,
      answerText,
      shortAnswer: hiddenAnswers[0] || ""
    };
  }

  function parseImageOcclusionShapes(occlusionField) {
    const shapes = [];
    const regex = /\{\{c(\d+)::image-occlusion:([\s\S]*?)\}\}/g;
    let m;
    while ((m = regex.exec(String(occlusionField || ""))) !== null) {
      const clozeNum = Number(m[1]);
      const body = m[2];
      const firstColon = body.indexOf(":");
      if (firstColon === -1) continue;
      const shapeType = body.slice(0, firstColon).trim().toLowerCase();
      const rest = body.slice(firstColon + 1);

      // Parse key=value pairs separated by ':' (careful: text= can contain colons or newlines!)
      const props = {};
      const keyRegex = /(?:^|:)(left|top|width|height|rx|ry|angle|points|text|scale|fs|oi)=/g;
      const matches = [];
      let km;
      while ((km = keyRegex.exec(rest)) !== null) {
        matches.push({ key: km[1], valStart: km.index + km[0].length, keyStart: km.index });
      }
      for (let i = 0; i < matches.length; i++) {
        const cur = matches[i];
        const end = i + 1 < matches.length ? matches[i + 1].keyStart : rest.length;
        props[cur.key] = rest.slice(cur.valStart, end);
      }

      const num = (k, def = 0) => {
        const v = parseFloat(props[k]);
        return Number.isFinite(v) ? v : def;
      };

      if (shapeType === "rect") {
        shapes.push({
          type: "rect",
          cloze: clozeNum,
          left: num("left"),
          top: num("top"),
          width: num("width"),
          height: num("height"),
          angle: num("angle", 0)
        });
      } else if (shapeType === "ellipse") {
        shapes.push({
          type: "ellipse",
          cloze: clozeNum,
          left: num("left"),
          top: num("top"),
          rx: num("rx"),
          ry: num("ry")
        });
      } else if (shapeType === "polygon" && props.points) {
        const pts = props.points
          .trim()
          .split(/\s+/)
          .map((pair) => {
            const [px, py] = pair.split(",").map(parseFloat);
            return Number.isFinite(px) && Number.isFinite(py) ? [px, py] : null;
          })
          .filter(Boolean);
        if (pts.length >= 3) {
          shapes.push({
            type: "polygon",
            cloze: clozeNum,
            points: pts
          });
        }
      } else if (shapeType === "text" && props.text) {
        shapes.push({
          type: "text",
          cloze: clozeNum,
          left: num("left"),
          top: num("top"),
          text: decodeHtmlEntities(props.text),
          fs: num("fs", 0.045),
          scale: num("scale", 1)
        });
      }
    }
    return shapes;
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h).toString(36);
  }

  function truncate(s, maxLen) {
    if (!s) return "";
    if (s.length <= maxLen) return s;
    return s.slice(0, maxLen - 1).trimEnd() + "…";
  }

  // ================= SQLITE INSPECTION (.colpkg / .apkg) =================
  function queryAll(db, sql) {
    const res = db.exec(sql);
    if (!res || !res[0]) return [];
    const { columns, values } = res[0];
    return values.map((row) => {
      const obj = {};
      for (let i = 0; i < columns.length; i++) obj[columns[i]] = row[i];
      return obj;
    });
  }

  function loadDecksFromDb(db, tableSet) {
    const deckMap = new Map();
    if (tableSet.has("decks")) {
      for (const row of queryAll(db, "SELECT id, name FROM decks")) {
        deckMap.set(String(row.id), String(row.name));
      }
    } else {
      const colRows = queryAll(db, "SELECT decks FROM col LIMIT 1");
      if (colRows[0] && colRows[0].decks) {
        try {
          const parsed = JSON.parse(colRows[0].decks);
          for (const [id, d] of Object.entries(parsed)) {
            deckMap.set(String(id), d.name || "Anki Deck");
          }
        } catch (_) {}
      }
    }
    return deckMap;
  }

  function loadNotetypesFromDb(db, tableSet) {
    const modelMap = new Map();
    if (tableSet.has("notetypes") && tableSet.has("fields")) {
      for (const row of queryAll(db, "SELECT id, name FROM notetypes")) {
        modelMap.set(String(row.id), { id: String(row.id), name: String(row.name), fields: [] });
      }
      for (const f of queryAll(db, "SELECT ntid, ord, name FROM fields ORDER BY ntid, ord")) {
        const m = modelMap.get(String(f.ntid));
        if (m) m.fields.push(String(f.name));
      }
    } else {
      const colRows = queryAll(db, "SELECT models FROM col LIMIT 1");
      if (colRows[0] && colRows[0].models) {
        try {
          const parsed = JSON.parse(colRows[0].models);
          for (const [id, m] of Object.entries(parsed)) {
            const flds = Array.isArray(m.flds)
              ? m.flds.slice().sort((a, b) => (a.ord || 0) - (b.ord || 0)).map((f) => f.name || "")
              : [];
            modelMap.set(String(id), { id: String(id), name: m.name || "Basic", fields: flds });
          }
        } catch (_) {}
      }
    }
    return modelMap;
  }

  function makeMediaId(pkgFingerprint, entryKey) {
    return `anki-m-${pkgFingerprint}-${entryKey}`;
  }

  function registerLazyMedia(mediaId, zip, entryKey, originalName) {
    if (mediaResolvers.has(mediaId)) return mediaId;
    mediaResolvers.set(mediaId, async () => {
      if (mediaUrlCache.has(mediaId)) return mediaUrlCache.get(mediaId);
      const rawEntry = await zip.readEntry(entryKey);
      if (!rawEntry) return null;
      const bytes = await maybeDecompressZstd(rawEntry);
      const mime = detectImageMimeFromBytes(bytes, originalName);
      if (typeof URL !== "undefined" && typeof URL.createObjectURL === "function" && typeof Blob !== "undefined") {
        const blob = new Blob([bytes], { type: mime });
        idbPutBlob(mediaId, blob).catch(() => {});
        const url = URL.createObjectURL(blob);
        mediaUrlCache.set(mediaId, url);
        return url;
      }
      // Fallback (e.g., Node environment)
      let binary = "";
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      }
      const dataUrl = `data:${mime};base64,${btoa(binary)}`;
      mediaUrlCache.set(mediaId, dataUrl);
      return dataUrl;
    });
    return mediaId;
  }

  async function resolveMediaUrl(mediaId) {
    if (!mediaId) return null;
    if (mediaUrlCache.has(mediaId)) return mediaUrlCache.get(mediaId);
    const loader = mediaResolvers.get(mediaId);
    if (loader) {
      try {
        const url = await loader();
        if (url) return url;
      } catch (_) {}
    }
    // Fallback to IndexedDB so diagrams survive browser refreshes!
    try {
      const storedBlob = await idbGetBlob(mediaId);
      if (storedBlob && typeof URL !== "undefined" && typeof URL.createObjectURL === "function") {
        const url = URL.createObjectURL(storedBlob);
        mediaUrlCache.set(mediaId, url);
        return url;
      }
    } catch (_) {}
    return null;
  }

  // Persist referenced media blobs for imported cards into IndexedDB in the background
  async function cacheCardsMediaToIdb(cards) {
    if (!Array.isArray(cards) || typeof indexedDB === "undefined") return;
    const ids = new Set();
    for (const c of cards) {
      if (c && c.ankiMediaId) ids.add(c.ankiMediaId);
      if (c && Array.isArray(c.ankiAnswerMediaIds)) {
        for (const id of c.ankiAnswerMediaIds) {
          if (id) ids.add(id);
        }
      }
    }
    for (const mId of ids) {
      try {
        const existing = await idbGetBlob(mId);
        if (!existing && mediaResolvers.has(mId)) {
          await resolveMediaUrl(mId);
        }
      } catch (_) {}
    }
  }

  function classifyCardSystem(text) {
    if (window.AnatomyWorld.NoteAnalyzer && typeof window.AnatomyWorld.NoteAnalyzer.classifySystem === "function") {
      return window.AnatomyWorld.NoteAnalyzer.classifySystem(text);
    }
    return "general";
  }

  function buildCardsFromSqliteDb(db, zip, mediaMap, sessionId) {
    const tables = queryAll(db, "SELECT name FROM sqlite_master WHERE type='table'").map((r) => r.name);
    const tableSet = new Set(tables);
    const deckMap = loadDecksFromDb(db, tableSet);
    const modelMap = loadNotetypesFromDb(db, tableSet);

    const noteRows = queryAll(db, "SELECT id, mid, tags, flds FROM notes");
    const noteById = new Map();
    for (const n of noteRows) noteById.set(String(n.id), n);

    const cardRows = queryAll(db, "SELECT id, nid, did, ord FROM cards ORDER BY did, nid, ord");

    const decksSummary = new Map(); // deckId -> { id, rawName, displayName, shortName, cards: [] }
    const typeCounts = { basic: 0, cloze: 0, occlusion: 0 };

    function resolveSrcToMediaId(src) {
      const key = lookupMediaKey(mediaMap, src);
      if (!key || !zip.has(key)) return null;
      const mId = makeMediaId(sessionId, key);
      registerLazyMedia(mId, zip, key, src);
      return { mediaId: mId, filename: src };
    }

    for (const c of cardRows) {
      const note = noteById.get(String(c.nid));
      if (!note) continue;
      const rawFields = String(note.flds || "").split("\x1f");
      // Skip Anki legacy stub note
      if (rawFields[0] && /Please update to the latest Anki version/i.test(rawFields[0])) continue;

      const model = modelMap.get(String(note.mid)) || { name: "Basic", fields: ["Front", "Back"] };
      const modelNameLower = model.name.toLowerCase();
      const fieldNamesLower = model.fields.map((f) => f.toLowerCase());
      const deckId = String(c.did);
      const rawDeckName = deckMap.get(deckId) || "Anki Deck";
      const deckLabel = shortDeckName(rawDeckName);
      const ord = Number(c.ord) || 0;

      const isImageOcclusion =
        modelNameLower.includes("image occlusion") ||
        /\{\{c\d+::image-occlusion:/i.test(rawFields[0] || "");
      const isCloze =
        !isImageOcclusion &&
        (modelNameLower.includes("cloze") || /\{\{c\d+::/i.test(rawFields[0] || ""));
      const isReversed = !isImageOcclusion && !isCloze && modelNameLower.includes("reversed") && ord === 1;

      let cardObj = null;

      if (isImageOcclusion) {
        const occIdx = fieldNamesLower.indexOf("occlusion") >= 0 ? fieldNamesLower.indexOf("occlusion") : 0;
        const imgIdx = fieldNamesLower.indexOf("image") >= 0 ? fieldNamesLower.indexOf("image") : 1;
        const hdrIdx = fieldNamesLower.indexOf("header") >= 0 ? fieldNamesLower.indexOf("header") : 2;
        const backExtraIdx = fieldNamesLower.indexOf("back extra") >= 0 ? fieldNamesLower.indexOf("back extra") : 3;
        const commentsIdx = fieldNamesLower.indexOf("comments") >= 0 ? fieldNamesLower.indexOf("comments") : 4;

        const shapes = parseImageOcclusionShapes(rawFields[occIdx] || "");
        const imgSrcs = extractImageSrcs(rawFields[imgIdx] || "");
        const frontMedia = imgSrcs.map(resolveSrcToMediaId).filter(Boolean);
        const targetCloze = ord + 1;
        const hasTargetShape = shapes.some((s) => s.cloze === targetCloze);
        if (frontMedia.length === 0) continue;

        const headerText = htmlToReadableText(rawFields[hdrIdx] || "");
        const extraParts = [
          htmlToReadableText(rawFields[backExtraIdx] || ""),
          htmlToReadableText(rawFields[commentsIdx] || "")
        ].filter(Boolean);

        const maskCount = new Set(shapes.filter((s) => s.cloze > 0).map((s) => s.cloze)).size;
        const promptText =
          headerText ||
          (maskCount > 1
            ? `Identify the highlighted region (#${targetCloze} of ${maskCount}) on this diagram.`
            : "Identify the highlighted masked region on this diagram.");
        const answerText =
          extraParts.join("\n\n") ||
          "The masked region is now uncovered on the diagram above. Compare it with your recall and rate yourself 1–10.";

        const topic = headerText
          ? truncate(headerText.replace(/\?$/, ""), 38)
          : `${deckLabel} — Diagram #${targetCloze}`;
        const system = classifyCardSystem(`${deckLabel} ${headerText} ${extraParts.join(" ")} ${note.tags || ""}`);

        typeCounts.occlusion++;
        cardObj = {
          id: `anki-io-${c.id}-${hashString(`${c.nid}-${ord}`)}`,
          questionType: "flashcard",
          ankiKind: "image-occlusion",
          ankiDeckId: deckId,
          ankiDeckName: formatDeckName(rawDeckName),
          topic,
          system,
          difficulty: "adept",
          npcIntro: `An illustrated parchment from "${deckLabel}" lies beneath the mist. Uncover its masked label...`,
          prompt: promptText,
          answer: answerText,
          options: [],
          correctIndex: -1,
          hint: `Inspect the surrounding structures on this ${deckLabel} diagram and recall what belongs under the highlighted box.`,
          explanation: answerText,
          sourceSnippet: `Anki Image Occlusion (${deckLabel}): ${truncate(promptText, 120)}`,
          imageUrl: null,
          ankiMediaId: frontMedia[0].mediaId,
          imageCaption: topic,
          ankiAnswerMediaIds: [],
          occlusion: {
            targetCloze: hasTargetShape ? targetCloze : (shapes.find((s) => s.cloze > 0) || { cloze: 1 }).cloze,
            shapes
          },
          fromUserNotes: true,
          isManual: true,
          fromAnki: true
        };
      } else if (isCloze) {
        const textField = rawFields[0] || "";
        const extraField = rawFields[1] || "";
        const targetCloze = ord + 1;
        const parsed = parseClozeCard(textField, extraField, targetCloze);
        const frontMedia = extractImageSrcs(textField).map(resolveSrcToMediaId).filter(Boolean);
        const backMedia = extractImageSrcs(extraField).map(resolveSrcToMediaId).filter(Boolean);

        if (!parsed.promptText && frontMedia.length === 0) continue;

        const firstLine = (parsed.promptText.split("\n")[0] || deckLabel).replace(/\[ \.\.\. \]/g, "___");
        const topic = truncate(firstLine, 38) || `${deckLabel} — Cloze`;
        const system = classifyCardSystem(`${deckLabel} ${parsed.promptText} ${parsed.answerText} ${note.tags || ""}`);

        typeCounts.cloze++;
        cardObj = {
          id: `anki-clz-${c.id}-${hashString(`${c.nid}-${ord}`)}`,
          questionType: "flashcard",
          ankiKind: "cloze",
          ankiDeckId: deckId,
          ankiDeckName: formatDeckName(rawDeckName),
          topic,
          system,
          difficulty: "adept",
          npcIntro: `A sentence from "${deckLabel}" has faded in the fog. Restore the missing blank...`,
          prompt: parsed.promptText || "Fill in the missing blank from the diagram below.",
          answer: parsed.answerText || "Review the revealed card and rate your recall.",
          options: [],
          correctIndex: -1,
          hint: parsed.shortAnswer
            ? `Starts with "${parsed.shortAnswer.slice(0, 2)}…" (${parsed.shortAnswer.length} characters).`
            : `Think back to your "${deckLabel}" notes.`,
          explanation: parsed.answerText,
          sourceSnippet: `Anki Cloze (${deckLabel}): ${truncate(parsed.answerText, 130)}`,
          imageUrl: null,
          ankiMediaId: frontMedia[0] ? frontMedia[0].mediaId : null,
          imageCaption: topic,
          ankiAnswerMediaIds: backMedia.map((m) => m.mediaId),
          occlusion: null,
          fromUserNotes: true,
          isManual: true,
          fromAnki: true
        };
      } else {
        // Basic / Type-in / Reversed / Custom 2+ field note
        const frontRaw = isReversed ? rawFields[1] || "" : rawFields[0] || "";
        const backRaw = isReversed ? rawFields[0] || "" : rawFields.slice(1).filter(Boolean).join("\n");

        const frontText = htmlToReadableText(frontRaw);
        const backText = htmlToReadableText(backRaw);
        const frontMedia = extractImageSrcs(frontRaw).map(resolveSrcToMediaId).filter(Boolean);
        const backMedia = extractImageSrcs(backRaw).map(resolveSrcToMediaId).filter(Boolean);

        if (!frontText && frontMedia.length === 0) continue;
        if (!backText && backMedia.length === 0) continue;

        const promptText = frontText || "Study this diagram and recall the matching anatomy concept:";
        const answerText =
          backText ||
          (backMedia.length > 0 ? "See the revealed diagram below and rate your recall (1–10)." : "");
        const firstLine = promptText.split("\n")[0] || deckLabel;
        const topic = truncate(firstLine.replace(/^Term:\s*/i, "").replace(/\?$/, ""), 38) || deckLabel;
        const system = classifyCardSystem(`${deckLabel} ${promptText} ${answerText} ${note.tags || ""}`);

        typeCounts.basic++;
        cardObj = {
          id: `anki-bas-${c.id}-${hashString(`${c.nid}-${ord}`)}`,
          questionType: "flashcard",
          ankiKind: isReversed ? "reversed" : "basic",
          ankiDeckId: deckId,
          ankiDeckName: formatDeckName(rawDeckName),
          topic,
          system,
          difficulty: "adept",
          npcIntro: `A flashcard from "${deckLabel}" shimmers in your lantern light...`,
          prompt: promptText,
          answer: answerText,
          options: [],
          correctIndex: -1,
          hint: backText
            ? `Think within ${deckLabel} (begins with "${backText.replace(/^[•\-*\d.\s]+/, "").slice(0, 12)}…").`
            : `Recall the diagram from "${deckLabel}".`,
          explanation: answerText,
          sourceSnippet: `Anki (${deckLabel}): ${truncate(answerText, 130)}`,
          imageUrl: null,
          ankiMediaId: frontMedia[0] ? frontMedia[0].mediaId : null,
          imageCaption: topic,
          ankiAnswerMediaIds: backMedia.map((m) => m.mediaId),
          occlusion: null,
          fromUserNotes: true,
          isManual: true,
          fromAnki: true
        };
      }

      if (cardObj) {
        if (!decksSummary.has(deckId)) {
          decksSummary.set(deckId, {
            id: deckId,
            rawName: rawDeckName,
            displayName: formatDeckName(rawDeckName),
            shortName: deckLabel,
            cards: []
          });
        }
        decksSummary.get(deckId).cards.push(cardObj);
      }
    }

    const decks = Array.from(decksSummary.values()).sort((a, b) =>
      a.displayName.localeCompare(b.displayName, undefined, { numeric: true, sensitivity: "base" })
    );

    return {
      decks,
      totalCards: decks.reduce((sum, d) => sum + d.cards.length, 0),
      typeCounts
    };
  }

  // ================= ANKI PLAIN TEXT (.txt / .csv) EXPORT PARSER =================
  function parseAnkiTextExport(rawText, fileName) {
    const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
    let separator = "\t";
    const deckNameFromFile = String(fileName || "Anki Text Export").replace(/\.[^.]+$/, "");
    const cards = [];
    const typeCounts = { basic: 0, cloze: 0, occlusion: 0 };

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      if (line.startsWith("#")) {
        const sepMatch = line.match(/^#separator\s*:\s*(.+)$/i);
        if (sepMatch) {
          const val = sepMatch[1].trim().toLowerCase();
          if (val === "tab") separator = "\t";
          else if (val === "comma") separator = ",";
          else if (val === "semicolon") separator = ";";
          else if (val === "pipe") separator = "|";
        }
        continue;
      }

      let cols;
      if (separator === "\t") {
        cols = rawLine.split("\t");
      } else {
        // Simple CSV/semicolon splitter respecting quotes
        cols = [];
        let cur = "";
        let inQuotes = false;
        for (let i = 0; i < rawLine.length; i++) {
          const ch = rawLine[i];
          if (ch === '"') {
            if (inQuotes && rawLine[i + 1] === '"') {
              cur += '"';
              i++;
            } else {
              inQuotes = !inQuotes;
            }
          } else if (ch === separator && !inQuotes) {
            cols.push(cur);
            cur = "";
          } else {
            cur += ch;
          }
        }
        cols.push(cur);
      }

      const col0 = (cols[0] || "").trim().replace(/^"(.*)"$/, "$1");
      const col1 = (cols[1] || "").trim().replace(/^"(.*)"$/, "$1");
      if (!col0) continue;

      if (/\{\{c\d+::/i.test(col0)) {
        const clozeNums = new Set();
        col0.replace(/\{\{c(\d+)::/g, (_, n) => {
          clozeNums.add(Number(n));
          return "";
        });
        for (const n of clozeNums) {
          const parsed = parseClozeCard(col0, col1, n);
          if (!parsed.promptText) continue;
          const topic = truncate(parsed.promptText.split("\n")[0], 38);
          const system = classifyCardSystem(`${deckNameFromFile} ${parsed.promptText} ${parsed.answerText}`);
          typeCounts.cloze++;
          cards.push({
            id: `anki-txt-clz-${hashString(col0 + n + cards.length)}`,
            questionType: "flashcard",
            ankiKind: "cloze",
            ankiDeckId: "txt-deck",
            ankiDeckName: deckNameFromFile,
            topic,
            system,
            difficulty: "adept",
            npcIntro: `A passage from "${deckNameFromFile}" has faded in the mist...`,
            prompt: parsed.promptText,
            answer: parsed.answerText,
            options: [],
            correctIndex: -1,
            hint: parsed.shortAnswer ? `Starts with "${parsed.shortAnswer.slice(0, 2)}…".` : `Recall your "${deckNameFromFile}" notes.`,
            explanation: parsed.answerText,
            sourceSnippet: `Anki Cloze: ${truncate(parsed.answerText, 130)}`,
            imageUrl: null,
            ankiMediaId: null,
            imageCaption: topic,
            ankiAnswerMediaIds: [],
            occlusion: null,
            fromUserNotes: true,
            isManual: true,
            fromAnki: true
          });
        }
      } else if (col1) {
        const promptText = htmlToReadableText(col0);
        const answerText = htmlToReadableText(col1);
        if (!promptText || !answerText) continue;
        const topic = truncate(promptText.split("\n")[0].replace(/\?$/, ""), 38);
        const system = classifyCardSystem(`${deckNameFromFile} ${promptText} ${answerText}`);
        typeCounts.basic++;
        cards.push({
          id: `anki-txt-bas-${hashString(promptText + answerText + cards.length)}`,
          questionType: "flashcard",
          ankiKind: "basic",
          ankiDeckId: "txt-deck",
          ankiDeckName: deckNameFromFile,
          topic,
          system,
          difficulty: "adept",
          npcIntro: `A flashcard from "${deckNameFromFile}" shimmers in your lantern light...`,
          prompt: promptText,
          answer: answerText,
          options: [],
          correctIndex: -1,
          hint: `Think within ${deckNameFromFile}.`,
          explanation: answerText,
          sourceSnippet: `Anki: ${truncate(answerText, 130)}`,
          imageUrl: null,
          ankiMediaId: null,
          imageCaption: topic,
          ankiAnswerMediaIds: [],
          occlusion: null,
          fromUserNotes: true,
          isManual: true,
          fromAnki: true
        });
      }
    }

    return {
      fileName,
      format: "text",
      decks: cards.length
        ? [
            {
              id: "txt-deck",
              rawName: deckNameFromFile,
              displayName: deckNameFromFile,
              shortName: deckNameFromFile,
              cards
            }
          ]
        : [],
      totalCards: cards.length,
      typeCounts
    };
  }

  // ================= MAIN ENTRY POINT =================
  async function inspectAnkiFile(file, onStatus) {
    const status = onStatus || function () {};
    const name = (file && file.name) || "anki-export.colpkg";
    const lower = name.toLowerCase();

    if (lower.endsWith(".txt") || lower.endsWith(".csv") || lower.endsWith(".tsv")) {
      status("Reading Anki text export…");
      const text = await file.text();
      const parsed = parseAnkiTextExport(text, name);
      if (parsed.totalCards === 0) {
        throw new Error("No flashcards found in this text file. Make sure each line has a Front and Back separated by a Tab (or comma).");
      }
      return parsed;
    }

    if (!lower.endsWith(".colpkg") && !lower.endsWith(".apkg") && !lower.endsWith(".zip")) {
      throw new Error("Please upload an Anki export file (.colpkg, .apkg, .txt, or .csv).");
    }

    status("Scanning Anki package index…");
    const zip = await new ZipSliceReader(file).init();

    const dbEntryName = zip.has("collection.anki21b")
      ? "collection.anki21b"
      : zip.has("collection.anki21")
      ? "collection.anki21"
      : zip.has("collection.anki2")
      ? "collection.anki2"
      : null;

    if (!dbEntryName) {
      throw new Error("No Anki database (collection.anki21b / .anki21 / .anki2) was found inside this package.");
    }

    status("Extracting Anki card database…");
    const dbRawEntry = await zip.readEntry(dbEntryName);
    const dbBytes = await maybeDecompressZstd(dbRawEntry);

    status("Reading Anki media index…");
    const mediaMap = await parseMediaMap(zip);

    status("Loading SQLite reader & parsing flashcards…");
    const SQL = await loadSqlJs();
    const db = new SQL.Database(dbBytes);
    let result;
    try {
      const pkgFingerprint = hashString(`${name}:${file.size || 0}`);
      result = buildCardsFromSqliteDb(db, zip, mediaMap, pkgFingerprint);
    } finally {
      db.close();
    }

    if (result.totalCards === 0) {
      throw new Error("No readable flashcards were found inside this Anki file.");
    }

    return {
      fileName: name,
      format: dbEntryName,
      mediaCount: mediaMap.size,
      ...result
    };
  }

  // Render Image Occlusion shapes into an SVG element positioned over the diagram image (aspect-ratio accurate!)
  function renderOcclusionSvg(svgEl, occlusion, revealed, imgW, imgH) {
    if (!svgEl) return;
    while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);
    if (!occlusion || !Array.isArray(occlusion.shapes) || occlusion.shapes.length === 0) {
      svgEl.hidden = true;
      return;
    }
    svgEl.hidden = false;
    const NS = "http://www.w3.org/2000/svg";
    const W = Number.isFinite(imgW) && imgW > 0 ? imgW : 1000;
    const H = Number.isFinite(imgH) && imgH > 0 ? imgH : 1000;
    const unit = Math.min(W, H) / 1000;
    svgEl.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svgEl.setAttribute("preserveAspectRatio", "none");

    const targetCloze = occlusion.targetCloze;

    for (const s of occlusion.shapes) {
      const isAnnotation = s.cloze === 0;
      const isTarget = s.cloze === targetCloze;

      if (s.type === "text") {
        const lines = String(s.text || "").split(/\r?\n/);
        const fontSize = Math.max(14 * unit, Math.round((s.fs || 0.045) * (s.scale || 1) * H));
        const g = document.createElementNS(NS, "g");
        lines.forEach((line, idx) => {
          const t = document.createElementNS(NS, "text");
          t.setAttribute("x", String(Math.round(s.left * W)));
          t.setAttribute("y", String(Math.round(s.top * H + (idx + 0.85) * fontSize * 1.15)));
          t.setAttribute("font-size", String(fontSize));
          t.setAttribute("font-weight", "800");
          t.setAttribute("font-family", "system-ui, sans-serif");
          t.setAttribute("fill", "#ffe199");
          t.setAttribute("stroke", "#0b111b");
          t.setAttribute("stroke-width", String(Math.max(2, 4 * unit)));
          t.setAttribute("paint-order", "stroke");
          t.textContent = line;
          g.appendChild(t);
        });
        svgEl.appendChild(g);
        continue;
      }

      if (isAnnotation) continue;

      // Determine fill & stroke depending on masked vs revealed state
      let fill, stroke, strokeWidth, dashArray;
      if (isTarget) {
        if (revealed) {
          fill = "rgba(79, 209, 155, 0.14)";
          stroke = "#4fd19b";
          strokeWidth = String(Math.max(2.5, 5 * unit));
          dashArray = `${12 * unit} ${6 * unit}`;
        } else {
          fill = "#e8634a";
          stroke = "#ffe199";
          strokeWidth = String(Math.max(2.5, 5 * unit));
          dashArray = "";
        }
      } else {
        // Other masks stay covered (Hide All, Guess One) before reveal, and soften after reveal
        fill = revealed ? "rgba(78, 102, 132, 0.25)" : "#6882a3";
        stroke = revealed ? "rgba(180, 206, 232, 0.45)" : "#26364a";
        strokeWidth = String(Math.max(1.8, 3 * unit));
        dashArray = "";
      }

      let el = null;
      let cx = 0;
      let cy = 0;
      let qFontSize = Math.max(16 * unit, 32 * unit);

      if (s.type === "rect") {
        const x = s.left * W;
        const y = s.top * H;
        const w = s.width * W;
        const h = s.height * H;
        el = document.createElementNS(NS, "rect");
        el.setAttribute("x", String(x));
        el.setAttribute("y", String(y));
        el.setAttribute("width", String(w));
        el.setAttribute("height", String(h));
        el.setAttribute("rx", String(Math.min(6 * unit, w * 0.25, h * 0.25)));
        if (s.angle) {
          el.setAttribute("transform", `rotate(${s.angle} ${x} ${y})`);
        }
        cx = x + w / 2;
        cy = y + h / 2;
        qFontSize = Math.max(12 * unit, Math.min(36 * unit, Math.min(w, h) * 0.65));
      } else if (s.type === "ellipse") {
        const rx = s.rx * W;
        const ry = s.ry * H;
        cx = (s.left + s.rx) * W;
        cy = (s.top + s.ry) * H;
        el = document.createElementNS(NS, "ellipse");
        el.setAttribute("cx", String(cx));
        el.setAttribute("cy", String(cy));
        el.setAttribute("rx", String(rx));
        el.setAttribute("ry", String(ry));
        qFontSize = Math.max(12 * unit, Math.min(36 * unit, Math.min(rx, ry) * 1.1));
      } else if (s.type === "polygon" && s.points && s.points.length >= 3) {
        el = document.createElementNS(NS, "polygon");
        el.setAttribute("points", s.points.map(([px, py]) => `${px * W},${py * H}`).join(" "));
        cx = (s.points.reduce((acc, p) => acc + p[0], 0) / s.points.length) * W;
        cy = (s.points.reduce((acc, p) => acc + p[1], 0) / s.points.length) * H;
      }

      if (el) {
        el.setAttribute("fill", fill);
        el.setAttribute("stroke", stroke);
        el.setAttribute("stroke-width", strokeWidth);
        if (dashArray) el.setAttribute("stroke-dasharray", dashArray);
        svgEl.appendChild(el);

        // Draw crisp '?' marker on the active masked target before reveal
        if (isTarget && !revealed) {
          const qMark = document.createElementNS(NS, "text");
          qMark.setAttribute("x", String(cx));
          qMark.setAttribute("y", String(cy));
          qMark.setAttribute("text-anchor", "middle");
          qMark.setAttribute("dominant-baseline", "central");
          qMark.setAttribute("font-size", String(qFontSize));
          qMark.setAttribute("font-weight", "900");
          qMark.setAttribute("font-family", "system-ui, sans-serif");
          qMark.setAttribute("fill", "#fff7e0");
          qMark.textContent = "?";
          svgEl.appendChild(qMark);
        }
      }
    }
  }

  window.AnatomyWorld.AnkiImporter = {
    inspectAnkiFile,
    parseAnkiTextExport,
    parseAnkiMediaProtobuf,
    parseImageOcclusionShapes,
    parseClozeCard,
    resolveMediaUrl,
    cacheCardsMediaToIdb,
    renderOcclusionSvg,
    ZipSliceReader
  };
})();

(function () {
  window.AnatomyWorld = window.AnatomyWorld || {};

  const TILE_SIZE = 40;
  const MAP_COLS = 24;
  const MAP_ROWS = 16;

  // Solid tile characters that block movement (note: 'd' cottage doors & 'E' interior exits are walkable warp triggers)
  const SOLID_TILES = new Set(["w", "t", "r", "h", "R", "l", "o", "g", "i", "#", "W", "B", "T", "H", "P"]);

  const ZONES = {
    crossroads: {
      id: "crossroads",
      name: "Crossroads Haven",
      subtitle: "Lantern-Lit Sanctuary of the Shattered Codex",
      theme: "haven",
      ambientTint: "rgba(10, 18, 28, 0.42)",
      fogColor: "rgba(130, 165, 190, 0.14)",
      groundPalette: { base: "#1d312a", alt: "#22382f", path: "#4d4639", pathEdge: "#3b352b" },
      // 24 cols x 16 rows
      map: [
        "tttttttttttppptttttttttt",
        "t..RRRR...lpppl...RRRR.t",
        "t..hhhh....ppp....hhhh.t",
        "t..hdhh....ppp....hhdh.t",
        "t..l..p...ppppp...p..l.t",
        "t.....pp.pppsppp.pp....t",
        "t..tt..pppssssppp..tt..t",
        "pppppppppssosssppppppppp",
        "pppppppppssssssppppppppp",
        "t..tt..pppssssppp..tt..t",
        "t...l...pppsppp...l....t",
        "t..www....ppppp....www.t",
        "t.wwwww..l.ppp.l..wwwwwt",
        "t..www....ppppp....www.t",
        "t.........l...l........t",
        "tttttttttttssstttttttttt"
      ],
      warps: [
        { x: 11, y: 0, w: 3, h: 1, targetZone: "osseon", targetX: 12, targetY: 13.8, dir: "up" },
        { x: 23, y: 7, w: 1, h: 2, targetZone: "cardia", targetX: 1.4, targetY: 7.5, dir: "right" },
        { x: 0, y: 7, w: 1, h: 2, targetZone: "synapse", targetX: 22.4, targetY: 7.5, dir: "left" },
        { x: 11, y: 14.6, w: 3, h: 1.4, targetZone: "sanctuary", targetX: 12, targetY: 2.3, dir: "down", isSecretPortal: true, doorLabel: "Starlight Sanctuary" },
        { x: 4, y: 3, w: 1, h: 1, targetZone: "house_apothecary", targetX: 12, targetY: 11.4, dir: "up", isDoor: true, doorLabel: "Apothecary & Pip's Shop" },
        { x: 20, y: 3, w: 1, h: 1, targetZone: "house_archivist", targetX: 12, targetY: 11.4, dir: "up", isDoor: true, doorLabel: "Study & Trophy Hall" }
      ],
      signs: [
        { x: 10, y: 5, text: "NORTH: Osseon Ridge (Skeletal & Muscular Realms)" },
        { x: 15, y: 9, text: "EAST: Cardia Harbor (Circulatory & Respiratory Tides)  |  WEST: Synapse Hollow (Nervous Sanctum)" }
      ]
    },

    osseon: {
      id: "osseon",
      name: "Osseon Ridge",
      subtitle: "Pale Cliffs & Bone-White Arches of Structure",
      theme: "osseon",
      ambientTint: "rgba(18, 22, 30, 0.38)",
      fogColor: "rgba(218, 212, 198, 0.16)",
      groundPalette: { base: "#2f3337", alt: "#373c41", path: "#6c675d", pathEdge: "#534f47" },
      map: [
        "rrrrrrrrrrrrrrrrrrrrrrrr",
        "rr..g..ssssssssss..g..rr",
        "rr..l..ssssosssss..l..rr",
        "rr.....ssssssssss.....rr",
        "rrr.g....ssppps....g.rrr",
        "r...RRRR..pppp..RRRR...r",
        "r...hhhh..pppp..hhhh...r",
        "r...hdhh..pppp..hhdh...r",
        "r...l..p..pppp..p..l...r",
        "r......pppppppppp......r",
        "r..gg..pp..ll..pp..gg..r",
        "r......pp..pp..pp......r",
        "rr..l..pppppppppp..l..rr",
        "rrr.......pppp.......rrr",
        "rrrrrr....lpppl...rrrrrr",
        "rrrrrrrrrrrppprrrrrrrrrr"
      ],
      warps: [
        { x: 11, y: 15, w: 3, h: 1, targetZone: "crossroads", targetX: 12, targetY: 1.5, dir: "down" },
        { x: 5, y: 7, w: 1, h: 1, targetZone: "house_osseon_west", targetX: 12, targetY: 11.4, dir: "up", isDoor: true, doorLabel: "Mason's Workshop" },
        { x: 18, y: 7, w: 1, h: 1, targetZone: "house_osseon_east", targetX: 12, targetY: 11.4, dir: "up", isDoor: true, doorLabel: "Bone-Scribe's Scriptorium" }
      ],
      signs: [
        { x: 10, y: 12, text: "Osseon Ridge — Ascend north to face the Guardian of Structure." }
      ]
    },

    cardia: {
      id: "cardia",
      name: "Cardia Harbor",
      subtitle: "Crimson-Lit Canals & Tidal Locks of Flow",
      theme: "cardia",
      ambientTint: "rgba(22, 10, 18, 0.42)",
      fogColor: "rgba(205, 95, 110, 0.12)",
      groundPalette: { base: "#252129", alt: "#2c2731", path: "#574842", pathEdge: "#403430" },
      map: [
        "ttttttttwwwwwwwwtttttttt",
        "t..RRRR.wwwwwwww.g..g..t",
        "t..hhhh.wwwwwwww.ssss..t",
        "t..hdhh.ww.l..ww.ssos..t",
        "t..lp.p.ww.bb.ww.ssss..t",
        "t...ppp.wwbbbbww..bb...t",
        "t..l..ppppbbbbbbbbbb.l.t",
        "ppppppppppbbbbbbbbbb...t",
        "ppppppppppbbbbbbbbbb...t",
        "t.pl..ppppbbbbww..bb.l.t",
        "t.p...p.wwbbbbww..pp...t",
        "t.pRRRR.ww.bb.ww..pp...t",
        "t.phhhh.ww.l..ww..pp.l.t",
        "t.phdhh.wwwwwwww..pp...t",
        "t.ppp...wwwwwwww.......t",
        "ttttttttwwwwwwwwtttttttt"
      ],
      warps: [
        { x: 0, y: 7, w: 1, h: 2, targetZone: "crossroads", targetX: 22.2, targetY: 7.5, dir: "left" },
        { x: 4, y: 3, w: 1, h: 1, targetZone: "house_cardia_north", targetX: 12, targetY: 11.4, dir: "up", isDoor: true, doorLabel: "Harbormaster's Chart House" },
        { x: 4, y: 13, w: 1, h: 1, targetZone: "house_cardia_south", targetX: 12, targetY: 11.4, dir: "up", isDoor: true, doorLabel: "Harbor Clinic" }
      ],
      signs: [
        { x: 6, y: 6, text: "Cardia Harbor — Cross the canal boardwalk to reach the Shrine of Flow." }
      ]
    },

    synapse: {
      id: "synapse",
      name: "Synapse Hollow",
      subtitle: "Bioluminescent Twilight Forest of Signal",
      theme: "synapse",
      ambientTint: "rgba(8, 16, 28, 0.48)",
      fogColor: "rgba(80, 215, 210, 0.14)",
      groundPalette: { base: "#13222b", alt: "#182b36", path: "#2d434e", pathEdge: "#21333d" },
      map: [
        "tttttttttttttttttttttttt",
        "tt.f..g.ssssssss.g..f.tt",
        "t..t....sssossss....t..t",
        "t.f..l..ssssssss..l..f.t",
        "t..tt.....pppp.....tt..t",
        "t....f..pppppppp..f....t",
        "t.f.l...pp.ff.pp...l.f.t",
        "t...pppppp.ff.pppppppppp",
        "t...pppppp.ff.pppppppppp",
        "t.f.l...pp.ff.pp...l.f.t",
        "t....f..pppppppp..f....t",
        "t..tt...pp....pp...tt..t",
        "t.f..l..pp.gg.pp..l..f.t",
        "t..t..f.pppppppp.f..t..t",
        "tt...f.....ll.....f...tt",
        "tttttttttttttttttttttttt"
      ],
      warps: [
        { x: 23, y: 7, w: 1, h: 2, targetZone: "crossroads", targetX: 1.5, targetY: 7.5, dir: "right" }
      ],
      signs: [
        { x: 17, y: 6, text: "Synapse Hollow — Follow the glowing cyan roots north to the Sanctum of Signal." }
      ]
    },

    // ================= SECRET SANCTUARY (UNLOCKS AT 50% MASTERY OR 2 SEALS) =================
    sanctuary: {
      id: "sanctuary",
      name: "Starlight Sanctuary",
      subtitle: "Hidden Celestial Garden of Mastered Knowledge",
      theme: "sanctuary",
      isSecret: true,
      ambientTint: "rgba(18, 12, 36, 0.25)",
      fogColor: "rgba(180, 210, 255, 0.14)",
      groundPalette: { base: "#1d2240", alt: "#232a4f", path: "#586085", pathEdge: "#3e4568" },
      map: [
        "tttttttttttppptttttttttt",
        "tt.f..g...lpppl...g..f.t",
        "t..www.....ppp.....www.t",
        "t.wwwww..pppsppp..wwwwwt",
        "t..www..pppsssppp..www.t",
        "t..f...ppssssssspp...f.t",
        "t..g...ppsssossspp...g.t",
        "t..l...ppssssssspp...l.t",
        "t..f...ppssssssspp...f.t",
        "t.......pppsssppp......t",
        "t..tt..f.pppsppp.f..tt.t",
        "t..f.....ppssspp.....f.t",
        "t..g...l.psssssp.l...g.t",
        "t..f......ppppp......f.t",
        "tt...f..g.......g..f..tt",
        "tttttttttttttttttttttttt"
      ],
      warps: [
        { x: 11, y: 0, w: 3, h: 1, targetZone: "crossroads", targetX: 12, targetY: 13.4, dir: "up" }
      ],
      signs: [
        { x: 9, y: 4, text: "Starlight Sanctuary: Only scholars who have illuminated half their Codex or claimed two Seals may walk among these glowing waters." }
      ]
    },

    // ================= ENTERABLE HOUSE INTERIORS =================
    house_apothecary: {
      id: "house_apothecary",
      name: "Apothecary & Pip's Boutique",
      subtitle: "Soren's Study & Cosmetic Companion Shop",
      isInterior: true,
      parentZone: "crossroads",
      map: [
        "########################",
        "########################",
        "####WWWWWWWWWWWWWWWW####",
        "####WPPBBHHBBPPBBPPW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WFTFFCCCCCCFFTFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFlFFCCCCCCFFlFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFPFFFFFFFFFFPFW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WWWWWWWEEWWWWWWW####",
        "########################",
        "########################",
        "########################"
      ],
      warps: [
        { x: 11, y: 12, w: 2, h: 1, targetZone: "crossroads", targetX: 4.5, targetY: 4.55, dir: "down", isExit: true }
      ],
      signs: [
        { x: 6, y: 5, text: "Soren's Alchemy Notes: 'Hint Elixirs clear away the mist—answer riddles inside village cottages for extra flasks!'" },
        { x: 17, y: 5, text: "Pinned Anatomy Sketch: 'Pulmonary circulation carries blood between the heart and lungs; systemic circulation supplies the body.'" }
      ]
    },

    house_archivist: {
      id: "house_archivist",
      name: "Study & Trophy Hall",
      subtitle: "Endless Lectern, Lightning Trial & Your Trophies",
      isInterior: true,
      isTrophyHall: true,
      parentZone: "crossroads",
      map: [
        "########################",
        "########################",
        "####WWWWWWWWWWWWWWWW####",
        "####WBBBBBBHHBBBBBBW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WBTFFCCCCCCFFTBW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WBlFFCCCCCCFFlBW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WBBFFFFFFFFFFBBW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WWWWWWWEEWWWWWWW####",
        "########################",
        "########################",
        "########################"
      ],
      warps: [
        { x: 11, y: 12, w: 2, h: 1, targetZone: "crossroads", targetX: 20.5, targetY: 4.55, dir: "down", isExit: true }
      ],
      signs: [
        { x: 6, y: 5, text: "Library Plaque: 'Step up to the Endless Study Lectern in the center of the rug to practice batches of flashcards from your deck anytime.'" },
        { x: 17, y: 5, text: "Archivist's Journal: 'Cards you rate 1–6 stay in the review ledger until you feel confident at 7–10.'" }
      ]
    },

    house_osseon_west: {
      id: "house_osseon_west",
      name: "Mason's Workshop",
      subtitle: "Orin's Blueprint & Bone-Frame Hall",
      isInterior: true,
      parentZone: "osseon",
      map: [
        "########################",
        "########################",
        "####WWWWWWWWWWWWWWWW####",
        "####WTTBBHHBBPPBBTTW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WFPFFCCCCCCFFPFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFlFFCCCCCCFFlFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WTTFFFFFFFFFFTTW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WWWWWWWEEWWWWWWW####",
        "########################",
        "########################",
        "########################"
      ],
      warps: [
        { x: 11, y: 12, w: 2, h: 1, targetZone: "osseon", targetX: 5.5, targetY: 8.55, dir: "down", isExit: true }
      ],
      signs: [
        { x: 6, y: 5, text: "Stonemason's Blueprint: 'Just as stone arches distribute weight, the axial and appendicular skeletons balance protection with motion.'" }
      ]
    },

    house_osseon_east: {
      id: "house_osseon_east",
      name: "Bone-Scribe's Scriptorium",
      subtitle: "Lyra's Musculoskeletal Scrolls",
      isInterior: true,
      parentZone: "osseon",
      map: [
        "########################",
        "########################",
        "####WWWWWWWWWWWWWWWW####",
        "####WBBBBBBHHBBBBBBW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WFTFFCCCCCCFFTFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFlFFCCCCCCFFlFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WBPFFFFFFFFFFPBW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WWWWWWWEEWWWWWWW####",
        "########################",
        "########################",
        "########################"
      ],
      warps: [
        { x: 11, y: 12, w: 2, h: 1, targetZone: "osseon", targetX: 18.5, targetY: 8.55, dir: "down", isExit: true }
      ],
      signs: [
        { x: 17, y: 5, text: "Illuminated Scroll: 'Tendons anchor muscle to bone; ligaments stabilize bone to bone across joints.'" }
      ]
    },

    house_cardia_north: {
      id: "house_cardia_north",
      name: "Harbormaster's Chart House",
      subtitle: "Corvus's Tidal & Vascular Charts",
      isInterior: true,
      parentZone: "cardia",
      map: [
        "########################",
        "########################",
        "####WWWWWWWWWWWWWWWW####",
        "####WBBTTBBHHBBTTBBW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WFTFFCCCCCCFFPFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFlFFCCCCCCFFlFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WBPFFFFFFFFFFTBW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WWWWWWWEEWWWWWWW####",
        "########################",
        "########################",
        "########################"
      ],
      warps: [
        { x: 11, y: 12, w: 2, h: 1, targetZone: "cardia", targetX: 4.5, targetY: 4.55, dir: "down", isExit: true }
      ],
      signs: [
        { x: 6, y: 5, text: "Tidal Chart: 'Cardiac Output = Heart Rate × Stroke Volume — keep both steady to navigate Cardia Harbor!'" }
      ]
    },

    house_cardia_south: {
      id: "house_cardia_south",
      name: "Harbor Clinic",
      subtitle: "Talia's Respiratory & Pulse Infirmary",
      isInterior: true,
      parentZone: "cardia",
      map: [
        "########################",
        "########################",
        "####WWWWWWWWWWWWWWWW####",
        "####WPPBBPPBBHHPPBBW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WFPFFCCCCCCFFTFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFlFFCCCCCCFFlFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WFFFFCCCCCCFFFFW####",
        "####WPPFFFFFFFFFFTTW####",
        "####WFFFFFFFFFFFFFFW####",
        "####WWWWWWWEEWWWWWWW####",
        "########################",
        "########################",
        "########################"
      ],
      warps: [
        { x: 11, y: 12, w: 2, h: 1, targetZone: "cardia", targetX: 4.5, targetY: 14.5, dir: "down", isExit: true }
      ],
      signs: [
        { x: 17, y: 5, text: "Clinic Wall Chart: 'Alveoli maximize surface area and minimize diffusion distance for rapid O₂ and CO₂ gas exchange.'" }
      ]
    }
  };

  const NPCS_BY_ZONE = {
    crossroads: [
      {
        id: "npc_elder_veyra",
        name: "Elder Veyra",
        title: "Keeper of Crossroads Haven",
        zone: "crossroads",
        x: 12,
        y: 9.2,
        role: "elder",
        questId: "main_seals",
        preferredSystems: ["general", "skeletal", "circulatory", "nervous"],
        questionCount: 1,
        colors: { cloak: "#4a3b6b", trim: "#e6b85c", skin: "#e6c8ab", hood: "#352852" },
        appearance: {
          style: "elder",
          hair: "#eef1f7",
          hairStyle: "bun",
          headwear: "circlet",
          prop: "lantern_staff",
          eyes: "kind",
          build: "tall",
          expression: "warm",
          aura: "#ffd97a"
        },
        personality: {
          trait: "🌙 Warm & Wise",
          idleQuips: [
            "The lantern remembers every name...",
            "Ah, bright eyes! Come closer, dear.",
            "No mist endures a curious heart."
          ],
          questionIntros: [
            "Hold my lantern close, child—let its warm glow reveal this passage...",
            "Take a gentle breath and listen to what the old Codex asks of you...",
            "You already carry more wisdom than you think. Let's illuminate this card..."
          ],
          correctLines: [
            "Oh, radiant work! I felt the mist pull back a whole league just now.",
            "Spoken with true clarity, dear scholar! The Obelisk hums in approval.",
            "Wonderful! Your mind shines brighter than any lantern I could craft."
          ],
          wrongLines: [
            "No haste, dear one—even the oldest oak learns season by season. Mael will keep it safe for your next pass.",
            "Mist only lingers where we haven't walked twice. You'll remember it warmly next time!"
          ]
        },
        greeting:
          "Oh, bless the starlight—a traveler with bright eyes! Mist has blanketed our little island since the Great Codex shattered. Sit by my lantern for just one riddle, dear one, and I'll entrust you with the Lantern of Clarity.",
        rewardText:
          "There it is—the Lantern of Clarity is yours! Press [L] whenever you want warm golden light, and wander North to Osseon Ridge, East to Cardia Harbor, and West to Synapse Hollow to reclaim all three Seals.",
        afterDone:
          "Take your time and enjoy every cottage, dear. The three Seals await in Osseon Ridge (North), Cardia Harbor (East), and Synapse Hollow (West)!",
        victorySpeech:
          "Oh, my heart—look at the sky! All three Seals sing in harmony, the fog has melted away, and the whole Veiled Corpus shines because of you!"
      },
      {
        id: "npc_apothecary_soren",
        name: "Apothecary Soren",
        title: "Village Healer",
        zone: "crossroads",
        x: 6.4,
        y: 4.9,
        role: "healer",
        questId: "quest_apothecary",
        preferredSystems: ["general", "respiratory", "circulatory"],
        questionCount: 2,
        colors: { cloak: "#2c6b5a", trim: "#a8e0c5", skin: "#e5bfa0", hood: "#1f4f42" },
        appearance: {
          style: "apothecary",
          hair: "#b8552a",
          hairStyle: "wavy",
          headwear: "herb_cap",
          prop: "potion_flask",
          freckles: true,
          expression: "cheerful",
          aura: "#57f2c8"
        },
        personality: {
          trait: "🌿 Quirky Herbalist",
          idleQuips: [
            "Wait—was that sage or rosemary?",
            "Ooh, it turned turquoise! Good sign!",
            "Care for peppermint tea? Just brewed!"
          ],
          questionIntros: [
            "Ooh, hold this flask for a second—wait, don't shake it! Help me check this card...",
            "I spilled chamomile tea all over page twelve! Tell me you remember this one...",
            "Let's see... pinch of thyme, dash of focus—ah! Here's the note I wanted to verify..."
          ],
          correctLines: [
            "AHA! Yes!! Look at that—my flask stopped smoking AND turned emerald!",
            "Spot on! You've got a sharper memory than my entire herb cabinet!",
            "Brilliant! Remind me to name a peppermint tonic after you!"
          ],
          wrongLines: [
            "Whoopsie! Don't sweat it—I once mixed up cinnamon and cayenne in a cough syrup. Let's steep on this one a bit longer!",
            "Haha, tricky little leaf, that one! Mael will tuck it in the review jar for later."
          ]
        },
        greeting:
          "Oh! Careful—don't step on the dried lavender! This fog has everyone sneezing and mixing up their notes. Help me double-check a few entries from my tea-stained ledger, and I'll cork you fresh Hint Elixirs!",
        repeatGreeting:
          "Back for another herbal study brew? Lovely! My kettle's whistling and I've got more unmastered cards steeping right here!",
        rewardText:
          "Fizzing perfection!! Take +2 Hint Elixirs—freshly bottled and guaranteed only 4% spicy!",
        afterDone:
          "Pop back anytime you want tea or a Hint Elixir top-up—my cauldron's always warm!"
      },
      {
        id: "npc_archivist_mael",
        name: "Archivist Mael",
        title: "Wandering Scholar (Review)",
        zone: "crossroads",
        x: 18.0,
        y: 4.9,
        role: "archivist",
        questId: null,
        preferredSystems: ["general"],
        questionCount: 0,
        colors: { cloak: "#2c4c6b", trim: "#67d8d0", skin: "#e6c6a8", hood: "#1e3750" },
        appearance: {
          style: "scholar",
          hair: "#2b201c",
          hairStyle: "curly",
          headwear: "none",
          glasses: "round",
          scarf: "#67d8d0",
          prop: "tome",
          build: "slim",
          expression: "eager"
        },
        personality: {
          trait: "📚 Excitable Bookworm",
          idleQuips: [
            "Ooh! Cross-referenced AND color-coded!",
            "A tricky card is a rare collector's gem!",
            "Wait—where did I put my bookmark?"
          ],
          questionIntros: [
            "*pushes up spectacles* Ooh, ooh! This card is one of my absolute favorites—take a look!",
            "Flipping to tab 4B! Let's see if we can cross this gem off the review ledger forever!",
            "Aha! Found the sticky note! Ready to give this concept another victorious pass?"
          ],
          correctLines: [
            "YES!! *scribbles furiously* Crossed off in gold ink! What a comeback!",
            "Oh, magnificent recall! My librarian heart is doing cartwheels!",
            "Checked, stamped, and MASTERED! That deserves a fresh bookmark!"
          ],
          wrongLines: [
            "Ooh, stubborn little footnote! No problem at all—I'll put a shiny turquoise tab on it so we nail it next round!",
            "Totally fine! Spaced repetition is literally how legends are made. Keeping this one warm in my satchel!"
          ]
        },
        greeting:
          "Oh! Hello!! *drops three scrolls and catches two* I'm Mael! Every time a tricky card slips past you anywhere on the island, I scoop it up, alphabetize it, and save it so you can conquer it cleanly!",
        afterDone:
          "WHOA—your review ledger is completely spotless!! Every tab cleared! Go explore, and toss any sneaky cards my way later!"
      }
    ],

    osseon: [
      {
        id: "npc_mason_orin",
        name: "Stonemason Orin",
        title: "Keeper of the Pale Bridge",
        zone: "osseon",
        x: 7.4,
        y: 8.8,
        role: "villager",
        questId: "quest_osseon_arch",
        preferredSystems: ["skeletal", "muscular"],
        questionCount: 2,
        colors: { cloak: "#5c574d", trim: "#e6dcc8", skin: "#d4ae8a", hood: "#444038" },
        appearance: {
          style: "mason",
          hair: "#7a6e65",
          hairStyle: "short",
          headwear: "bandana",
          beard: "braided",
          eyebrows: "bushy",
          prop: "mallet",
          build: "broad",
          expression: "gruff"
        },
        personality: {
          trait: "🪨 Gruff Softie",
          idleQuips: [
            "Solid bones, solid bridges. Hmph!",
            "Good posture, kid. Keep it up.",
            "Granite takes patience—so does study."
          ],
          questionIntros: [
            "Hmph. Plant your boots and square your shoulders—let's test your load-bearing facts.",
            "Chisel's sharp, mortar's wet. Show me if this keystone holds up...",
            "No shortcuts on stone OR anatomy. Walk me through this one, kid."
          ],
          correctLines: [
            "HA! Solid as bedrock! ...Not that I'm bragging about you or anything. Good work.",
            "Now THAT'S a load-bearing answer! Clean strike, kid!",
            "Hmph—not a single crack in that recall. Proud of ya."
          ],
          wrongLines: [
            "Bah, chipped a corner—happens to every apprentice! Dust it off and we'll square the block next time.",
            "Little wobbly on that joint, eh? Good thing we caught it before laying the arch! Keep swinging."
          ]
        },
        greeting:
          "Hmph! Look who braved the ridge wind. Name's Orin. Limestone arches and living skeletons obey the same law—get one keystone wrong and the whole bridge groans! Lend me a sharp brain on these cards, kid.",
        repeatGreeting:
          "Back for more heavy lifting, eh? Good grit! Still got plenty of stone tablets left to inspect up here on the Ridge.",
        rewardText:
          "HA! That bridge could hold a mammoth now! Here—take this Hint Elixir (+1 Hint). Don't tell Lyra I gave you the good flask.",
        afterDone:
          "Every arch on Osseon Ridge stands proud because of you, kid. Go show that Shrine Guardian what you're made of!"
      },
      {
        id: "npc_scribe_lyra",
        name: "Bone-Scribe Lyra",
        title: "Chisel Archivist",
        zone: "osseon",
        x: 16.6,
        y: 8.8,
        role: "villager",
        questId: "quest_osseon_scribe",
        preferredSystems: ["muscular", "skeletal"],
        questionCount: 2,
        colors: { cloak: "#7a4434", trim: "#f5d393", skin: "#e8c8ad", hood: "#592f23" },
        appearance: {
          style: "scribe",
          hair: "#1e1a24",
          hairStyle: "ponytail",
          headwear: "hairpin",
          prop: "quill",
          inkSmudge: true,
          build: "slim",
          expression: "dramatic"
        },
        personality: {
          trait: "🪶 Dramatic Perfectionist",
          idleQuips: [
            "Exquisite symmetry! Pure poetry!",
            "Mind the ink—history is watching!",
            "Ah, my favorite muse returns!"
          ],
          questionIntros: [
            "*flourishes golden quill* Observe the drama! The elegance! Now unveil this card's secret...",
            "Do NOT rush art, darling—read every syllable of this tablet with flair!",
            "Ah, a divine anatomical flourish awaits us! Pray, illuminate this entry..."
          ],
          correctLines: [
            "BRAVO!! *chef's kiss* Utter perfection—I am inscribing your triumph in gold leaf!",
            "Magnifique!! Every syllable landed like a symphony! Truly inspired!",
            "Oh, SWOON—that precision! Orin could never appreciate such refined recall!"
          ],
          wrongLines: [
            "*gasps dramatically* A mere smudge on the vellum! We shall blot it with grace and triumph on the encore!",
            "Ah, tragedy—yet every masterpiece requires a second draft! Mael shall guard this sketch for you."
          ]
        },
        greeting:
          "Oh, thank goodness—someone with taste! Orin thinks everything is just rocks and hammers, when anatomy is PURE SCULPTURE and LEVERAGE! Come, darling—let us decipher these tablets together with style.",
        repeatGreeting:
          "An encore?! Oh, I simply ADORE your dedication! My golden quill is freshly dipped—let us master more tablets!",
        rewardText:
          "Exquisite! Simply breathtaking!! Accept this Hint Elixir (+1 Hint)—worthy of a grand scholar!",
        afterDone:
          "Your Codex reads like high poetry now, darling. Every chisel mark on the Ridge applauds you!"
      },
      {
        id: "npc_shrine_osseon",
        name: "Guardian of Structure",
        title: "Osseon Shrine Trial",
        zone: "osseon",
        x: 12,
        y: 3.3,
        role: "guardian",
        sealId: "seal_structure",
        sealName: "Seal of Structure",
        questId: "main_seals",
        preferredSystems: ["skeletal", "muscular"],
        questionCount: 3,
        colors: { cloak: "#c7bfb0", trim: "#f5d782", skin: "#2b303a", hood: "#8f887a" },
        appearance: {
          style: "guardian_structure",
          headwear: "bone_helm",
          prop: "rune_shield",
          hover: true,
          build: "tall",
          aura: "#f5d782"
        },
        personality: {
          trait: "🦴 Stoic & Honorable",
          idleQuips: [
            "Stand firm. Prove your foundation.",
            "Only true form endures the gale."
          ],
          questionIntros: [
            "Hold your stance, seeker. Let the stone weigh your knowledge...",
            "Steel and marrow alike are tested under pressure. Answer truly...",
            "My shield yields only to unshakable certainty. Speak."
          ],
          correctLines: [
            "A clean, resolute strike! My arcane shield fractures under your precision.",
            "Unwavering. You honor the discipline of Osseon Ridge.",
            "Well struck, challenger. Your foundation holds firm!"
          ],
          wrongLines: [
            "The shield absorbs the blow—yet there is no dishonor in testing your footing. Return sharper.",
            "A slight tremor in your stance. Study the Codex and strike anew."
          ]
        },
        greeting:
          "Halt, seeker of form. I am the Guardian of Structure. Step upon the pale stone and prove your mastery of Osseon Ridge!",
        rewardText:
          "My shield bows before your mastery! You have claimed the SEAL OF STRUCTURE—pale golden light sweeps across Osseon Ridge!",
        afterDone:
          "I salute you, Master of Structure. Carry the steadiness of Osseon to the remaining shrines."
      }
    ],

    cardia: [
      {
        id: "npc_harbormaster_corvus",
        name: "Harbormaster Corvus",
        title: "Keeper of the Sluice",
        zone: "cardia",
        x: 6.3,
        y: 5.2,
        role: "villager",
        questId: "quest_cardia_tide",
        preferredSystems: ["circulatory", "respiratory"],
        questionCount: 2,
        colors: { cloak: "#7a2634", trim: "#f0a06c", skin: "#cfa784", hood: "#591b25" },
        appearance: {
          style: "captain",
          hair: "#3d3c42",
          hairStyle: "short",
          headwear: "tricorn",
          beard: "scruffy",
          eyepatch: true,
          prop: "spyglass",
          build: "broad",
          expression: "smirk"
        },
        personality: {
          trait: "⚓ Boisterous Sea Captain",
          idleQuips: [
            "Ahoy! High tide in the aorta!",
            "Steady on the helm, scholar!",
            "Har! Fair winds and open valves!"
          ],
          questionIntros: [
            "Ahoy! Eye to the spyglass, matey—tell me how these currents run!",
            "Batten the hatches! Here comes a rolling swell of a question...",
            "Har! Let's see if you've got sea legs for this harbor entry!"
          ],
          correctLines: [
            "HAR!! Dead on course! Full steam ahead through the valves!",
            "By the crimson tides, THAT'S the spirit! You navigate like an admiral!",
            "Splendid seamanship, matey! Not a single backflow on your watch!"
          ],
          wrongLines: [
            "Whoa there—clipped a sandbar! No harm done, matey; chart it in Mael's logbook and sail right over it next tide!",
            "Har, stormy waters on that one! Even old Corvus drops an anchor now and then."
          ]
        },
        greeting:
          "AHOY there, scholar! Welcome to Cardia Harbor! The crimson sluice locks have lost their rhythm and the boats are bobbing sideways. Help an old sea dog crack these harbor riddles and get the tide pumping again!",
        repeatGreeting:
          "HAR! Back on deck so soon?! Grab a rope, matey—we've still got fresh harbor cards waiting for a steady hand!",
        rewardText:
          "LISTEN TO THAT LUB-DUB!! The canals are roaring back to life! Take +1 Hint Elixir—finest ration in the port!",
        afterDone:
          "Fair winds and booming tides, matey! March east across the boardwalk and give the Guardian of Flow a proper salute!"
      },
      {
        id: "npc_pulse_talia",
        name: "Pulse-Keeper Talia",
        title: "Harbor Medic",
        zone: "cardia",
        x: 5.5,
        y: 10.5,
        role: "villager",
        questId: "quest_cardia_breath",
        preferredSystems: ["respiratory", "circulatory"],
        questionCount: 2,
        colors: { cloak: "#2d5d73", trim: "#9fd8f0", skin: "#9e6b4a", hood: "#1f4252" },
        appearance: {
          style: "medic",
          hair: "#211613",
          hairStyle: "braid",
          headwear: "headband",
          prop: "stethoscope",
          expression: "gentle"
        },
        personality: {
          trait: "🩺 Calm & Encouraging",
          idleQuips: [
            "Deep breath in... and slow exhale.",
            "Vitals looking strong today!",
            "Take your time—clarity beats rush."
          ],
          questionIntros: [
            "Take an easy breath—there's no rush at all. Let's look over this clinical note together...",
            "Steady pulse, clear mind. Walk me through what you remember here...",
            "You're doing wonderfully. Let's check the next reading on my clipboard..."
          ],
          correctLines: [
            "Textbook precision—clear, calm, and confident! Your study vitals are 10/10.",
            "Beautifully recalled! You made that look effortless.",
            "Spot-on! Every patient in Cardia Harbor would trust you in a heartbeat."
          ],
          wrongLines: [
            "That's completely okay—take a breath and notice the key detail. Next time you see this card, it'll click right away.",
            "Good effort! Catching tricky spots now is the healthiest way to study. We've logged it gently for review."
          ]
        },
        greeting:
          "Hello there—catching your breath after crossing the bridge? I'm Talia, the harbor medic. Corvus makes enough noise for three ships, so let's take a calm, steady look at a few study cards together.",
        repeatGreeting:
          "Welcome back! Feeling rested and sharp? I have another calm round of cards ready whenever you are.",
        rewardText:
          "Clear lungs and a steady rhythm! Here is +1 Hint Elixir—keep pacing yourself, you're doing amazingly.",
        afterDone:
          "The whole harbor is breathing easier thanks to you. Stop by my clinic anytime you need a breather!"
      },
      {
        id: "npc_shrine_cardia",
        name: "Guardian of Flow",
        title: "Cardia Shrine Trial",
        zone: "cardia",
        x: 18.5,
        y: 4.5,
        role: "guardian",
        sealId: "seal_flow",
        sealName: "Seal of Flow",
        questId: "main_seals",
        preferredSystems: ["circulatory", "respiratory"],
        questionCount: 3,
        colors: { cloak: "#a82d40", trim: "#ffd27a", skin: "#2b1620", hood: "#781d2c" },
        appearance: {
          style: "guardian_flow",
          headwear: "coral_crown",
          prop: "trident",
          hover: true,
          build: "tall",
          aura: "#ff7a8a"
        },
        personality: {
          trait: "❤️ Fierce & Passionate",
          idleQuips: [
            "Feel the beat! Never let the current stall!",
            "Bring me rhythm and fire, challenger!"
          ],
          questionIntros: [
            "Can you feel the pulse rising?! Match its cadence and answer!",
            "Like blood rushing through living vessels—strike with conviction!",
            "The tide surges! Show me the fire of your knowledge!"
          ],
          correctLines: [
            "YES!! What momentum! My crimson barrier trembles before your surge!",
            "Electric rhythm!! You flow through these trials like a roaring river!",
            "Magnificent pulse! Keep that unstoppable streak alive!"
          ],
          wrongLines: [
            "A brief eddy in the current—breathe deep, feel the beat, and surge right back!",
            "The tide pushes back! Regroup and return with twice the fire!"
          ]
        },
        greeting:
          "Step onto the tidal altar, challenger! I am the Guardian of Flow—show me the rhythm and fire of your Cardia mastery!",
        rewardText:
          "UNSTOPPABLE!! You have claimed the SEAL OF FLOW! Crimson warmth surges across the harbor, melting the fog away!",
        afterDone:
          "The Seal of Flow beats proudly within your Codex! Carry that unstoppable pulse onward!"
      }
    ],

    synapse: [
      {
        id: "npc_seer_nyx",
        name: "Seer Nyx",
        title: "Listener of the Roots",
        zone: "synapse",
        x: 15.2,
        y: 10.6,
        role: "villager",
        questId: "quest_synapse_mist",
        preferredSystems: ["nervous", "general"],
        questionCount: 2,
        colors: { cloak: "#205963", trim: "#67f0e6", skin: "#dfd0dc", hood: "#143d45" },
        appearance: {
          style: "seer",
          hair: "#c5d9f5",
          hairStyle: "long_flowing",
          headwear: "moon_veil",
          thirdEye: "#67f7ff",
          prop: "orb",
          hover: true,
          expression: "mysterious",
          aura: "#67f7ff"
        },
        personality: {
          trait: "🔮 Cryptic & Playful",
          idleQuips: [
            "Ooh... I heard a synapse sparkle...",
            "The moss already whispered your name.",
            "Mmm—such a deliciously curious mind!"
          ],
          questionIntros: [
            "*orb flickers cyan* Ooh, look inside the glow—your neurons already know this whisper...",
            "Shhh... hear that tingle in the glowing roots? Tell me what signal just fired...",
            "Hehe, let's peek behind the twilight veil! What lurks inside this card?"
          ],
          correctLines: [
            "Ooh!! *giggles as orb flares* Pure starlight! Your synapses just lit up the whole forest!",
            "Aha! Just as the moss foretold—razor-sharp mind you've got there!",
            "ZAP! Instant transmission! Not even twilight fog can hide an answer from you!"
          ],
          wrongLines: [
            "Mmm—static on the line! Hehe, don't worry, the pathway gets twice as strong once we rewire it!",
            "A sneaky shadow slipped past the orb! Let Mael hold its echo until it shines bright."
          ]
        },
        greeting:
          "Ooh—hello, bright spark! I felt your footsteps tingling through the glowing moss three minutes ago. I'm Nyx. Care to tune a few electric whispers with me and wake up the Hollow?",
        repeatGreeting:
          "Hehe, drawn back to the glowing roots already? My crystal orb is humming with more cards—let's light them up!",
        rewardText:
          "Ooh, look at the canopy glow!! Take this shimmering Hint Elixir (+1 Hint)—crafted from pure twilight Dew!",
        afterDone:
          "Listen closely... every glowing root in Synapse Hollow hums your name now. Hehe!"
      },
      {
        id: "npc_whisper_stone",
        name: "Whispering Runestone",
        title: "Ancient Inscribed Relic",
        zone: "synapse",
        x: 7.5,
        y: 11.8,
        role: "relic",
        questId: "quest_synapse_rune",
        preferredSystems: ["nervous", "general"],
        questionCount: 2,
        colors: { cloak: "#274759", trim: "#7cf7ff", skin: "#7cf7ff", hood: "#1a3340" },
        greeting:
          "Faint cyan glyphs stir beneath your lantern glow, echoing passages from your own study notes...",
        rewardText:
          "The Runestone hums with ancient memory! You gained +1 Hint Elixir.",
        afterDone:
          "The Runestone shines softly in peace, its inscription forever recorded in your Codex."
      },
      {
        id: "npc_shrine_synapse",
        name: "Guardian of Signal",
        title: "Synapse Shrine Trial",
        zone: "synapse",
        x: 11.5,
        y: 3.3,
        role: "guardian",
        sealId: "seal_signal",
        sealName: "Seal of Signal",
        questId: "main_seals",
        preferredSystems: ["nervous", "general"],
        questionCount: 3,
        colors: { cloak: "#29858c", trim: "#a8fff8", skin: "#12242e", hood: "#195c63" },
        appearance: {
          style: "guardian_signal",
          headwear: "lightning_crown",
          prop: "spark_orb",
          hover: true,
          build: "tall",
          aura: "#7cf7ff"
        },
        personality: {
          trait: "⚡ Analytical & Electric",
          idleQuips: [
            "Synapses primed. Ready to fire?",
            "Clarity at the speed of thought!"
          ],
          questionIntros: [
            "Circuit open. Transmit the exact answer without hesitation...",
            "Action potential rising! Prove the speed and clarity of your recall...",
            "Evaluating neural precision. Decode this passage now!"
          ],
          correctLines: [
            "CRISP! Instantaneous conduction—my energy barrier cracks wide open!",
            "Optimal signal! Zero latency, total accuracy!",
            "Brilliant discharge! Your mastery illuminates the Sanctum!"
          ],
          wrongLines: [
            "Signal attenuated—recalibrate and re-fire. Precision comes with every rep.",
            "Minor interference detected. Review the trace and strike cleanly next cycle."
          ]
        },
        greeting:
          "Welcome to the Sanctum of Signal, scholar. I am the Guardian of Signal—let us test the speed and clarity of your mind!",
        rewardText:
          "TOTAL CONDUCTION!! You have claimed the SEAL OF SIGNAL! Pure cyan starlight pierces the canopy of Synapse Hollow!",
        afterDone:
          "The Seal of Signal resonates at peak clarity. Return to Elder Veyra once all three Seals shine!"
      }
    ],

    // ================= SECRET SANCTUARY NPC =================
    sanctuary: [
      {
        id: "npc_starlight_oracle",
        name: "Oracle Celestia",
        title: "Keeper of the Starlight Sanctuary",
        zone: "sanctuary",
        x: 12,
        y: 8.6,
        role: "lectern",
        questId: null,
        preferredSystems: ["general"],
        questionCount: 0,
        colors: { cloak: "#3f2e75", trim: "#ffe58a", skin: "#f0d9c5", hood: "#271b52" },
        appearance: {
          style: "oracle",
          hair: "#f7f4ff",
          hairStyle: "long_flowing",
          headwear: "star_halo",
          prop: "astrolabe",
          hover: true,
          expression: "serene",
          aura: "#ffe58a"
        },
        personality: {
          trait: "✨ Serene & Dreamy",
          idleQuips: [
            "Every mastered card lights a new star...",
            "Welcome home, luminary.",
            "The constellations sing your progress."
          ],
          questionIntros: [
            "Gaze into the astrolabe, luminary... let this constellation reveal its meaning.",
            "Beneath the quiet starlight, every detail becomes effortless to recall...",
            "A shimmering star-card drifts into your hands..."
          ],
          correctLines: [
            "Sublime... another star ignites across the Sanctuary dome!",
            "Graceful and luminous—true mastery wears you effortlessly.",
            "The cosmos applauds your clarity!"
          ],
          wrongLines: [
            "Even distant stars flicker before blazing bright. Let this card rest gently until its turn.",
            "Peace, luminary—every glimpse brings the constellation into sharper focus."
          ]
        },
        greeting:
          "Welcome beneath the quiet stars, luminary. Only truly devoted scholars discover this hidden garden. Shall we polish a starlit batch of cards together?",
        rewardText:
          "Your mastery shines brighter than the constellations!",
        afterDone:
          "Return beneath the starlight whenever you wish to sharpen your Codex."
      }
    ],

    // ================= INDOOR COTTAGE NPCS & STUDY LECTERNS =================
    house_apothecary: [
      {
        id: "npc_indoor_apothecary_tome",
        name: "Alchemist's Study Tome",
        title: "Glowing Indoor Ledger",
        zone: "house_apothecary",
        x: 9.5,
        y: 6.8,
        role: "relic",
        questId: null,
        preferredSystems: ["general", "circulatory", "respiratory"],
        questionCount: 2,
        colors: { cloak: "#2c6b5a", trim: "#ffe199", skin: "#ffe199", hood: "#1f4f42" },
        greeting:
          "Warm candlelight dances across Soren's open study ledger. Answer two questions from its pages to brew a bonus Hint Elixir!",
        rewardText:
          "A golden vial shimmers beside the hearth—you gained +1 Hint Elixir!",
        afterDone:
          "Soren's ledger rests peacefully open on the rug, its diagrams freshly annotated."
      },
      {
        id: "npc_shopkeeper_pip",
        name: "Merchant Pip",
        title: "Cloaks, Hats, Pets & Trophy Shop",
        zone: "house_apothecary",
        x: 14.5,
        y: 6.8,
        role: "shop",
        questId: null,
        preferredSystems: ["general"],
        questionCount: 0,
        colors: { cloak: "#944278", trim: "#ffd970", skin: "#f0d3b8", hood: "#6e2c58" },
        appearance: {
          style: "merchant",
          hair: "#f2c14e",
          hairStyle: "swoop",
          headwear: "feathered_beret",
          prop: "coin_pouch",
          cheeks: true,
          build: "petite",
          expression: "grin"
        },
        personality: {
          trait: "🪙 Fast-Talking Showman",
          idleQuips: [
            "Fresh cloaks! Fluffy pets! Step right up!",
            "Got coins jingling in your pocket?",
            "You'd look ICONIC in a wizard hat!"
          ]
        },
        greeting:
          "WELCOME, superstar!! Trade those shiny Gold Coins you've earned for velvet cloaks, jaunty hats, floating pet buddies, and Trophy Hall showstoppers!",
        afterDone:
          "Ooh, looking FABULOUS, pal! Come strut back whenever you've got more coins!"
      }
    ],

    house_archivist: [
      {
        id: "npc_indoor_study_lectern",
        name: "Endless Study Lectern",
        title: "Unlimited Deck & Anki Practice",
        zone: "house_archivist",
        x: 9.5,
        y: 6.8,
        role: "lectern",
        questId: null,
        preferredSystems: ["general"],
        questionCount: 0,
        colors: { cloak: "#4a3b6b", trim: "#57d9d2", skin: "#57d9d2", hood: "#352852" },
        greeting:
          "The Enchanted Lectern flips to a fresh batch of cards from your active study deck. Ready to practice?",
        rewardText:
          "Excellent study session! Return to the Lectern anytime to keep practicing.",
        afterDone:
          "The Lectern hums softly, ready whenever you want another round of flashcards!"
      },
      {
        id: "npc_lightning_podium",
        name: "Lightning Trial Podium",
        title: "60-Second Speed Study Challenge",
        zone: "house_archivist",
        x: 14.5,
        y: 6.8,
        role: "lightning",
        questId: null,
        preferredSystems: ["general"],
        questionCount: 0,
        colors: { cloak: "#7a4d12", trim: "#ffdd57", skin: "#ffdd57", hood: "#523208" },
        greeting:
          "Crackling golden sparks dance over the Lightning Podium! Race a 60-second clock to master as many cards as you can and beat your high score.",
        rewardText:
          "Electric speed! Your high score is etched into the Trophy Hall.",
        afterDone:
          "Touch the podium anytime for another 60-second Lightning Trial!"
      }
    ],

    house_osseon_west: [
      {
        id: "npc_indoor_apprentice_kael",
        name: "Apprentice Kael",
        title: "Junior Stonemason",
        zone: "house_osseon_west",
        x: 12,
        y: 6.8,
        role: "villager",
        questId: null,
        preferredSystems: ["skeletal", "muscular"],
        questionCount: 2,
        colors: { cloak: "#78624b", trim: "#f0cfa0", skin: "#e6c3a1", hood: "#594736" },
        appearance: {
          style: "apprentice",
          hair: "#6b3e26",
          hairStyle: "spiky",
          headwear: "cap",
          prop: "chisel",
          freckles: true,
          cheeks: true,
          build: "petite",
          expression: "excited"
        },
        personality: {
          trait: "🔨 Eager & Clumsy",
          idleQuips: [
            "Whoops—dropped my chisel again!",
            "Whoa, you're the legendary scholar?!",
            "Master Orin says I'm almost ready!"
          ],
          questionIntros: [
            "Ooh, ooh—I stared at this one for twenty minutes! Can you show me how it works?!",
            "*nearly knocks over inkpot* Caught it! Okay, check out this tricky card Master Orin gave me...",
            "Whoa, you're seriously good at this! Help me crack this next one too?"
          ],
          correctLines: [
            "WHOA!! No way—you nailed it in two seconds!! Teach me your ways!!",
            "OH!! NOW it clicks!! Haha, you make this look SO easy!",
            "BOOM!! Master Orin's jaw is gonna hit the floor when I tell him!"
          ],
          wrongLines: [
            "Hey, don't feel bad—that one totally stumped me too! We'll conquer it together next round!",
            "Whoa, sneaky question, right?! At least now neither of us will fall for it again!"
          ]
        },
        greeting:
          "WHOA—hi!! Come in out of the freezing wind! *accidentally kicks a pebble across the rug* I'm Kael, Master Orin's apprentice! He left me a stack of anatomy cards and I'm totally stuck—wanna study them together?!",
        repeatGreeting:
          "YES!! You're back!! I made hot cocoa by the fireplace—wanna tackle another batch of Ridge cards with me?!",
        rewardText:
          "OH MAN, that makes TOTAL sense now!! Here—take my spare Hint Elixir (+1 Hint), you're the best!!",
        afterDone:
          "Thanks a million for hanging out in the workshop! Warm up by the hearth anytime you like!"
      }
    ],

    house_osseon_east: [
      {
        id: "npc_indoor_bone_codex",
        name: "Illuminated Bone Codex",
        title: "Scriptorium Pedestal",
        zone: "house_osseon_east",
        x: 12,
        y: 6.8,
        role: "relic",
        questId: null,
        preferredSystems: ["muscular", "skeletal"],
        questionCount: 2,
        colors: { cloak: "#7a533c", trim: "#ffd27a", skin: "#ffd27a", hood: "#5c3d2b" },
        greeting:
          "Golden ink rises from Lyra's prized Bone Codex, forming two anatomical riddles above the rug...",
        rewardText:
          "The illuminated pages gleam! You gained +1 Hint Elixir for your travels.",
        afterDone:
          "Every page of the Scriptorium's Bone Codex shines clearly now."
      }
    ],

    house_cardia_north: [
      {
        id: "npc_indoor_navigator_mira",
        name: "Navigator Mira",
        title: "Harbor Cartographer",
        zone: "house_cardia_north",
        x: 12,
        y: 6.8,
        role: "villager",
        questId: null,
        preferredSystems: ["circulatory", "respiratory"],
        questionCount: 2,
        colors: { cloak: "#354b75", trim: "#f2b872", skin: "#e8c4a6", hood: "#233352" },
        appearance: {
          style: "navigator",
          hair: "#9e3b24",
          hairStyle: "bob",
          headwear: "goggles",
          scarf: "#f2b872",
          prop: "compass",
          expression: "confident"
        },
        personality: {
          trait: "🧭 Sharp Adventurer",
          idleQuips: [
            "Three degrees starboard—aha, found it!",
            "No uncharted waters on my watch!",
            "Compass says adventure is East!"
          ],
          questionIntros: [
            "*taps brass compass* Bearings locked! Let's verify this coordinate on the chart...",
            "Quick check, explorer—which route does this anatomical current follow?",
            "Chart's spread wide on the table! Plot the exact answer for me..."
          ],
          correctLines: [
            "TRUE NORTH!! Pinpoint accuracy—charted and verified!",
            "Bullseye! You've got an explorer's instinct for detail!",
            "Logged in crimson ink! That route is crystal clear now!"
          ],
          wrongLines: [
            "Just a few degrees off-bearing! Good thing we double-checked—mark that buoy for the next voyage!",
            "Tricky shoal right there! Now it's on your radar—you'll breeze past it next time."
          ]
        },
        greeting:
          "Hey there, explorer—pull up a stool! *flips brass goggles onto her forehead* I'm Mira, chief cartographer of Cardia Harbor. Corvus shouts directions, I draw the maps that actually work! Help me verify a few entries?",
        repeatGreeting:
          "Compass pointing straight back to the Chart House, eh? Love it! Got fresh coordinates ready to plot!",
        rewardText:
          "Smooth sailing and razor-sharp bearings! Take +1 Hint Elixir for the harbor crossing!",
        afterDone:
          "Every channel on my map is accurate down to the last capillary thanks to you!"
      }
    ],

    house_cardia_south: [
      {
        id: "npc_indoor_clinic_casebook",
        name: "Clinic Casebook",
        title: "Talia's Medical Folio",
        zone: "house_cardia_south",
        x: 12,
        y: 6.8,
        role: "relic",
        questId: null,
        preferredSystems: ["respiratory", "circulatory"],
        questionCount: 2,
        colors: { cloak: "#2d5d73", trim: "#9fd8f0", skin: "#9fd8f0", hood: "#1f4252" },
        greeting:
          "Talia's open medical casebook rests by the fireplace. Review two clinical cards inside to earn a fresh Hint Elixir.",
        rewardText:
          "Clear notes and steady vitals! You gained +1 Hint Elixir.",
        afterDone:
          "The Harbor Clinic casebook is neatly updated and glowing softly."
      }
    ]
  };

  const QUEST_DEFS = [
    {
      id: "main_seals",
      title: "Restore the Veiled Corpus",
      type: "Main Quest",
      zone: "All Realms",
      description:
        "Speak with Elder Veyra in Crossroads Haven to receive the Lantern of Clarity, then earn the 3 Seals of Mastery from Osseon Ridge (North), Cardia Harbor (East), and Synapse Hollow (West)."
    },
    {
      id: "quest_apothecary",
      title: "Elixir of Clarity",
      type: "Side Quest",
      zone: "Crossroads Haven",
      description: "Assist Apothecary Soren with two anatomy entries to earn Hint Elixirs."
    },
    {
      id: "quest_osseon_arch",
      title: "The Fractured Arch",
      type: "Side Quest",
      zone: "Osseon Ridge",
      description: "Help Stonemason Orin verify two structural anatomy questions."
    },
    {
      id: "quest_osseon_scribe",
      title: "Tablets of Leverage",
      type: "Side Quest",
      zone: "Osseon Ridge",
      description: "Decipher two musculoskeletal tablets with Bone-Scribe Lyra."
    },
    {
      id: "quest_cardia_tide",
      title: "The Stalled Tide",
      type: "Side Quest",
      zone: "Cardia Harbor",
      description: "Help Harbormaster Corvus restore rhythm to the harbor sluice locks."
    },
    {
      id: "quest_cardia_breath",
      title: "Breath of the Harbor",
      type: "Side Quest",
      zone: "Cardia Harbor",
      description: "Verify two respiratory & circulatory passages with Pulse-Keeper Talia."
    },
    {
      id: "quest_synapse_mist",
      title: "Signals in the Mist",
      type: "Side Quest",
      zone: "Synapse Hollow",
      description: "Answer Seer Nyx's two nervous-system riddles to brighten the forest roots."
    },
    {
      id: "quest_synapse_rune",
      title: "The Whispering Runestone",
      type: "Side Quest",
      zone: "Synapse Hollow",
      description: "Uncover and decipher the glowing Runestone hidden in southern Synapse Hollow."
    }
  ];

  const REALM_ORDER = ["forest", "bubblegum", "ocean"];

  const MAP_THEMES = {
    forest: {
      id: "forest",
      name: "Forest",
      emoji: "🌲",
      unlockOrder: 1,
      unlockSummary: "Starting Realm",
      tagline: "Sunlit lime meadows, dark-roofed cottages & emerald bubble trees",
      ground: { base: "#c8ff6e", alt: "#bff762", grassTuft: "rgba(42, 168, 72, 0.22)" },
      path: { fill: "#cfd8df", edge: "#bcc7d0", pebble: "#e1e8ed" },
      shrine: { fill: "#dce3e8", border: "rgba(85, 102, 114, 0.22)" },
      bridge: { fill: "#9b7653", plank: "#7d5d3f", highlight: "rgba(255, 240, 210, 0.22)" },
      water: { fill: "#4fb9c8", ripple: "rgba(225, 255, 255, 0.45)" },
      rock: { fill: "#8c9499", top: "#a9b1b6", bottom: "#6d757a" },
      pillar: { fill: "#b0b8bd", cap: "#cdd5da" },
      house: {
        frontWall: "#7e7e7e",
        backWall: "#a6a6a6",
        frontRoof: "#432c00",
        backRoof: "#5f513e",
        door: "#3d2508",
        windowGlow: "#ffe680"
      },
      tree: {
        trunk: "#432200",
        leaves: [
          "rgba(15, 196, 108, 0.54)",
          "rgba(32, 212, 120, 0.48)",
          "rgba(10, 174, 94, 0.50)"
        ]
      },
      lantern: { bulb: "#ffe27a", glow: "rgba(255, 232, 128, 0.36)" },
      obelisk: { body: "#6b737a", core: "#ffe066", glow: "rgba(255, 224, 102, 0.42)" },
      flora: { color: "rgba(24, 190, 108, 0.55)", glow: "rgba(110, 245, 170, 0.28)" },
      moteColor: "rgba(255, 252, 190, 0.72)",
      backdropEffect: "forest-dapple",
      tint: "rgba(35, 90, 40, 0.06)",
      fogColor: "rgba(235, 255, 190, 0.16)",
      warpLabel: "#2a4718",
      warpBg: "rgba(255, 255, 255, 0.78)"
    },

    bubblegum: {
      id: "bubblegum",
      name: "Bubblegum Sky",
      emoji: "☁️",
      unlockOrder: 2,
      unlockSummary: "Master 33% of your deck or claim 1 Seal",
      tagline: "Pastel pink skies, drifting magenta clouds & violet-roofed cottages",
      ground: { base: "#eca8f9", alt: "#e79ff5", grassTuft: "rgba(255, 105, 205, 0.25)" },
      path: { fill: "#cfd7df", edge: "#bec7d2", pebble: "#e5ebf0" },
      shrine: { fill: "#e4d8f2", border: "rgba(140, 82, 255, 0.22)" },
      bridge: { fill: "#b38cd9", plank: "#946bc2", highlight: "rgba(255, 235, 255, 0.28)" },
      water: { fill: "#ff88d6", ripple: "rgba(255, 235, 250, 0.55)" },
      rock: { fill: "#b596d4", top: "#cbb0e8", bottom: "#9474b5" },
      pillar: { fill: "#c9b5e6", cap: "#dfd2f5" },
      house: {
        frontWall: "#a6a6a6",
        backWall: "#9494a0",
        frontRoof: "#8a50ff",
        backRoof: "#9f6eff",
        door: "#5e36b5",
        windowGlow: "#fff0b3"
      },
      tree: {
        trunk: "#7c56a6",
        leaves: [
          "rgba(255, 105, 205, 0.52)",
          "rgba(155, 102, 255, 0.44)",
          "rgba(255, 148, 224, 0.54)"
        ]
      },
      lantern: { bulb: "#fff2a8", glow: "rgba(255, 220, 255, 0.42)" },
      obelisk: { body: "#8c74b0", core: "#ff7de0", glow: "rgba(255, 125, 224, 0.45)" },
      flora: { color: "rgba(145, 90, 255, 0.52)", glow: "rgba(255, 140, 230, 0.32)" },
      moteColor: "rgba(255, 240, 255, 0.78)",
      backdropEffect: "bubblegum-clouds",
      tint: "rgba(120, 45, 140, 0.05)",
      fogColor: "rgba(255, 170, 235, 0.2)",
      warpLabel: "#4a1f73",
      warpBg: "rgba(255, 245, 255, 0.8)"
    },

    ocean: {
      id: "ocean",
      name: "Water Ocean",
      emoji: "🌊",
      unlockOrder: 3,
      unlockSummary: "Master 66% of your deck or claim 2 Seals",
      tagline: "Cobalt blue waters, rising translucent bubbles & pastel-pink cottages",
      ground: { base: "#5175ff", alt: "#4b6ef7", grassTuft: "rgba(205, 226, 255, 0.18)" },
      path: { fill: "#cfd7df", edge: "#bcc6d0", pebble: "#e4ebf0" },
      shrine: { fill: "#d5e0f0", border: "rgba(65, 102, 205, 0.22)" },
      bridge: { fill: "#7d96c4", plank: "#647db0", highlight: "rgba(225, 240, 255, 0.28)" },
      water: { fill: "#3656d6", ripple: "rgba(205, 230, 255, 0.52)" },
      rock: { fill: "#7a91c2", top: "#9cb0db", bottom: "#5c73a6" },
      pillar: { fill: "#a8bbe0", cap: "#cad8f2" },
      house: {
        frontWall: "#a6a6a6",
        backWall: "#b8afb3",
        frontRoof: "#e49ef7",
        backRoof: "#edc0f9",
        door: "#6a5580",
        windowGlow: "#fff4b8"
      },
      tree: {
        trunk: "#3b52ad",
        leaves: [
          "rgba(204, 222, 242, 0.54)",
          "rgba(170, 212, 255, 0.46)",
          "rgba(232, 178, 250, 0.45)"
        ]
      },
      lantern: { bulb: "#d8f6ff", glow: "rgba(195, 238, 255, 0.46)" },
      obelisk: { body: "#6d84b8", core: "#f0b5ff", glow: "rgba(225, 180, 255, 0.48)" },
      flora: { color: "rgba(210, 232, 255, 0.62)", glow: "rgba(180, 225, 255, 0.35)" },
      moteColor: "rgba(220, 238, 255, 0.78)",
      backdropEffect: "ocean-bubbles",
      tint: "rgba(20, 40, 120, 0.06)",
      fogColor: "rgba(195, 220, 255, 0.16)",
      warpLabel: "#1c2f7a",
      warpBg: "rgba(240, 246, 255, 0.82)"
    }
  };

  // ================= HIDDEN TREASURE CHESTS =================
  const CHESTS_BY_ZONE = {
    crossroads: [
      { id: "chest_crossroads_sw", x: 2.5, y: 14.5, coins: 35, hints: 1, label: "Mossy Meadow Chest" },
      { id: "chest_crossroads_ne", x: 21.5, y: 5.5, coins: 35, hints: 0, label: "Lantern Glade Chest" }
    ],
    osseon: [
      { id: "chest_osseon_nw", x: 2.5, y: 9.5, coins: 40, hints: 1, label: "Pale Arch Chest" }
    ],
    cardia: [
      { id: "chest_cardia_se", x: 21.5, y: 13.5, coins: 40, hints: 1, label: "Harbor Tide Chest" }
    ],
    synapse: [
      { id: "chest_synapse_sw", x: 3.5, y: 13.5, coins: 45, hints: 1, label: "Bioluminescent Chest" }
    ],
    house_osseon_west: [
      { id: "chest_house_mason", x: 16.5, y: 8.5, coins: 40, hints: 0, label: "Mason's Strongbox" }
    ],
    house_cardia_north: [
      { id: "chest_house_chart", x: 8.5, y: 8.5, coins: 40, hints: 0, label: "Captain's Sea Chest" }
    ],
    sanctuary: [
      { id: "chest_sanctuary_legend", x: 12.0, y: 11.5, coins: 100, hints: 2, label: "Starlight Grand Chest", legendary: true }
    ]
  };

  // ================= COSMETIC, PET & TROPHY HALL SHOP CATALOG =================
  const SHOP_ITEMS = {
    cloaks: [
      { id: "emerald", name: "Emerald Traveler", cost: 0, cloak: "#266e53", hood: "#1c543f", trim: "#e6b85c", icon: "🧥" },
      { id: "violet", name: "Royal Violet", cost: 40, cloak: "#6d44b8", hood: "#4c2b8a", trim: "#f2c9ff", icon: "🟣" },
      { id: "bubblegum", name: "Bubblegum Rose", cost: 50, cloak: "#e85ca9", hood: "#bf3984", trim: "#fff0b3", icon: "🌸" },
      { id: "ocean", name: "Ocean Cobalt", cost: 50, cloak: "#2f68d6", hood: "#1f489e", trim: "#9ef2ff", icon: "🌊" },
      { id: "suncloak", name: "Golden Suncloak", cost: 80, cloak: "#d49a2a", hood: "#9c6c14", trim: "#fff5c0", icon: "☀️" },
      { id: "starlight", name: "Midnight Starlight", cost: 100, cloak: "#232a5c", hood: "#14193d", trim: "#67f5ff", icon: "✨" }
    ],
    hats: [
      { id: "hood", name: "Traveler's Hood", cost: 0, icon: "🧢", desc: "Classic explorer hood" },
      { id: "beret", name: "Scholar's Beret", cost: 45, icon: "🎓", desc: "Velvet anatomical academy cap" },
      { id: "flowers", name: "Flower Crown", cost: 60, icon: "🌼", desc: "Woven meadow blossoms" },
      { id: "wizard", name: "Arcane Wizard Hat", cost: 75, icon: "🧙", desc: "Pointed starlit brim" },
      { id: "laurel", name: "Golden Laurel Crown", cost: 120, icon: "👑", desc: "Radiant wreath of mastery" }
    ],
    pets: [
      { id: "none", name: "No Companion", cost: 0, icon: "—", desc: "Explore solo" },
      { id: "firefly", name: "Forest Firefly", cost: 60, icon: "🪲", desc: "Warm glowing firefly that flutters behind you" },
      { id: "cloud", name: "Bubblegum Sprite", cost: 75, icon: "☁️", desc: "Rosy cotton-candy cloud with sparkle eyes" },
      { id: "jellyfish", name: "Mini Jellyfish", cost: 75, icon: "🪼", desc: "Translucent pastel jellyfish drifting along" },
      { id: "owl", name: "Starlight Owl", cost: 110, icon: "🦉", desc: "Tiny golden-eyed owl gliding over your shoulder" }
    ],
    decor: [
      { id: "skeleton_stand", name: "Skeleton Display", cost: 65, icon: "🦴", desc: "Articulated skeleton model in your Trophy Hall" },
      { id: "heart_orrery", name: "Heart Orrery", cost: 85, icon: "❤️", desc: "Glowing spinning circulatory model in your Trophy Hall" },
      { id: "golden_telescope", name: "Starlight Telescope", cost: 95, icon: "🔭", desc: "Brass observatory scope in your Trophy Hall" },
      { id: "starlit_hearth", name: "Starlit Hearth", cost: 110, icon: "🔥", desc: "Enchanted turquoise flames in your Trophy Hall fireplace" }
    ]
  };

  const FAST_TRAVEL_SPAWNS = {
    crossroads: { x: 12, y: 11.4, dir: "up" },
    osseon: { x: 12, y: 12.2, dir: "up" },
    cardia: { x: 3.5, y: 7.5, dir: "right" },
    synapse: { x: 19.5, y: 7.5, dir: "left" },
    sanctuary: { x: 12, y: 2.6, dir: "down" }
  };

  window.AnatomyWorld.WorldData = {
    TILE_SIZE,
    MAP_COLS,
    MAP_ROWS,
    SOLID_TILES,
    ZONES,
    NPCS_BY_ZONE,
    CHESTS_BY_ZONE,
    SHOP_ITEMS,
    FAST_TRAVEL_SPAWNS,
    QUEST_DEFS,
    REALM_ORDER,
    MAP_THEMES
  };
})();

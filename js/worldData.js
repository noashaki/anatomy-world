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
        greeting:
          "Welcome, traveler. Mist has swallowed the Veiled Corpus since the Great Codex shattered. Answer one inscribed riddle to prove your sight, and I shall entrust you with the Lantern of Clarity.",
        rewardText:
          "You received the Lantern of Clarity! Press [L] to brighten the mist, and use hints during encounters. Journey North to Osseon Ridge, East to Cardia Harbor, and West to Synapse Hollow to reclaim all three Seals of Mastery.",
        afterDone:
          "The three Seals await in Osseon Ridge (North), Cardia Harbor (East), and Synapse Hollow (West). Return to me once all three shine in your HUD!",
        victorySpeech:
          "By the restored Codex! All three Seals resonate as one—the fog lifts across the Veiled Corpus, and your anatomical mastery illuminates every village!"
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
        colors: { cloak: "#2c6b5a", trim: "#a8e0c5", skin: "#d9b796", hood: "#1f4f42" },
        greeting:
          "The fog leaves our villagers weary and confused. Help me verify two entries from my anatomy ledger, and I'll brew fresh Hint Elixirs for your journey.",
        rewardText:
          "Splendid work! You gained +2 Hint Elixirs to help with the shrines ahead.",
        afterDone:
          "Stop by anytime you run low on Hint Elixirs—I'll always top up your Lantern Hints for the road ahead!"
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
        colors: { cloak: "#2c4c6b", trim: "#67d8d0", skin: "#e2c2a3", hood: "#1e3750" },
        greeting:
          "I gather every fragment that slipped through your fingers. Whenever a riddle stumps you anywhere on the island, come speak with me to review and master it.",
        afterDone:
          "Your review ledger is spotless for now! Explore the villages and shrines, and return if any tricky concept needs another pass."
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
        colors: { cloak: "#6b6559", trim: "#e6dcc8", skin: "#d4ae8a", hood: "#4f4a41" },
        greeting:
          "The limestone arches of Osseon Ridge mirror the living skeleton. Answer two structural riddles so I can seal the cracked bridge piers!",
        rewardText:
          "The bridge holds firm! Take this Hint Elixir (+1 Hint) and seek the Guardian of Structure atop the northern shrine.",
        afterDone:
          "Every pillar along the Ridge stands taller thanks to your knowledge. The Shrine Guardian waits just north of here."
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
        colors: { cloak: "#7a533c", trim: "#f0cfa0", skin: "#e4c5a8", hood: "#5c3d2b" },
        greeting:
          "Bones alone cannot move without tension and leverage. Decipher these two tablets of bone and muscle with me.",
        rewardText:
          "The tablets glow with forgotten ink! You gained +1 Hint Elixir for your Codex journey.",
        afterDone:
          "Your Codex notes match the carvings of Osseon Ridge word for word."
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
        greeting:
          "Halt, seeker of form. Before the Seal of Structure is yours, endure three trials of framework and motion.",
        rewardText:
          "You have claimed the SEAL OF STRUCTURE! A wave of pale golden light pushes back the fog over Osseon Ridge.",
        afterDone:
          "The Seal of Structure shines in your keeping. Carry its steadiness to the other shrines."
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
        greeting:
          "The crimson locks of Cardia Harbor have lost their rhythm. Answer two questions of current and pressure to restart the tide.",
        rewardText:
          "Hear that steady pulse? The canals flow again! Take +1 Hint Elixir before facing the Shrine of Flow across the boardwalk.",
        afterDone:
          "The harbor lanterns burn bright and steady. Cross east across the boardwalk to challenge the Guardian of Flow."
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
        colors: { cloak: "#2d5d73", trim: "#9fd8f0", skin: "#e0bfa1", hood: "#1f4252" },
        greeting:
          "Flow means nothing without the breath that fills it. Help me test two passages on oxygen and circulation.",
        rewardText:
          "Clear lungs and steady rhythm! You received +1 Hint Elixir for the harbor shrine.",
        afterDone:
          "Every boat in Cardia Harbor breathes easier now."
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
        greeting:
          "Approach the tidal altar, traveler. Answer three trials of circulation and breath to claim the Seal of Flow.",
        rewardText:
          "You have claimed the SEAL OF FLOW! Crimson warmth ripples across the harbor, dissolving the chill mist.",
        afterDone:
          "The Seal of Flow pulses within your Codex. May your path stay unobstructed."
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
        colors: { cloak: "#205963", trim: "#67f0e6", skin: "#d9c2b2", hood: "#143d45" },
        greeting:
          "Signals dart beneath the moss like lightning in fog. Answer two riddles of mind and nerve to illuminate the Hollow.",
        rewardText:
          "The bioluminescent roots flare brighter! Take +1 Hint Elixir and walk north to the Sanctum of Signal.",
        afterDone:
          "Listen closely—every root in Synapse Hollow hums in harmony now."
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
        greeting:
          "You have reached the Sanctum of Signal. Pass three trials of nerve and thought to earn the Seal of Signal.",
        rewardText:
          "You have claimed the SEAL OF SIGNAL! Pure cyan starlight pierces the canopy of Synapse Hollow.",
        afterDone:
          "The Seal of Signal resonates clearly. Return to Elder Veyra once all three Seals are yours."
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
        greeting:
          "Welcome to the Starlight Sanctuary, radiant scholar! Ready for an advanced starlight study batch?",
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
        colors: { cloak: "#944278", trim: "#ffd970", skin: "#ebd0b5", hood: "#6e2c58" },
        greeting:
          "Step right up! Trade the Gold Coins you earn from mastering flashcards for new cloaks, hats, floating pet companions, and Trophy Hall upgrades!",
        afterDone:
          "Looking sharp, scholar! Come back whenever you have more coins to spend."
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
        colors: { cloak: "#6b5a4a", trim: "#f0cfa0", skin: "#e0be9c", hood: "#4f4135" },
        greeting:
          "Oh—welcome in out of the ridge wind! Master Orin left me two tricky anatomy questions to study. Want to solve them together?",
        rewardText:
          "That makes total sense now! Here, take my spare Hint Elixir (+1 Hint)!",
        afterDone:
          "Thanks for stopping by the workshop! Stay warm by the hearth as long as you like."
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
        colors: { cloak: "#354b75", trim: "#f2b872", skin: "#e6c3a5", hood: "#233352" },
        greeting:
          "Come in, traveler! I'm mapping the harbor's crimson currents. Help me double-check two entries from my deck?",
        rewardText:
          "Smooth sailing! Take +1 Hint Elixir to guide you across the harbor boardwalk.",
        afterDone:
          "My charts are accurate down to the last capillary thanks to your help!"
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
(function () {
  window.AnatomyWorld = window.AnatomyWorld || {};

  const TILE_SIZE = 40;
  const MAP_COLS = 24;
  const MAP_ROWS = 16;

  // Solid tile characters that block movement
  const SOLID_TILES = new Set(["w", "t", "r", "h", "R", "d", "l", "o", "g", "i"]);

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
        "tttttttttttttttttttttttt"
      ],
      warps: [
        { x: 11, y: 0, w: 3, h: 1, targetZone: "osseon", targetX: 12, targetY: 13.8, dir: "up" },
        { x: 23, y: 7, w: 1, h: 2, targetZone: "cardia", targetX: 1.4, targetY: 7.5, dir: "right" },
        { x: 0, y: 7, w: 1, h: 2, targetZone: "synapse", targetX: 22.4, targetY: 7.5, dir: "left" }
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
        { x: 11, y: 15, w: 3, h: 1, targetZone: "crossroads", targetX: 12, targetY: 1.5, dir: "down" }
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
        "t..l..p.ww.bb.ww.ssss..t",
        "t.....p.wwbbbbww..bb...t",
        "t..l..ppppbbbbbbbbbb.l.t",
        "ppppppppppbbbbbbbbbb...t",
        "ppppppppppbbbbbbbbbb...t",
        "t..l..ppppbbbbww..bb.l.t",
        "t.....p.wwbbbbww..pp...t",
        "t..RRRR.ww.bb.ww..pp...t",
        "t..hhhh.ww.l..ww..pp.l.t",
        "t..hdhh.wwwwwwww..pp...t",
        "t..l....wwwwwwww.......t",
        "ttttttttwwwwwwwwtttttttt"
      ],
      warps: [
        { x: 0, y: 7, w: 1, h: 2, targetZone: "crossroads", targetX: 22.2, targetY: 7.5, dir: "left" }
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
        x: 5.5,
        y: 4.5,
        role: "healer",
        questId: "quest_apothecary",
        preferredSystems: ["general", "respiratory", "circulatory"],
        questionCount: 2,
        colors: { cloak: "#2c6b5a", trim: "#a8e0c5", skin: "#d9b796", hood: "#1f4f42" },
        greeting:
          "The fog leaves our villagers weary and confused. Help me verify two entries from my anatomy ledger, and I'll brew Hint Elixirs and restore your Vitality Hearts.",
        rewardText:
          "Splendid work! Your Vitality Hearts are fully restored, and you gained +2 Hint Elixirs for the shrines ahead.",
        afterDone:
          "Rest a moment by my lantern—your Vitality Hearts have been restored to full strength. Return anytime you grow weary!"
      },
      {
        id: "npc_archivist_mael",
        name: "Archivist Mael",
        title: "Wandering Scholar (Review)",
        zone: "crossroads",
        x: 18.5,
        y: 4.5,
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
        x: 6.2,
        y: 8.5,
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
        x: 17.8,
        y: 8.5,
        role: "villager",
        questId: "quest_osseon_scribe",
        preferredSystems: ["muscular", "skeletal"],
        questionCount: 2,
        colors: { cloak: "#7a533c", trim: "#f0cfa0", skin: "#e4c5a8", hood: "#5c3d2b" },
        greeting:
          "Bones alone cannot move without tension and leverage. Decipher these two tablets of bone and muscle with me.",
        rewardText:
          "The tablets glow with forgotten ink! You feel steadier (+1 Vitality Heart restored & +1 Hint).",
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
        x: 5.5,
        y: 5.0,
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
          "Clear lungs and steady rhythm! Your Vitality Hearts are mended and you received +1 Hint Elixir.",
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
          "The Runestone hums with ancient memory! Your Vitality Hearts are restored and you gained +1 Hint Elixir.",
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
      description: "Assist Apothecary Soren with two anatomy entries to earn Hint Elixirs and healing."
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

  const MAP_THEMES = {
    forest: {
      id: "forest",
      name: "Forest",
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

  window.AnatomyWorld.WorldData = {
    TILE_SIZE,
    MAP_COLS,
    MAP_ROWS,
    SOLID_TILES,
    ZONES,
    NPCS_BY_ZONE,
    QUEST_DEFS,
    MAP_THEMES
  };
})();
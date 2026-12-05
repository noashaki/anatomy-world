(function () {
  window.AnatomyWorld = window.AnatomyWorld || {};

  const SYSTEM_META = {
    skeletal: {
      id: "skeletal",
      name: "Skeletal System",
      region: "osseon",
      color: "#e6dcc8",
      keywords: [
        "bone", "bones", "skull", "cranium", "femur", "tibia", "fibula", "humerus",
        "radius", "ulna", "vertebra", "vertebrae", "spine", "spinal column", "rib",
        "ribs", "sternum", "pelvis", "clavicle", "scapula", "patella", "joint",
        "cartilage", "ligament", "marrow", "osteoblast", "osteoclast", "osteocyte",
        "skeletal", "skeleton", "axial", "appendicular", "synovial", "periosteum",
        "mandible", "maxilla", "sacrum", "coccyx", "phalanges", "carpals", "tarsals"
      ]
    },
    circulatory: {
      id: "circulatory",
      name: "Circulatory System",
      region: "cardia",
      color: "#d95b66",
      keywords: [
        "heart", "aorta", "artery", "arteries", "vein", "veins", "capillary",
        "capillaries", "ventricle", "atrium", "atria", "valve", "mitral", "bicuspid",
        "tricuspid", "pulmonary", "systemic", "blood", "plasma", "erythrocyte",
        "leukocyte", "platelet", "hemoglobin", "coronary", "vena cava", "cardiac",
        "myocardium", "pericardium", "endocardium", "pacemaker", "sa node", "av node",
        "systole", "diastole", "pulse", "circulation", "circulatory", "lymph"
      ]
    },
    nervous: {
      id: "nervous",
      name: "Nervous System & Mind",
      region: "synapse",
      color: "#57d9d2",
      keywords: [
        "brain", "neuron", "neurons", "nerve", "nerves", "axon", "dendrite",
        "synapse", "myelin", "neurotransmitter", "cerebrum", "cerebellum", "brainstem",
        "medulla", "pons", "midbrain", "thalamus", "hypothalamus", "hippocampus",
        "amygdala", "cortex", "lobe", "frontal", "parietal", "temporal", "occipital",
        "spinal cord", "cranial", "vagus", "sciatic", "reflex", "autonomic",
        "sympathetic", "parasympathetic", "central nervous", "peripheral nervous",
        "action potential", "glial", "astrocyte", "schwann", "meninges", "csf",
        "mental health", "mental illness", "mental disorder", "cognition", "psychological",
        "psychiatric", "anxiety", "depressive", "depression", "dsm", "serotonin", "dopamine"
      ]
    },
    respiratory: {
      id: "respiratory",
      name: "Respiratory System",
      region: "cardia",
      color: "#8ab8d9",
      keywords: [
        "lung", "lungs", "alveoli", "alveolus", "trachea", "bronchi", "bronchus",
        "bronchiole", "diaphragm", "larynx", "pharynx", "epiglottis", "pleura",
        "respiration", "respiratory", "oxygen", "carbon dioxide", "gas exchange",
        "inhalation", "exhalation", "nasal", "sinus", "surfactant", "vocal cords"
      ]
    },
    muscular: {
      id: "muscular",
      name: "Muscular System",
      region: "osseon",
      color: "#c9855a",
      keywords: [
        "muscle", "muscles", "muscular", "tendon", "tendons", "sarcomere", "actin",
        "myosin", "biceps", "triceps", "quadriceps", "hamstring", "deltoid",
        "pectoralis", "latissimus", "gluteus", "gastrocnemius", "trapezius",
        "flexion", "extension", "abduction", "adduction", "contraction", "fascia",
        "striated", "smooth muscle", "skeletal muscle", "origin", "insertion",
        "neuromuscular", "rotator cuff", "sternocleidomastoid", "rectus abdominis"
      ]
    },
    general: {
      id: "general",
      name: "General Anatomy",
      region: "crossroads",
      color: "#d4a657",
      keywords: [
        "anatomy", "anterior", "posterior", "superior", "inferior", "medial",
        "lateral", "proximal", "distal", "sagittal", "coronal", "transverse",
        "homeostasis", "tissue", "epithelial", "connective", "organ", "cell",
        "liver", "kidney", "nephron", "stomach", "intestine", "pancreas", "spleen",
        "endocrine", "hormone", "pituitary", "thyroid", "adrenal", "skin",
        "epidermis", "dermis", "integumentary", "digestive", "urinary", "renal"
      ]
    }
  };

  const ANATOMY_TERMS_POOL = {
    skeletal: [
      "Femur", "Sternum", "Clavicle", "Scapula", "Patella", "Tibia", "Humerus",
      "Periosteum", "Osteoblasts", "Osteoclasts", "Synovial membrane", "Vertebral column",
      "Cervical vertebrae", "Axial skeleton", "Appendicular skeleton", "Red bone marrow"
    ],
    circulatory: [
      "Left ventricle", "Right atrium", "Aorta", "Pulmonary artery", "Mitral valve",
      "Tricuspid valve", "Sinoatrial (SA) node", "Superior vena cava", "Capillaries",
      "Myocardium", "Pericardium", "Hemoglobin", "Coronary arteries", "Pulmonary veins"
    ],
    nervous: [
      "Cerebellum", "Medulla oblongata", "Hippocampus", "Hypothalamus", "Myelin sheath",
      "Synaptic cleft", "Occipital lobe", "Frontal lobe", "Vagus nerve", "Axon",
      "Dendrites", "Thalamus", "Autonomic nervous system", "Corpus callosum"
    ],
    respiratory: [
      "Alveoli", "Diaphragm", "Trachea", "Epiglottis", "Bronchioles", "Pleura",
      "Larynx", "Pharynx", "Pulmonary surfactant", "Intercostal muscles"
    ],
    muscular: [
      "Sarcomere", "Actin and myosin", "Tendons", "Biceps brachii", "Quadriceps femoris",
      "Deltoid", "Gastrocnemius", "Trapezius", "Smooth muscle", "Cardiac muscle"
    ],
    general: [
      "Proximal", "Distal", "Medial", "Lateral", "Sagittal plane", "Coronal plane",
      "Epithelial tissue", "Connective tissue", "Nephron", "Homeostasis", "Epidermis",
      "Pancreas", "Pituitary gland", "Liver"
    ]
  };

  const FALLBACK_QUESTIONS = [
    {
      id: "fb-gen-1",
      topic: "Anatomical Planes",
      system: "general",
      difficulty: "novice",
      npcIntro: "The obelisk was split cleanly into left and right halves by an unseen blade. Tell me, traveler...",
      prompt: "Which anatomical plane divides the human body into left and right portions?",
      options: ["Sagittal plane", "Coronal (frontal) plane", "Transverse plane", "Oblique plane"],
      correctIndex: 0,
      hint: "Think of an arrow traveling front-to-back, separating left from right.",
      explanation: "The sagittal plane runs vertically from front to back, dividing the body into left and right sections (midsagittal divides it into equal halves).",
      sourceSnippet: "Built-in Anatomy Codex: Planes & Directional Terms",
      fromUserNotes: false
    },
    {
      id: "fb-gen-2",
      topic: "Directional Terms",
      system: "general",
      difficulty: "novice",
      npcIntro: "Our maps speak in directions of the body, not compass roses. Answer this to earn my tonic...",
      prompt: "In anatomical terminology, what does the term 'proximal' describe?",
      options: [
        "Closer to the point of attachment or trunk",
        "Farther from the midline of the body",
        "Toward the back surface of the body",
        "Closer to the surface of the skin"
      ],
      correctIndex: 0,
      hint: "Compare the shoulder to the wrist—the shoulder is proximal, the wrist is distal.",
      explanation: "Proximal refers to a structure situated closer to the trunk or point of limb attachment, whereas distal means farther away.",
      sourceSnippet: "Built-in Anatomy Codex: Directional Terminology",
      fromUserNotes: false
    },
    {
      id: "fb-gen-3",
      topic: "Renal Filtration",
      system: "general",
      difficulty: "adept",
      npcIntro: "Even pure spring water turns bitter if the filter stones crack. What is the body's hidden filter?",
      prompt: "What is the basic structural and functional filtering unit of the kidney?",
      options: ["Nephron", "Alveolus", "Hepatocyte", "Osteon"],
      correctIndex: 0,
      hint: "Its name comes from the Greek word for kidney, 'nephros'.",
      explanation: "Each kidney contains roughly one million nephrons, which filter blood plasma, reabsorb needed solutes, and produce urine.",
      sourceSnippet: "Built-in Anatomy Codex: Renal System",
      fromUserNotes: false
    },
    {
      id: "fb-gen-4",
      topic: "Endocrine Master Gland",
      system: "general",
      difficulty: "adept",
      npcIntro: "A tiny lantern hangs beneath the brain, commanding distant glands through silent messengers...",
      prompt: "Which gland is often called the 'master gland' because its hormones regulate other endocrine glands?",
      options: ["Pituitary gland", "Thyroid gland", "Adrenal medulla", "Pineal gland"],
      correctIndex: 0,
      hint: "It sits right below the hypothalamus in the sella turcica of the sphenoid bone.",
      explanation: "The pituitary gland (hypophysis) secretes tropic hormones that control the thyroid, adrenal cortex, and gonads under hypothalamic oversight.",
      sourceSnippet: "Built-in Anatomy Codex: Endocrine System",
      fromUserNotes: false
    },
    {
      id: "fb-skel-1",
      topic: "Longest Bone",
      system: "skeletal",
      difficulty: "novice",
      npcIntro: "Every archway needs a keystone pillar strong enough to carry a giant's weight...",
      prompt: "Which bone is the longest and strongest bone in the human body?",
      options: ["Femur", "Tibia", "Humerus", "Pelvis"],
      correctIndex: 0,
      hint: "It forms the skeletal support of the thigh.",
      explanation: "The femur (thigh bone) is the longest, heaviest, and strongest bone in the human body, transferring weight from the hip to the knee.",
      sourceSnippet: "Built-in Anatomy Codex: Appendicular Skeleton",
      fromUserNotes: false
    },
    {
      id: "fb-skel-2",
      topic: "Bone-Building Cells",
      system: "skeletal",
      difficulty: "adept",
      npcIntro: "Stone crumbles unless masons continually lay new mortar. Which living masons build bone matrix?",
      prompt: "Which specialized bone cells are responsible for synthesizing and depositing new bone matrix?",
      options: ["Osteoblasts", "Osteoclasts", "Chondrocytes", "Erythrocytes"],
      correctIndex: 0,
      hint: "Remember: 'B' for Build.",
      explanation: "Osteoblasts build new bone tissue by secreting collagen and minerals, whereas osteoclasts resorb (break down) bone tissue.",
      sourceSnippet: "Built-in Anatomy Codex: Bone Remodeling",
      fromUserNotes: false
    },
    {
      id: "fb-skel-3",
      topic: "Axial Skeleton",
      system: "skeletal",
      difficulty: "novice",
      npcIntro: "The Ridge divides its ancient carvings into the central core and the outer limbs...",
      prompt: "Which group of structures belongs exclusively to the axial skeleton?",
      options: [
        "Skull, vertebral column, and thoracic cage",
        "Clavicle, scapula, and humerus",
        "Pelvic girdle, femur, and tibia",
        "Carpals, metacarpals, and phalanges"
      ],
      correctIndex: 0,
      hint: "Think of the central vertical axis protecting the brain, spinal cord, heart, and lungs.",
      explanation: "The axial skeleton consists of the skull, hyoid, auditory ossicles, vertebral column, sternum, and ribs; limbs and girdles form the appendicular skeleton.",
      sourceSnippet: "Built-in Anatomy Codex: Skeletal Divisions",
      fromUserNotes: false
    },
    {
      id: "fb-skel-4",
      topic: "Cervical Vertebrae",
      system: "skeletal",
      difficulty: "adept",
      npcIntro: "Count the seven pale steps leading up to the crown of the cliff...",
      prompt: "How many cervical vertebrae are found in the neck of a typical human spine?",
      options: ["7", "5", "12", "9"],
      correctIndex: 0,
      hint: "Remember the classic mealtime mnemonic: breakfast at 7, lunch at 12, dinner at 5.",
      explanation: "The human vertebral column typically has 7 cervical (neck), 12 thoracic (chest), and 5 lumbar (lower back) vertebrae.",
      sourceSnippet: "Built-in Anatomy Codex: Vertebral Column",
      fromUserNotes: false
    },
    {
      id: "fb-skel-5",
      topic: "Blood Cell Production",
      system: "skeletal",
      difficulty: "master",
      npcIntro: "Beneath hard white limestone hides a crimson forge. Answer truly to claim the Seal of Structure...",
      prompt: "Where does hematopoiesis (blood cell formation) primarily take place in adults?",
      options: ["Red bone marrow", "Yellow bone marrow", "Articular cartilage", "Compact bone osteons"],
      correctIndex: 0,
      hint: "Its color hints at the blood cells born within flat and spongy bones.",
      explanation: "Red bone marrow—found in spongy bone of the pelvis, sternum, ribs, and vertebrae—produces red blood cells, white blood cells, and platelets.",
      sourceSnippet: "Built-in Anatomy Codex: Bone Marrow Function",
      fromUserNotes: false
    },
    {
      id: "fb-musc-1",
      topic: "Muscle-to-Bone Connection",
      system: "muscular",
      difficulty: "novice",
      npcIntro: "Ropes lash timber beams to stone anchors so the drawbridge can rise...",
      prompt: "What dense fibrous connective tissue attaches skeletal muscle to bone?",
      options: ["Tendon", "Ligament", "Cartilage", "Synovial fluid"],
      correctIndex: 0,
      hint: "Ligaments connect bone to bone; this cord connects muscle to bone.",
      explanation: "Tendons are tough collagenous cords that transmit contractile force from skeletal muscles to bones.",
      sourceSnippet: "Built-in Anatomy Codex: Musculoskeletal Connections",
      fromUserNotes: false
    },
    {
      id: "fb-musc-2",
      topic: "Contractile Unit",
      system: "muscular",
      difficulty: "master",
      npcIntro: "Even the mightiest pull begins inside microscopic repeating chambers...",
      prompt: "What is the basic functional contractile unit of a striated muscle fiber?",
      options: ["Sarcomere", "Motor unit", "Sarcolemma", "Myoglobin"],
      correctIndex: 0,
      hint: "It lies between two Z-discs and contains overlapping actin and myosin filaments.",
      explanation: "The sarcomere is the repeating contractile unit of myofibrils where thin actin and thick myosin filaments slide past each other.",
      sourceSnippet: "Built-in Anatomy Codex: Sliding Filament Theory",
      fromUserNotes: false
    },
    {
      id: "fb-circ-1",
      topic: "Systemic Pumping Chamber",
      system: "circulatory",
      difficulty: "novice",
      npcIntro: "Four lock chambers keep Cardia Harbor alive, yet one wall is built thickest to drive the great tide...",
      prompt: "Which chamber of the heart has the thickest muscular wall to pump oxygenated blood to the entire body?",
      options: ["Left ventricle", "Right ventricle", "Left atrium", "Right atrium"],
      correctIndex: 0,
      hint: "It pushes blood directly into the aorta against high systemic resistance.",
      explanation: "The left ventricle has the thickest myocardium because it must generate enough pressure to propel blood through the entire systemic circulation.",
      sourceSnippet: "Built-in Anatomy Codex: Chambers of the Heart",
      fromUserNotes: false
    },
    {
      id: "fb-circ-2",
      topic: "Natural Pacemaker",
      system: "circulatory",
      difficulty: "adept",
      npcIntro: "A steady bell tolls inside the harbor wall, setting the tempo for every vessel...",
      prompt: "Which structure acts as the natural pacemaker that initiates each normal heartbeat?",
      options: [
        "Sinoatrial (SA) node",
        "Atrioventricular (AV) node",
        "Purkinje fibers",
        "Bundle of His"
      ],
      correctIndex: 0,
      hint: "It sits in the upper wall of the right atrium and fires first.",
      explanation: "The sinoatrial (SA) node in the right atrium spontaneously generates electrical impulses that set the heart's normal sinus rhythm.",
      sourceSnippet: "Built-in Anatomy Codex: Cardiac Conduction",
      fromUserNotes: false
    },
    {
      id: "fb-circ-3",
      topic: "Mitral Valve Location",
      system: "circulatory",
      difficulty: "adept",
      npcIntro: "A twin-leaved sluice gate prevents the harbor's high tide from surging backward...",
      prompt: "Between which two chambers is the mitral (bicuspid) valve located?",
      options: [
        "Left atrium and left ventricle",
        "Right atrium and right ventricle",
        "Left ventricle and aorta",
        "Right ventricle and pulmonary trunk"
      ],
      correctIndex: 0,
      hint: "The tricuspid valve guards the right side; the bicuspid (mitral) valve guards the left.",
      explanation: "The mitral (bicuspid) valve is the left atrioventricular valve, preventing backflow from the left ventricle into the left atrium during systole.",
      sourceSnippet: "Built-in Anatomy Codex: Heart Valves",
      fromUserNotes: false
    },
    {
      id: "fb-circ-4",
      topic: "Pulmonary Artery Exception",
      system: "circulatory",
      difficulty: "master",
      npcIntro: "Travelers assume every outbound canal carries bright red water, yet one vessel defies that rule...",
      prompt: "What makes the pulmonary artery unusual compared to almost all other arteries in the adult body?",
      options: [
        "It carries deoxygenated blood away from the heart to the lungs",
        "It carries blood toward the heart rather than away",
        "It contains valves along its entire length like a vein",
        "It exchanges gases directly across a single-cell wall"
      ],
      correctIndex: 0,
      hint: "Arteries are defined by direction (away from the heart), not oxygen content.",
      explanation: "The pulmonary artery carries deoxygenated blood from the right ventricle to the lungs for oxygenation, whereas pulmonary veins return oxygenated blood.",
      sourceSnippet: "Built-in Anatomy Codex: Pulmonary Circulation",
      fromUserNotes: false
    },
    {
      id: "fb-resp-1",
      topic: "Gas Exchange Sites",
      system: "respiratory",
      difficulty: "novice",
      npcIntro: "Mist gathers in millions of delicate glass sacs where air meets the crimson current...",
      prompt: "In which microscopic lung structures does oxygen diffuse into the blood and carbon dioxide diffuse out?",
      options: ["Alveoli", "Bronchi", "Tracheal rings", "Pleural cavities"],
      correctIndex: 0,
      hint: "They resemble tiny clusters of grapes wrapped in pulmonary capillaries.",
      explanation: "Alveoli are thin-walled microscopic air sacs surrounded by capillary networks that provide an enormous surface area for gas exchange.",
      sourceSnippet: "Built-in Anatomy Codex: Respiratory Gas Exchange",
      fromUserNotes: false
    },
    {
      id: "fb-resp-2",
      topic: "Primary Muscle of Breathing",
      system: "respiratory",
      difficulty: "adept",
      npcIntro: "A great dome rises and flattens beneath the ribs like the bellows of an ancient forge...",
      prompt: "What happens to the diaphragm during normal quiet inhalation?",
      options: [
        "It contracts and flattens downward, increasing thoracic volume",
        "It relaxes and arches upward, compressing the lungs",
        "It seals the trachea to trap oxygen inside the bronchi",
        "It shifts laterally to expand the abdominal wall only"
      ],
      correctIndex: 0,
      hint: "Expanding chest volume lowers air pressure inside the lungs, drawing air in.",
      explanation: "During inhalation, the dome-shaped diaphragm contracts and moves downward, expanding thoracic volume and creating negative pressure that draws air in.",
      sourceSnippet: "Built-in Anatomy Codex: Mechanics of Ventilation",
      fromUserNotes: false
    },
    {
      id: "fb-nerv-1",
      topic: "Balance & Coordination",
      system: "nervous",
      difficulty: "novice",
      npcIntro: "Walk the narrow glowing roots without stumbling, and name the keeper of poise...",
      prompt: "Which region of the brain primarily coordinates voluntary movement, posture, and balance?",
      options: ["Cerebellum", "Occipital lobe", "Amygdala", "Pituitary gland"],
      correctIndex: 0,
      hint: "Its name literally means 'little brain', nestled at the back beneath the cerebrum.",
      explanation: "The cerebellum fine-tunes motor commands, maintaining balance, posture, and smooth, coordinated voluntary movements.",
      sourceSnippet: "Built-in Anatomy Codex: Brain Regions",
      fromUserNotes: false
    },
    {
      id: "fb-nerv-2",
      topic: "Myelin Sheath Function",
      system: "nervous",
      difficulty: "novice",
      npcIntro: "The forest's silver roots flash faster where pale moss wraps tightly around them...",
      prompt: "What is the primary role of the myelin sheath surrounding many axons?",
      options: [
        "Insulating the axon to greatly increase action potential conduction speed",
        "Synthesizing neurotransmitters inside the synaptic cleft",
        "Filtering blood plasma to form cerebrospinal fluid",
        "Anchoring skeletal muscle tendons to the spinal cord"
      ],
      correctIndex: 0,
      hint: "It enables 'saltatory conduction', letting electrical impulses leap between nodes.",
      explanation: "The myelin sheath insulates axons so nerve impulses jump rapidly between nodes of Ranvier, dramatically accelerating signal transmission.",
      sourceSnippet: "Built-in Anatomy Codex: Neuron Structure",
      fromUserNotes: false
    },
    {
      id: "fb-nerv-3",
      topic: "Vital Autonomic Center",
      system: "nervous",
      difficulty: "adept",
      npcIntro: "Even in deepest sleep, an ancient sentinel at the base of the stem keeps heart and breath turning...",
      prompt: "Which part of the brainstem contains vital centers controlling heart rate, blood pressure, and breathing?",
      options: ["Medulla oblongata", "Hippocampus", "Prefrontal cortex", "Basal ganglia"],
      correctIndex: 0,
      hint: "It is the lowest portion of the brainstem, continuous with the spinal cord.",
      explanation: "The medulla oblongata houses the cardiovascular and respiratory control centers essential for involuntary life-sustaining functions.",
      sourceSnippet: "Built-in Anatomy Codex: Brainstem",
      fromUserNotes: false
    },
    {
      id: "fb-nerv-4",
      topic: "Visual Processing",
      system: "nervous",
      difficulty: "adept",
      npcIntro: "You see lanterns ahead of you, yet the sanctuary that decodes light sits at the very back...",
      prompt: "Which lobe of the cerebral cortex is primarily responsible for processing visual information?",
      options: ["Occipital lobe", "Temporal lobe", "Frontal lobe", "Parietal lobe"],
      correctIndex: 0,
      hint: "It lies at the posterior (rear) pole of the cerebrum.",
      explanation: "The occipital lobe contains the primary visual cortex, which receives and interprets visual signals routed from the retinas via the thalamus.",
      sourceSnippet: "Built-in Anatomy Codex: Cerebral Lobes",
      fromUserNotes: false
    },
    {
      id: "fb-nerv-5",
      topic: "Parasympathetic Mainstay",
      system: "nervous",
      difficulty: "master",
      npcIntro: "One wandering messenger descends from the cranium all the way to the heart and gut. Name it to earn the Seal of Signal...",
      prompt: "Which cranial nerve (CN X) provides the majority of parasympathetic innervation to thoracic and abdominal organs?",
      options: ["Vagus nerve", "Optic nerve", "Trigeminal nerve", "Hypoglossal nerve"],
      correctIndex: 0,
      hint: "Its Latin name means 'wandering', reflecting its long path through the body.",
      explanation: "The vagus nerve (cranial nerve X) carries extensive parasympathetic fibers regulating heart rate, digestion, and respiratory reflexes.",
      sourceSnippet: "Built-in Anatomy Codex: Cranial Nerves",
      fromUserNotes: false
    },
    {
      id: "fb-nerv-6",
      topic: "Memory Consolidation",
      system: "nervous",
      difficulty: "master",
      npcIntro: "Every codex page you remember is etched by a seahorse-shaped scribe hidden deep within...",
      prompt: "Which limbic system structure plays a crucial role in consolidating short-term memories into long-term memories?",
      options: ["Hippocampus", "Medulla oblongata", "Cerebellar vermis", "Substantia nigra"],
      correctIndex: 0,
      hint: "Its curved shape resembles a seahorse inside the medial temporal lobe.",
      explanation: "The hippocampus is essential for forming new declarative memories and spatial navigation.",
      sourceSnippet: "Built-in Anatomy Codex: Limbic System",
      fromUserNotes: false
    },
    {
      id: "fb-circ-5",
      topic: "Site of Capillary Exchange",
      system: "circulatory",
      difficulty: "master",
      npcIntro: "Great rivers cannot water a single root until they narrow into threads thin as parchment...",
      prompt: "Why are capillaries uniquely suited for exchanging oxygen, nutrients, and wastes with surrounding tissues?",
      options: [
        "Their walls are a single endothelial cell layer thick, allowing rapid diffusion",
        "They have thick smooth-muscle walls that forcefully inject nutrients",
        "They carry blood at the highest velocity in the circulatory tree",
        "They contain one-way valves that trap oxygen inside red cells"
      ],
      correctIndex: 0,
      hint: "Think about diffusion distance across the vessel wall.",
      explanation: "Capillaries consist of a single thin layer of endothelial cells and a basement membrane, minimizing diffusion distance for rapid exchange.",
      sourceSnippet: "Built-in Anatomy Codex: Microcirculation",
      fromUserNotes: false
    }
  ];

  const SAMPLE_STUDY_NOTES = `# Human Anatomy Study Notes — Exam Review

## Skeletal & Muscular Systems
- Femur: The longest and strongest bone in the human body, located in the thigh and bearing body weight.
- Osteoblasts: Specialized bone-forming cells that synthesize and deposit new mineralized bone matrix.
- Osteoclasts: Large multinucleated cells that break down and resorb old bone tissue during remodeling.
- Periosteum: A dense fibrous membrane covering the outer surface of bones that nourishes bone and anchors tendons.
- Sarcomere: The fundamental contractile unit of striated muscle fibers, bounded by Z-discs and containing actin and myosin filaments.
- Rotator cuff: A group of four shoulder muscles (supraspinatus, infraspinatus, teres minor, subscapularis) that stabilize the glenohumeral joint.

## Circulatory & Respiratory Systems
- Left ventricle: The heart chamber with the thickest myocardium, pumping oxygenated blood into the aorta for systemic circulation.
- Sinoatrial (SA) node: The natural pacemaker in the right atrium that initiates the electrical impulse for each heartbeat.
- Mitral valve: The two-cusp (bicuspid) valve separating the left atrium from the left ventricle to prevent backflow during systole.
- Pulmonary veins: The vessels that return freshly oxygenated blood from the lungs directly into the left atrium.
- Alveoli: Microscopic thin-walled air sacs in the lungs surrounded by capillaries where oxygen and carbon dioxide exchange occurs.
- Diaphragm: The dome-shaped skeletal muscle separating the thoracic and abdominal cavities that contracts and flattens during inhalation.

## Nervous System
- Cerebellum: The posterior brain region responsible for coordinating voluntary movement, posture, and balance.
- Myelin sheath: An insulating lipid layer wrapped around axons that enables rapid saltatory conduction of nerve impulses.
- Hippocampus: A seahorse-shaped structure in the medial temporal lobe essential for consolidating short-term memories into long-term memory.
- Medulla oblongata: The lowest region of the brainstem housing vital autonomic centers for heart rate, blood pressure, and breathing.
- Vagus nerve: Cranial nerve X, the primary wandering nerve carrying parasympathetic signals to the heart, lungs, and digestive tract.
- Hypothalamus: The brain region beneath the thalamus that maintains homeostasis, regulating body temperature, hunger, circadian rhythm, and pituitary hormone release.
`;

  window.AnatomyWorld.SYSTEM_META = SYSTEM_META;
  window.AnatomyWorld.ANATOMY_TERMS_POOL = ANATOMY_TERMS_POOL;
  window.AnatomyWorld.FALLBACK_QUESTIONS = FALLBACK_QUESTIONS;
  window.AnatomyWorld.SAMPLE_STUDY_NOTES = SAMPLE_STUDY_NOTES;
})();

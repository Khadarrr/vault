import type { Hotspot } from "./imperial-crown";

export type TreasuryObject = {
  id: string;
  name: string;
  category: string;
  description: string;
  credit: string;
  source: string;
  model: string;
  height: number;
  casePosition: [number, number, number];
  target: [number, number, number];
  camera: [number, number, number];
  hotspots: Hotspot[];
};

// Featured objects stand on the central dais with their base at this height.
export const daisTop = 0.145;

export const centerpiece: TreasuryObject = {
  id: "crystal-skull",
  name: "The Crystal Skull",
  category: "OBJECT STUDY / CRYSTAL",
  description: "A luminous blue skull. Light moves across its sculpted form as you look closer.",
  credit: "3D model by Vladimir Petkovic / Khronos glTF Sample Assets",
  source: "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ScatteringSkull",
  model: "/models/crystal_skull/ScatteringSkull.glb",
  height: 2.15,
  casePosition: [0, 0, 0],
  target: [0, 1.24, 0],
  camera: [3.8, 2.4, 5.3],
  hotspots: [
    { id: "skull-face", name: "The Face", shortName: "The face", category: "CRYSTAL / FORM", description: "Eye sockets and a finely modeled jaw emerge from the blue surface.", detail: "Sculpted form · Blue crystal finish", position: [0, 1.1, 0.9], camera: [0.8, 1.55, 2.9] },
    { id: "skull-crown", name: "The Cranium", shortName: "The cranium", category: "CRYSTAL / SURFACE", description: "The smooth curve of the cranium catches the chamber's light.", detail: "Sculpted form · Frosted finish", position: [0, 2.05, 0], camera: [-1.7, 2.7, 2.4] },
    { id: "skull-profile", name: "The Profile", shortName: "The profile", category: "CRYSTAL / SILHOUETTE", description: "From the side, the skull's contours and jaw reveal the detail of the model.", detail: "Sculpted form · Profile", position: [0.65, 1.15, 0], camera: [2.6, 1.7, 1.4] },
  ],
};

const lion: TreasuryObject = {
  id: "lion-head",
  name: "The Lion",
  category: "SCULPTURE / CARVED FORM",
  description: "A commanding lion, its flowing mane and watchful face carved in dark, lustrous detail. The guardian of the vault.",
  credit: "3D model by Tina / Poly Haven",
  source: "https://polyhaven.com/a/lion_head",
  model: "/models/lion_head/lion_head_2k.gltf",
  height: 2.6,
  casePosition: [7.05, 0.9, -0.75],
  target: [0, 1.72, 0],
  camera: [0.65, 2.35, 5.2],
  hotspots: [
    { id: "lion-face", name: "The Lion's Gaze", shortName: "The gaze", category: "SCULPTURE / FACE", description: "The eyes, muzzle and brow bring a quiet intensity to the carved face.", detail: "Carved face · Surface detail", position: [0, 1.84, 0.57], camera: [0.7, 2.05, 2.15] },
    { id: "lion-mane", name: "The Flowing Mane", shortName: "The mane", category: "SCULPTURE / CARVING", description: "Deeply worked strands of the mane frame the face and catch the light.", detail: "Carved wood · Flowing form", position: [-0.62, 2.24, 0.3], camera: [-1.7, 2.65, 2.05] },
    { id: "lion-profile", name: "The Profile", shortName: "The profile", category: "SCULPTURE / FORM", description: "From the side, the layered mane gives the sculpture its depth and sweeping silhouette.", detail: "Sculptural form · Profile", position: [0.74, 1.45, 0], camera: [2.4, 1.8, 1.2] },
    { id: "lion-plinth", name: "The Plinth", shortName: "The plinth", category: "SCULPTURE / BASE", description: "A square plinth grounds the dramatic form above it.", detail: "Square plinth · Carved wood", position: [0, 0.29, 0.5], camera: [1.4, 0.9, 2.3] },
  ],
};

const pinnace: TreasuryObject = {
  id: "ship-pinnace",
  name: "The Pinnace",
  category: "MARITIME / SHIP MODEL",
  description: "A weathered sailing ship, from its carved stern to the fine lines of its rigging. An invitation to look closer at a world built in miniature.",
  credit: "3D model by James Ray Cock, Rico Cilliers, Nicolò Zubbini and Yann Kervran / Poly Haven",
  source: "https://polyhaven.com/a/ship_pinnace",
  model: "/models/ship_pinnace/ship_pinnace_1k.gltf",
  height: 2.45,
  casePosition: [6, 0.9, -2.35],
  target: [0, 1.25, 0],
  camera: [5, 2.8, 3.8],
  hotspots: [
    { id: "ship-sails", name: "Sails and Spars", shortName: "Sails & spars", category: "MARITIME / SAILS", description: "Weathered sails hang from the spars, their fabric and seams giving the ship its unmistakable silhouette.", detail: "Fabric · Masts · Spars", position: [0, 1.55, 0.3], camera: [2.4, 2.1, 2.2] },
    { id: "ship-rigging", name: "The Rigging", shortName: "The rigging", category: "MARITIME / RIGGING", description: "A network of lines supports the masts and controls the sails.", detail: "Ropes · Mast · Rigging", position: [0, 2.22, -0.15], camera: [2.1, 2.8, 1.5] },
    { id: "ship-stern", name: "The Stern", shortName: "The stern", category: "MARITIME / ORNAMENT", description: "The raised stern brings together decorative woodwork and the ship's aft structure.", detail: "Wood · Stern ornament", position: [0, 0.72, -1.22], camera: [1.7, 1.3, -2.6] },
    { id: "ship-hull", name: "Hull and Deck", shortName: "Hull & deck", category: "MARITIME / CONSTRUCTION", description: "The weathered hull and deck suggest the construction of a working sailing vessel.", detail: "Wood · Hull · Deck", position: [0.3, 0.5, 0.55], camera: [2.1, 1.2, 1.7] },
  ],
};

export const treasuryObjects: TreasuryObject[] = [
  lion,
  pinnace,
  {
    id: "brass-vessel",
    name: "Engraved Brass Vessel",
    category: "DECORATIVE ARTS / BRASS",
    description: "An ornate brass vessel with engraved ornament and a worn, warm patina. Presented here as a decorative object, not as a royal artefact.",
    credit: "3D model by Rico Cilliers / Poly Haven",
    source: "https://polyhaven.com/a/brass_vase_03",
    model: "/models/brass_vase_03/brass_vase_03_2k.gltf",
    height: 2.1,
    casePosition: [3.45, 0.9, -5.27],
    target: [0, 1.2, 0],
    camera: [3.4, 1.9, 4.4],
    hotspots: [
      {
        id: "vessel-rim",
        name: "Rim and Neck",
        shortName: "Rim & neck",
        category: "BRASS / TOP",
        description: "The flared rim and slender neck frame the opening of the vessel.",
        detail: "Brass · Flared rim",
        position: [0, 2.1, 0],
        camera: [0.9, 2.5, 1.6],
      },
      {
        id: "vessel-body",
        name: "Engraved Body",
        shortName: "Engraved body",
        category: "BRASS / ORNAMENT",
        description: "Swirling engraved ornament wraps the shoulder, with a warm patina worn into the metal.",
        detail: "Engraved pattern · Aged patina",
        position: [0, 1.5, 0.4],
        camera: [0.7, 1.7, 1.7],
      },
      {
        id: "vessel-foot",
        name: "Pedestal Foot",
        shortName: "Pedestal foot",
        category: "BRASS / BASE",
        description: "A stepped pedestal foot carries the weight of the vessel.",
        detail: "Brass · Stepped foot",
        position: [0, 0.4, 0],
        camera: [1.2, 0.7, 1.9],
      },
    ],
  },
  {
    id: "marble-bust",
    name: "Marble Bust",
    category: "SCULPTURE / STONE",
    description: "A Renaissance-style marble bust, with softly weathered features and a round plinth. Its sitter is not identified.",
    credit: "3D model by Rico Cilliers / Poly Haven",
    source: "https://polyhaven.com/a/marble_bust_01",
    model: "/models/marble_bust_01/marble_bust_01_2k.gltf",
    height: 2,
    casePosition: [-3.45, 0.9, -5.27],
    target: [0, 1.15, 0],
    camera: [3.4, 1.9, 4.4],
    hotspots: [
      {
        id: "bust-face",
        name: "The Face",
        shortName: "The face",
        category: "MARBLE / FEATURES",
        description: "Finely carved features, softened by light weathering across the stone.",
        detail: "Marble · Carved features",
        position: [0, 1.55, 0.35],
        camera: [0.8, 1.7, 1.9],
      },
      {
        id: "bust-hair",
        name: "Hair and Brow",
        shortName: "Hair & brow",
        category: "MARBLE / SURFACE",
        description: "Short, tightly carved hair crowns the head, with subtle veining in the marble.",
        detail: "Marble · Surface veining",
        position: [-0.1, 1.9, 0],
        camera: [-1.6, 2.1, 1.5],
      },
      {
        id: "bust-plinth",
        name: "Chest and Plinth",
        shortName: "Chest & plinth",
        category: "MARBLE / BASE",
        description: "The bust ends in a draped chest and a round plinth.",
        detail: "Marble · Round plinth",
        position: [0, 0.6, 0.2],
        camera: [1.4, 0.9, 2.2],
      },
    ],
  },
  {
    id: "ceramic-vase",
    name: "Painted Ceramic Vase",
    category: "DECORATIVE ARTS / CERAMIC",
    description: "An ornamental ceramic vase, its painted surface and rounded silhouette presented as a study in decorative craft.",
    credit: "3D model by James Ray Cock / Poly Haven",
    source: "https://polyhaven.com/a/antique_ceramic_vase_01",
    model: "/models/antique_ceramic_vase_01/antique_ceramic_vase_01_2k.gltf",
    height: 2,
    casePosition: [-1.8, 0.9, -6.03],
    target: [0, 1.15, 0],
    camera: [3.4, 1.9, 4.4],
    hotspots: [
      { id: "ceramic-rim", name: "The Rim", shortName: "The rim", category: "CERAMIC / FORM", description: "The rim outlines the mouth of the vessel, completing its tall profile.", detail: "Ceramic · Rim", position: [0, 2.08, 0], camera: [1, 2.35, 1.8] },
      { id: "ceramic-body", name: "Painted Surface", shortName: "Painted surface", category: "CERAMIC / SURFACE", description: "The surface decoration follows the curve of the vessel.", detail: "Ceramic · Decoration", position: [0, 1.25, 0.45], camera: [0.8, 1.5, 1.9] },
      { id: "ceramic-base", name: "The Base", shortName: "The base", category: "CERAMIC / FORM", description: "The lower form narrows to support the vase.", detail: "Ceramic · Base", position: [0, 0.4, 0.25], camera: [1, 0.8, 1.8] },
    ],
  },
  {
    id: "horse-head",
    name: "Equestrian Study",
    category: "SCULPTURE / HORSE",
    description: "A sculptural study of a horse's head, presented for its expressive form and ornamental surface.",
    credit: "3D model by Tina / Poly Haven",
    source: "https://polyhaven.com/a/horse_head",
    model: "/models/horse_head/horse_head_2k.gltf",
    height: 2,
    casePosition: [0, 0.9, -6.3],
    target: [0, 1.15, 0],
    camera: [3.4, 1.9, 4.4],
    hotspots: [
      { id: "horse-head-detail", name: "The Head", shortName: "The head", category: "SCULPTURE / FORM", description: "The horse's head is shaped with an alert, expressive profile.", detail: "Sculpture · Head", position: [0, 1.55, 0.1], camera: [1.4, 1.8, 2.2] },
      { id: "horse-surface", name: "The Surface", shortName: "The surface", category: "SCULPTURE / FINISH", description: "Changes in the finish reveal the texture of the sculpture's surface.", detail: "Sculpture · Surface", position: [0, 1.05, 0.2], camera: [1.3, 1.4, 2] },
      { id: "horse-base", name: "The Base", shortName: "The base", category: "SCULPTURE / FORM", description: "The base supports the upright sculptural form.", detail: "Sculpture · Base", position: [0, 0.35, 0], camera: [1.4, 0.8, 2] },
    ],
  },
  {
    id: "mantel-clock",
    name: "Ornamental Mantel Clock",
    category: "HOROLOGY / DECORATIVE ARTS",
    description: "An ornamental mantel clock brings the craft of timekeeping into the collection.",
    credit: "3D model by Rico Cilliers and Yann Kervran / Poly Haven",
    source: "https://polyhaven.com/a/mantel_clock_01",
    model: "/models/mantel_clock_01/mantel_clock_01_2k.gltf",
    height: 0.95,
    casePosition: [1.8, 0.9, -6.03],
    target: [0, 0.65, 0],
    camera: [3.2, 1.7, 4.2],
    hotspots: [
      { id: "clock-dial", name: "The Dial", shortName: "The dial", category: "HOROLOGY / DIAL", description: "The clock face is set behind a protective glazed cover.", detail: "Clock · Glazed dial", position: [0, 0.68, 0.35], camera: [0.6, 1.05, 1.7] },
      { id: "clock-case", name: "The Case", shortName: "The case", category: "HOROLOGY / CASE", description: "The decorative case frames the face and gives the clock its distinctive outline.", detail: "Clock · Case", position: [0.65, 0.65, 0.1], camera: [1.9, 1.2, 2] },
      { id: "clock-base", name: "The Base", shortName: "The base", category: "HOROLOGY / FORM", description: "A broad base anchors the clock's silhouette.", detail: "Clock · Base", position: [0, 0.25, 0.2], camera: [1.3, 0.65, 1.9] },
    ],
  },
  {
    id: "vintage-microscope",
    name: "Brass Microscope",
    category: "SCIENTIFIC INSTRUMENTS / OPTICS",
    description: "A vintage microscope in brass and dark enamel, made for looking into worlds too small to see unaided.",
    credit: "3D model by Luis José Fernández Rodríguez / Poly Haven",
    source: "https://polyhaven.com/a/vintage_microscope",
    model: "/models/vintage_microscope/vintage_microscope_2k.gltf",
    height: 2,
    casePosition: [-5, 0.9, -4],
    target: [0, 1.15, 0],
    camera: [3.2, 1.9, 4.2],
    hotspots: [
      { id: "microscope-eyepiece", name: "Eyepiece and Tube", shortName: "Eyepiece & tube", category: "OPTICS / OBSERVATION", description: "The eyepiece and dark tube carry the image to the observer's eye.", detail: "Brass · Enamel · Eyepiece", position: [0, 1.92, 0.22], camera: [1, 2.2, 2] },
      { id: "microscope-objectives", name: "Objectives and Stage", shortName: "Objectives & stage", category: "OPTICS / MAGNIFICATION", description: "A revolving objective assembly sits above the circular stage that holds a specimen.", detail: "Objective lenses · Stage", position: [0, 1.13, 0.3], camera: [1, 1.4, 1.9] },
      { id: "microscope-focus", name: "Focusing Wheels", shortName: "Focusing wheels", category: "OPTICS / MECHANISM", description: "Knurled adjustment wheels move the optical assembly for focusing.", detail: "Brass · Focus mechanism", position: [0.23, 1.64, 0], camera: [1.7, 1.85, 1.5] },
    ],
  },
  {
    id: "mariners-compass",
    name: "Mariner's Compass",
    category: "NAVIGATION / BRASS",
    description: "An open brass compass with an engraved dial and a sighting lid, its worn surface suggesting a life at sea.",
    credit: "3D model by Benny Weimer / Poly Haven",
    source: "https://polyhaven.com/a/seadogs_compass",
    model: "/models/seadogs_compass/seadogs_compass_2k.gltf",
    height: 1.5,
    casePosition: [5, 0.9, -4],
    target: [0, 0.85, 0],
    camera: [3.2, 2.4, 4],
    hotspots: [
      { id: "compass-dial", name: "The Compass Dial", shortName: "Compass dial", category: "NAVIGATION / DIAL", description: "The marked dial and needle show the direction of travel.", detail: "Compass · Engraved dial", position: [0, 0.45, 0.15], camera: [0.7, 2, 1.9] },
      { id: "compass-lid", name: "Sighting Lid", shortName: "Sighting lid", category: "NAVIGATION / SIGHT", description: "The raised lid has a sighting opening and wire for lining up a distant bearing.", detail: "Brass · Sighting wire", position: [0, 1.25, -0.5], camera: [0.9, 1.8, 1.8] },
      { id: "compass-case", name: "Brass Case", shortName: "Brass case", category: "NAVIGATION / FINISH", description: "A weathered brass case frames the instrument and its ring loop.", detail: "Brass · Worn finish", position: [0.45, 0.3, 0.35], camera: [1.7, 1.1, 1.9] },
    ],
  },
  {
    id: "gothic-statue",
    name: "The Veiled Figure",
    category: "SCULPTURE / GOTHIC",
    description: "A weathered Gothic-style figure, crowned and veiled, with a book, chains and a sword. Its subject is unidentified.",
    credit: "3D model by Benny Weimer / Poly Haven",
    source: "https://polyhaven.com/a/gothic_statue",
    model: "/models/gothic_statue/gothic_statue_2k.gltf",
    height: 2.05,
    casePosition: [-6, 0.9, -2.35],
    target: [0, 1.2, 0],
    camera: [3.4, 2, 4.6],
    hotspots: [
      { id: "statue-crown", name: "Crown and Veil", shortName: "Crown & veil", category: "SCULPTURE / FIGURE", description: "The figure's crowned head is partly concealed beneath a veil.", detail: "Stone · Crown · Veil", position: [0, 1.92, 0.12], camera: [0.8, 2.2, 2.1] },
      { id: "statue-book", name: "The Book", shortName: "The book", category: "SCULPTURE / SYMBOLS", description: "The figure holds a book close to its side, among folds of carved drapery.", detail: "Stone · Carved book", position: [-0.25, 1.3, 0.35], camera: [1.2, 1.6, 2.2] },
      { id: "statue-base", name: "Chains and Base", shortName: "Chains & base", category: "SCULPTURE / SURFACE", description: "Chains and weathered stone details spread across the base.", detail: "Stone · Weathered surface", position: [0, 0.35, 0.48], camera: [1.5, 0.85, 2.1] },
    ],
  },
];

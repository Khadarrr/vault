export type Hotspot = {
  id: string;
  name: string;
  shortName: string;
  category: string;
  description: string;
  detail: string;
  position: [number, number, number];
  camera: [number, number, number];
};

export const imperialCrown = {
  number: "01",
  title: "The Imperial State Crown",
  description:
    "An object of ceremony, assembled from stones and symbols with histories of their own. Explore the crown one detail at a time.",
  hotspots: [
    {
      id: "cullinan",
      name: "The Cullinan II Diamond",
      shortName: "Cullinan II",
      category: "THE SECOND STAR OF AFRICA",
      description: "A remarkable cushion-cut diamond set at the heart of the front band.",
      detail: "317.4 carats · Cushion cut",
      position: [0, 0.69, 1.34],
      camera: [0, 1.12, 3.25],
    },
    {
      id: "ruby",
      name: "The Black Prince’s Ruby",
      shortName: "Black Prince’s Ruby",
      category: "RED SPINEL / FRONT CROSS",
      description: "Known as a ruby for centuries, this red spinel is set above the Cullinan II in the front cross.",
      detail: "Red spinel · Front cross",
      position: [0, 1.22, 1.3],
      camera: [0.2, 1.55, 3.2],
    },
    {
      id: "edward",
      name: "St. Edward’s Sapphire",
      shortName: "St. Edward’s Sapphire",
      category: "BLUE SAPPHIRE / SUMMIT CROSS",
      description: "A deep blue sapphire sits within the cross at the very summit of the crown.",
      detail: "Blue sapphire · Summit cross",
      position: [0, 2.58, 0.2],
      camera: [0.4, 2.85, 2.35],
    },
    {
      id: "stuart",
      name: "The Stuart Sapphire",
      shortName: "Stuart Sapphire",
      category: "BLUE SAPPHIRE / REVERSE",
      description: "The Stuart Sapphire is set on the back of the band, opposite the Cullinan II.",
      detail: "104 carats · Blue sapphire",
      position: [0, 0.69, -1.34],
      camera: [0, 1.1, -3.25],
    },
    {
      id: "pearls",
      name: "Queen Elizabeth I’s Pearls",
      shortName: "The Pearls",
      category: "PEARLS / INNER ARCHES",
      description: "Four delicate pearls hang beneath the arches, adding softness to the jeweled silhouette.",
      detail: "Four drop pearls · Inner arches",
      position: [0.27, 1.66, 0.36],
      camera: [1.3, 2.15, 2.8],
    },
    {
      id: "arches",
      name: "Sovereign Arches & Fleurs-de-Lis",
      shortName: "The Golden Arches",
      category: "METALWORK / STRUCTURE",
      description: "Jeweled arches and ornamental fleurs-de-lis form the crown’s unmistakable silhouette.",
      detail: "Gold · Diamonds · Fine metalwork",
      position: [0.75, 1.63, 0.48],
      camera: [2.4, 2.2, 2.6],
    },
    {
      id: "velvet",
      name: "Velvet Cap & Ermine Band",
      shortName: "Velvet & Ermine",
      category: "TEXTILES / INTERIOR",
      description: "A rich purple velvet cap and pale ermine border bring a regal contrast to the gold setting.",
      detail: "Velvet · Ermine",
      position: [0.65, 1.1, 0.75],
      camera: [2.2, 1.5, 2.7],
    },
  ] satisfies Hotspot[],
};

/**
 * Curated demonstration specimens.
 * These records power Demo Identification mode and are ALWAYS labelled
 * as demonstration data in the UI — never presented as AI output.
 */
export const demoSpecies = [
  {
    slug: "mangifera-indica",
    commonName: "Mango",
    scientificName: "Mangifera indica",
    family: "Anacardiaceae",
    confidence: 0.968,
    alternatives: [
      { scientificName: "Mangifera sylvatica", commonName: "Himalayan mango", family: "Anacardiaceae", confidence: 0.041 },
      { scientificName: "Spondias pinnata", commonName: "Hog plum", family: "Anacardiaceae", confidence: 0.012 },
    ],
  },
  {
    slug: "azadirachta-indica",
    commonName: "Neem",
    scientificName: "Azadirachta indica",
    family: "Meliaceae",
    confidence: 0.951,
    alternatives: [
      { scientificName: "Melia azedarach", commonName: "Chinaberry", family: "Meliaceae", confidence: 0.038 },
      { scientificName: "Azadirachta excelsa", commonName: "Sentang", family: "Meliaceae", confidence: 0.019 },
    ],
  },
  {
    slug: "ocimum-tenuiflorum",
    commonName: "Holy Basil",
    scientificName: "Ocimum tenuiflorum",
    family: "Lamiaceae",
    confidence: 0.943,
    alternatives: [
      { scientificName: "Ocimum basilicum", commonName: "Sweet basil", family: "Lamiaceae", confidence: 0.047 },
      { scientificName: "Ocimum gratissimum", commonName: "African basil", family: "Lamiaceae", confidence: 0.021 },
    ],
  },
  {
    slug: "hibiscus-rosa-sinensis",
    commonName: "Hibiscus",
    scientificName: "Hibiscus rosa-sinensis",
    family: "Malvaceae",
    confidence: 0.972,
    alternatives: [
      { scientificName: "Hibiscus schizopetalus", commonName: "Coral hibiscus", family: "Malvaceae", confidence: 0.031 },
      { scientificName: "Hibiscus mutabilis", commonName: "Cotton rose", family: "Malvaceae", confidence: 0.014 },
    ],
  },
  {
    slug: "ficus-religiosa",
    commonName: "Sacred Fig",
    scientificName: "Ficus religiosa",
    family: "Moraceae",
    confidence: 0.957,
    alternatives: [
      { scientificName: "Ficus rumphii", commonName: "Mock bodh tree", family: "Moraceae", confidence: 0.044 },
      { scientificName: "Ficus benghalensis", commonName: "Banyan", family: "Moraceae", confidence: 0.017 },
    ],
  },
  {
    slug: "musa-paradisiaca",
    commonName: "Banana",
    scientificName: "Musa paradisiaca",
    family: "Musaceae",
    confidence: 0.934,
    alternatives: [
      { scientificName: "Musa acuminata", commonName: "Wild banana", family: "Musaceae", confidence: 0.052 },
      { scientificName: "Ensete ventricosum", commonName: "Ethiopian banana", family: "Musaceae", confidence: 0.024 },
    ],
  },
];

export const demoBySlug = new Map(demoSpecies.map((s) => [s.slug, s]));

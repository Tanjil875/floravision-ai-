import type { Category, Species } from "../types";
import { demoSpecies } from "./demoSpecies";
import { exploreSpecies } from "./exploreSpecies";

export const allSpecies: Species[] = [...demoSpecies, ...exploreSpecies];

export const speciesBySlug = new Map(allSpecies.map((species) => [species.slug, species]));

export const demoSlugs = demoSpecies.map((species) => species.slug);

export function getSpecies(slug?: string): Species | undefined {
  if (!slug) return undefined;
  return speciesBySlug.get(slug);
}

export const categories: { id: Category | "all"; label: string; blurb?: string }[] = [
  { id: "all", label: "All plants" },
  { id: "popular", label: "Popular" },
  { id: "garden", label: "Garden" },
  { id: "medicinal", label: "Medicinal" },
  { id: "tropical", label: "Tropical" },
  { id: "trees", label: "Trees" },
  { id: "flowering", label: "Flowering" },
  { id: "native-india", label: "Native to India" },
  { id: "northeast-india", label: "Northeast India" },
];

export const featuredSpecies = allSpecies.filter((species) => species.featured);

export function familyList(): string[] {
  return Array.from(new Set(allSpecies.map((species) => species.family))).sort();
}

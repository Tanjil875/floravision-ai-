import type { PlantRecord, Profile } from "../types";
import { getSpecies } from "./index";

function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

/**
 * A small, clearly-labelled sample collection so the exhibition opens with
 * a populated herbarium and map. These are NOT AI predictions.
 */
export function createSeedRecords(): PlantRecord[] {
  const seeds: Array<{
    slug: string;
    days: number;
    notes: string;
    favourite: boolean;
    location: { lat: number; lng: number; label: string };
  }> = [
    {
      slug: "mangifera-indica",
      days: 18,
      notes: "Ripe fruit on a street tree near the university. The new leaf flush was coppery-red.",
      favourite: true,
      location: { lat: 26.1445, lng: 91.7362, label: "Guwahati, Assam" },
    },
    {
      slug: "hibiscus-rosa-sinensis",
      days: 9,
      notes: "Deep red cultivar in a hotel garden. Each bloom lasted only a single day.",
      favourite: false,
      location: { lat: 25.5788, lng: 91.8933, label: "Shillong, Meghalaya" },
    },
    {
      slug: "ocimum-tenuiflorum",
      days: 3,
      notes: "Purple Krishna tulsi beside the kitchen door — the bees love it.",
      favourite: true,
      location: { lat: 26.158, lng: 91.776, label: "Home garden, Guwahati" },
    },
    {
      slug: "ficus-religiosa",
      days: 41,
      notes: "Old peepal by the temple wall. The heart-shaped leaves were rustling in the wind.",
      favourite: false,
      location: { lat: 24.6959, lng: 84.9915, label: "Bodh Gaya, Bihar" },
    },
  ];

  return seeds.flatMap((seed, index) => {
    const species = getSpecies(seed.slug);
    if (!species) return [];
    return [
      {
        id: `seed_${index + 1}_${seed.slug}`,
        slug: species.slug,
        commonName: species.commonName,
        scientificName: species.scientificName,
        family: species.family,
        image: species.image,
        identifiedAt: daysAgo(seed.days),
        notes: seed.notes,
        favourite: seed.favourite,
        location: seed.location,
        source: "sample" as const,
        demo: true,
      },
    ];
  });
}

export const defaultProfile: Profile = {
  name: "Aarav Das",
  bio: "Student naturalist mapping the plants of Northeast India — one leaf at a time.",
  joinedAt: "2026-06-01T09:00:00.000Z",
};

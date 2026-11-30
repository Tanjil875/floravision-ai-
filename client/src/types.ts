export type Category =
  | "popular"
  | "garden"
  | "medicinal"
  | "tropical"
  | "trees"
  | "flowering"
  | "native-india"
  | "northeast-india";

export interface ImageCredit {
  author: string;
  license: string;
  source: string;
  url: string;
}

export interface Species {
  slug: string;
  commonName: string;
  scientificName: string;
  family: string;
  genus: string;
  speciesEpithet: string;
  type: string;
  categories: Category[];
  image: string;
  imageCredit: ImageCredit;
  summary: string;
  description: string;
  leaves?: string;
  flowers?: string;
  fruit?: string;
  nativeRegion: string;
  countries?: string[];
  habitat?: string;
  distribution?: string;
  ecology?: string;
  benefits?: string;
  uses?: string;
  traditionalUses?: string;
  growing?: {
    sunlight: string;
    water: string;
    soil?: string;
    climate?: string;
  };
  facts?: string[];
  conservation?: string;
  sources: { label: string; url: string }[];
  featured?: boolean;
}

export interface DiscoveryLocation {
  lat: number;
  lng: number;
  label?: string;
  accuracy?: number;
}

export type RecordSource = "plantnet" | "demo" | "sample";

export interface PlantRecord {
  id: string;
  slug?: string;
  commonName: string;
  scientificName: string;
  family?: string;
  image: string;
  confidence?: number;
  identifiedAt: string;
  notes: string;
  favourite: boolean;
  location?: DiscoveryLocation;
  source: RecordSource;
  demo: boolean;
}

export interface Profile {
  name: string;
  bio: string;
  joinedAt: string;
}

export interface AppConfig {
  plantNet: boolean;
  googleMaps: boolean;
  googleMapsKey: string | null;
  plantNetProject: string;
  mode: "live" | "demo";
}

export interface IdentifyResult {
  commonName?: string;
  scientificName: string;
  scientificNameWithAuthor?: string;
  family?: string;
  genus?: string;
  confidence: number;
  slug?: string;
  commonNames?: string[];
}

export interface IdentifyResponse {
  mode: "live" | "demo";
  demo: boolean;
  organ: string;
  provider: string;
  notice?: string;
  results: IdentifyResult[];
}

export interface GbifCountry {
  country: string;
  status?: string;
  establishmentMeans?: string;
}

export interface GbifData {
  source: string;
  sourceUrl: string;
  key: number;
  scientificName: string;
  canonicalName?: string;
  rank?: string;
  taxonomicStatus?: string;
  kingdom?: string;
  phylum?: string;
  class?: string;
  order?: string;
  family?: string;
  genus?: string;
  species?: string;
  authorship?: string;
  year?: number;
  accordingTo?: string;
  nativeCountries: GbifCountry[];
  introducedCountries: GbifCountry[];
  observedCountries: { code: string; records: number }[];
}

export interface EnrichmentData {
  query: string;
  gbif: GbifData | null;
  wikipedia: {
    title: string;
    extract: string;
    description: string | null;
    url: string;
    thumbnail: string | null;
    license: string;
  } | null;
  powo: string;
  fetchedAt: string;
}

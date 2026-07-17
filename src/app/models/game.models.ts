/**
 * Domain models for the RAWG games API (https://rawg.io/apidocs).
 *
 * Only the fields the UI actually renders are typed here — the API returns
 * far more, but a narrow contract keeps the models honest and readable.
 */

/** Generic shape of every RAWG list endpoint response. */
export interface ApiResponse<T> {
  count: number;
  /** URL of the next page, or null when the last page is reached. */
  next: string | null;
  results: T[];
}

/** A single game as shown on cards and the details page. */
export interface Game {
  id: number;
  slug: string;
  name: string;
  released: string | null;
  background_image: string | null;
  metacritic: number | null;
  metacritic_url?: string;
  website?: string;
  /** HTML description — only present on the details endpoint. */
  description?: string;
  genres: Genre[];
  parent_platforms: ParentPlatform[];
  publishers?: Publisher[];
  ratings?: Rating[];
  /** Merged in by GameService from the /screenshots endpoint. */
  screenshots?: Screenshot[];
  /** Merged in by GameService from the /movies endpoint. */
  trailers?: Trailer[];
}

export interface Genre {
  id: number;
  name: string;
}

export interface ParentPlatform {
  platform: {
    id: number;
    name: string;
    /** Matches the SVG filenames in /public/assets/platforms. */
    slug: string;
  };
}

export interface Publisher {
  id: number;
  name: string;
}

/** Community rating bucket, e.g. "exceptional" or "skip". */
export interface Rating {
  id: number;
  title: string;
  count: number;
}

export interface Screenshot {
  id: number;
  image: string;
}

export interface Trailer {
  id: number;
  name: string;
  /** Poster image for the video. */
  preview: string;
  data: {
    /** 480p stream. */
    480: string;
    /** Full-quality stream. */
    max: string;
  };
}

/** Sort options accepted by the RAWG `ordering` query param. */
export interface SortOption {
  label: string;
  value: string;
}

export const SORT_OPTIONS: SortOption[] = [
  { label: 'Relevance', value: '' },
  { label: 'Name', value: 'name' },
  { label: 'Release date', value: '-released' },
  { label: 'Recently added', value: '-added' },
  { label: 'Rating', value: '-rating' },
  { label: 'Metacritic', value: '-metacritic' },
];

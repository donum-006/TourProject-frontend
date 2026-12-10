import { useEffect, useState } from "react";

export interface DestinationRatingEntry {
  rater: string;
  stars: number;
  note?: string;
  updatedAt: string;
}

export interface RatingSummary {
  average: number;
  count: number;
  userRating: DestinationRatingEntry | null;
  entries: DestinationRatingEntry[];
}

type RatingsStore = Record<string, DestinationRatingEntry[]>;

const RATINGS_STORAGE_KEY = "wayfarer.destinationRatings";
const RATINGS_EVENT = "wayfarer:ratings-updated";

function readStore(): RatingsStore {
  try {
    const raw = localStorage.getItem(RATINGS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as RatingsStore;
  } catch {
    return {};
  }
}

function writeStore(store: RatingsStore): void {
  try {
    localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new Event(RATINGS_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function normalizeRaterKey(username?: string | null): string {
  const trimmed = username?.trim().toLowerCase();
  return trimmed && trimmed.length > 0 ? trimmed : "guest";
}

export function getRatingSummary(
  destinationId: number,
  username?: string | null,
  backendFallback?: { averageRating?: number; ratingCount?: number },
): RatingSummary {
  const store = readStore();
  const entries = (store[String(destinationId)] ?? []).filter(
    (e) => typeof e.stars === "number" && e.stars >= 1 && e.stars <= 5,
  );
  const raterKey = normalizeRaterKey(username);
  const userRating = entries.find((e) => e.rater.toLowerCase() === raterKey) ?? null;

  const localCount = entries.length;
  const localSum = entries.reduce((acc, item) => acc + item.stars, 0);

  const backendCount =
    typeof backendFallback?.ratingCount === "number" && backendFallback.ratingCount > 0
      ? backendFallback.ratingCount
      : 0;
  const backendAverage =
    typeof backendFallback?.averageRating === "number" && backendFallback.averageRating > 0
      ? backendFallback.averageRating
      : 0;

  // Merge gracefully if the backend later starts returning rating aggregates.
  if (backendCount > 0 && localCount === 0) {
    return {
      average: backendAverage,
      count: backendCount,
      userRating,
      entries,
    };
  }

  const totalCount = localCount + backendCount;
  const average =
    totalCount > 0
      ? Math.round(((localSum + backendAverage * backendCount) / totalCount) * 10) / 10
      : 0;

  return {
    average,
    count: totalCount,
    userRating,
    entries: [...entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  };
}

export function saveDestinationRating(
  destinationId: number,
  username: string | null | undefined,
  stars: number,
  note?: string,
): RatingSummary {
  const clampedStars = Math.max(1, Math.min(5, Math.round(stars)));
  const rater = normalizeRaterKey(username);
  const cleanNote = note?.trim();

  const store = readStore();
  const key = String(destinationId);
  const existing = store[key] ?? [];
  const nextEntry: DestinationRatingEntry = {
    rater,
    stars: clampedStars,
    ...(cleanNote ? { note: cleanNote } : {}),
    updatedAt: new Date().toISOString(),
  };

  const filtered = existing.filter((item) => item.rater.toLowerCase() !== rater);
  store[key] = [nextEntry, ...filtered];
  writeStore(store);

  return getRatingSummary(destinationId, username);
}

export function useRatingsVersion(): number {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    window.addEventListener(RATINGS_EVENT, bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener(RATINGS_EVENT, bump);
      window.removeEventListener("storage", bump);
    };
  }, []);

  return version;
}

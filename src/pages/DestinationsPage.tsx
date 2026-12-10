import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { getDestinations } from "../api/client";
import type { Destination } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { RatingBadge } from "../components/StarRating";
import { Alert, Button, EmptyState, Spinner, inputClass } from "../components/ui";
import { destinationImage } from "../lib/images";
import { getRatingSummary, useRatingsVersion } from "../lib/ratings";
import { ArrowUpDown, MapPin, Search, Thermometer, Wallet, X } from "lucide-react";

const CATEGORY_OPTIONS = ["Historical", "Nature", "Cultural", "Religious", "Adventure"];
const STATE_OPTIONS = ["Oromia", "Amhara", "Tigray", "SNNPR", "Harari", "Afar", "Somali", "Addis Ababa"];

type SortOption = "featured" | "name" | "distance" | "cost_asc" | "cost_desc" | "rating";

interface Props {
  onSelect: (destination: Destination) => void;
  onPlan: (destination: Destination) => void;
}

export default function DestinationsPage({ onSelect, onPlan }: Props) {
  const { credentials } = useAuth();
  const ratingsVersion = useRatingsVersion();
  const [destinations, setDestinations] = useState<Destination[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("featured");

  useEffect(() => {
    let active = true;
    setError(null);
    getDestinations({ category, state })
      .then((data) => {
        if (active) setDestinations(data);
      })
      .catch(() => {
        if (active) {
          setError(
            "Unable to load destinations right now. Please try again in a moment.",
          );
          setDestinations([]);
        }
      });
    return () => {
      active = false;
    };
  }, [category, state]);

  const ratingsMap = useMemo(() => {
    void ratingsVersion;
    const map = new Map<number, ReturnType<typeof getRatingSummary>>();
    for (const d of destinations ?? []) {
      const maybeBackend = d as Destination & { averageRating?: number; ratingCount?: number };
      map.set(
        d.id,
        getRatingSummary(d.id, credentials?.username, {
          averageRating: maybeBackend.averageRating,
          ratingCount: maybeBackend.ratingCount,
        }),
      );
    }
    return map;
  }, [destinations, credentials?.username, ratingsVersion]);

  const visible = useMemo(() => {
    const list = destinations ?? [];
    const tokens = deferredQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const filtered =
      tokens.length === 0
        ? list
        : list.filter((d) => {
            const haystack = [d.name, d.state, d.category, d.nearbyCities, d.description]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();
            return tokens.every((token) => haystack.includes(token));
          });

    if (sortBy === "featured") return filtered;

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "distance":
          return a.distanceFromAddis - b.distanceFromAddis;
        case "cost_asc":
          return a.estimatedCost - b.estimatedCost;
        case "cost_desc":
          return b.estimatedCost - a.estimatedCost;
        case "rating": {
          const ra = ratingsMap.get(a.id);
          const rb = ratingsMap.get(b.id);
          const avgDiff = (rb?.average ?? 0) - (ra?.average ?? 0);
          if (avgDiff !== 0) return avgDiff;
          const countDiff = (rb?.count ?? 0) - (ra?.count ?? 0);
          if (countDiff !== 0) return countDiff;
          return a.name.localeCompare(b.name);
        }
        default:
          return 0;
      }
    });
    return sorted;
  }, [destinations, deferredQuery, sortBy, ratingsMap]);

  const hasActiveControls = Boolean(query.trim() || category || state || sortBy !== "featured");

  function clearControls() {
    setQuery("");
    setCategory("");
    setState("");
    setSortBy("featured");
  }

  return (
    <div>
      <section className="relative overflow-hidden rounded-2xl bg-stone-900 shadow-md">
        <img
          src="https://images.pexels.com/photos/33337903/pexels-photo-33337903.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
          alt="Ethiopian highlands at sunset"
          className="h-64 w-full object-cover opacity-65 sm:h-80"
        />
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-stone-950/85 via-stone-950/35 to-transparent p-6 sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
            Wayfarer Ethiopia
          </p>
          <h1 className="mt-2 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Discover Ethiopia, one destination at a time
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-stone-200">
            Explore Ethiopia&apos;s landscapes &amp; heritage, compare estimated costs and climates,
            and save the tours you want to take.
          </p>
        </div>
      </section>

      <section className="mt-6 flex flex-col gap-3 rounded-2xl border border-stone-200/90 bg-white p-3 shadow-sm lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search destinations by name, state, or nearby city..."
            aria-label="Search destinations"
            className={`${inputClass} pl-9 ${query ? "pr-9" : ""}`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:flex lg:items-center">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={`${inputClass} lg:w-40`}
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={state}
            onChange={(e) => setState(e.target.value)}
            className={`${inputClass} lg:w-40`}
            aria-label="Filter by state"
          >
            <option value="">All states</option>
            {STATE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <div className="relative">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className={`${inputClass} pl-8 lg:w-44`}
              aria-label="Sort destinations"
            >
              <option value="featured">Sort: Featured</option>
              <option value="name">Sort: Name (A–Z)</option>
              <option value="distance">Sort: Distance</option>
              <option value="cost_asc">Sort: Cost (Low–High)</option>
              <option value="cost_desc">Sort: Cost (High–Low)</option>
              <option value="rating">Sort: Highest Rated</option>
            </select>
          </div>
          {hasActiveControls && (
            <Button size="sm" variant="ghost" onClick={clearControls} className="whitespace-nowrap">
              Clear
            </Button>
          )}
        </div>
      </section>

      {error && (
        <div className="mt-4">
          <Alert kind="error">{error}</Alert>
        </div>
      )}

      {destinations === null && !error ? (
        <Spinner label="Loading destinations..." />
      ) : visible.length === 0 && !error ? (
        <div className="mt-6 space-y-3">
          <EmptyState
            title="No destinations found"
            body={
              hasActiveControls
                ? "Try adjusting your search or clearing the active filters."
                : "No destinations are available yet. Ask an admin to add destinations from the Admin page."
            }
          />
          {hasActiveControls && (
            <div className="flex justify-center">
              <Button size="sm" variant="secondary" onClick={clearControls}>
                Reset search &amp; filters
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((d) => {
            const rating = ratingsMap.get(d.id) ?? { average: 0, count: 0 };
            return (
              <article
                key={d.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-emerald-200/80 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onSelect(d)}
                  className="flex flex-1 flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100">
                    <img
                      src={destinationImage(d)}
                      alt={d.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200/70">
                        {d.category}
                      </span>
                      <RatingBadge average={rating.average} count={rating.count} compact />
                    </div>
                    <h3 className="mt-2.5 text-base font-semibold tracking-tight text-stone-900 group-hover:text-emerald-700">
                      {d.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-stone-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-stone-400" /> {d.state}
                    </p>
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-4 text-xs font-medium text-stone-600">
                      <span className="flex items-center gap-1.5">
                        <Wallet className="h-3.5 w-3.5 text-emerald-600" /> ETB {d.estimatedCost.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Thermometer className="h-3.5 w-3.5 text-amber-600" /> {d.averageTemp}
                      </span>
                    </div>
                  </div>
                </button>
                <div className="border-t border-stone-100 bg-stone-50/50 px-4 py-3 text-right sm:px-5">
                  <button
                    type="button"
                    onClick={() => onPlan(d)}
                    className="rounded text-sm font-medium text-emerald-700 transition-colors hover:text-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                  >
                    Plan this tour &rarr;
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

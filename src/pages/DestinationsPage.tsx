import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { getDestinations } from "../api/client";
import type { Destination } from "../api/types";
import { Alert, EmptyState, Spinner, inputClass } from "../components/ui";
import { destinationImage } from "../lib/images";
import { MapPin, Search, Thermometer, Wallet, X } from "lucide-react";

const CATEGORY_OPTIONS = ["Historical", "Nature", "Cultural", "Religious", "Adventure"];
const STATE_OPTIONS = ["Oromia", "Amhara", "Tigray", "SNNPR", "Afar", "Somali", "Addis Ababa"];

interface Props {
  onSelect: (destination: Destination) => void;
  onPlan: (destination: Destination) => void;
}

export default function DestinationsPage({ onSelect, onPlan }: Props) {
  const [destinations, setDestinations] = useState<Destination[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [category, setCategory] = useState("");
  const [state, setState] = useState("");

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

  const visible = useMemo(() => {
    const list = destinations ?? [];
    const tokens = deferredQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return list;

    return list.filter((d) => {
      const haystack = [d.name, d.state, d.category, d.nearbyCities, d.description]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });
  }, [destinations, deferredQuery]);

  return (
    <div>
      <section className="relative overflow-hidden rounded-2xl bg-stone-900">
        <img
          src="https://images.pexels.com/photos/33337903/pexels-photo-33337903.jpeg?auto=compress&cs=tinysrgb&h=650&w=940"
          alt="Ethiopian highlands at sunset"
          className="h-64 w-full object-cover opacity-60 sm:h-80"
        />
        <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-stone-950/80 via-stone-950/30 to-transparent p-6 sm:p-10">
          <p className="text-sm font-medium uppercase tracking-widest text-emerald-400">TourProject</p>
          <h1 className="mt-2 max-w-xl text-3xl font-bold leading-tight text-white sm:text-4xl">
            Discover Ethiopia, one destination at a time
          </h1>
          <p className="mt-2 max-w-lg text-sm text-stone-200">
            Browse destinations, compare costs and temperatures, and save the tours you want to take.
          </p>
        </div>
      </section>

      <section className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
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
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={`${inputClass} sm:w-44`}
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
          className={`${inputClass} sm:w-44`}
          aria-label="Filter by state"
        >
          <option value="">All states</option>
          {STATE_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </section>

      {error && (
        <div className="mt-4">
          <Alert kind="error">{error}</Alert>
        </div>
      )}

      {destinations === null && !error ? (
        <Spinner label="Loading destinations..." />
      ) : visible.length === 0 && !error ? (
        <div className="mt-6">
          <EmptyState
            title="No destinations found"
            body={
              query.trim() || category || state
                ? "Try adjusting your search or clearing the filters."
                : "No destinations are available yet. Ask an admin to add destinations from the Admin page."
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((d) => (
            <article
              key={d.id}
              className="group overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <button type="button" onClick={() => onSelect(d)} className="block w-full text-left">
                <img
                  src={destinationImage(d)}
                  alt={d.name}
                  className="h-40 w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="p-4">
                  <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                    {d.category}
                  </span>
                  <h3 className="mt-2 font-semibold text-stone-900 group-hover:text-emerald-700">{d.name}</h3>
                  <p className="mt-1 flex items-center gap-1 text-sm text-stone-500">
                    <MapPin className="h-3.5 w-3.5" /> {d.state}
                  </p>
                  <div className="mt-3 flex items-center gap-4 text-xs text-stone-600">
                    <span className="flex items-center gap-1">
                      <Wallet className="h-3.5 w-3.5 text-emerald-600" /> ETB {d.estimatedCost.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Thermometer className="h-3.5 w-3.5 text-amber-600" /> {d.averageTemp}
                    </span>
                  </div>
                </div>
              </button>
              <div className="border-t border-stone-100 p-3 text-right">
                <button
                  type="button"
                  onClick={() => onPlan(d)}
                  className="text-sm font-medium text-emerald-700 hover:text-emerald-800"
                >
                  Plan this tour →
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

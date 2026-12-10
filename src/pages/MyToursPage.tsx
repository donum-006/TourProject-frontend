import { useEffect, useMemo, useState } from "react";
import { deleteTour, getMyTours, searchMyTours } from "../api/client";
import type { Destination, SavedTourResponse } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { Alert, Button, EmptyState, Spinner, inputClass } from "../components/ui";
import { destinationImage } from "../lib/images";
import { CalendarDays, MapPin, Notebook, Search, Trash2 } from "lucide-react";

const CATEGORY_OPTIONS = ["Historical", "Nature", "Cultural", "Religious", "Adventure"];
const STATE_OPTIONS = ["Oromia", "Amhara", "Tigray", "SNNPR", "Afar", "Somali", "Addis Ababa"];

interface Props {
destinations: Destination[];
onPlan: (destination: Destination) => void;
onBrowse: () => void;
}

export default function MyToursPage({ destinations, onPlan, onBrowse }: Props) {
const { credentials } = useAuth();
const [tours, setTours] = useState<SavedTourResponse[] | null>(null);
const [error, setError] = useState<string | null>(null);
const [q, setQ] = useState("");
const [category, setCategory] = useState("");
const [state, setState] = useState("");
const [deletingId, setDeletingId] = useState<number | null>(null);

useEffect(() => {
if (!credentials) return;
let active = true;
setError(null);
const filters = { q, category, state };
const hasFilters = Boolean(q || category || state);
const load = hasFilters ? searchMyTours(credentials, filters) : getMyTours(credentials);
load
  .then((data) => {
    if (active) setTours(data);
  })
  .catch((err: unknown) => {
    if (active) {
      setError(err instanceof Error ? err.message : "Could not load your tours.");
      setTours([]);
    }
  });
return () => {
  active = false;
};
}, [credentials, q, category, state]);

const destinationById = useMemo(() => {
const map = new Map<number, Destination>();
for (const d of destinations) map.set(d.id, d);
return map;
}, [destinations]);

async function handleDelete(tourId: number) {
if (!credentials) return;
setDeletingId(tourId);
try {
  await deleteTour(credentials, tourId);
  setTours((prev) => (prev ? prev.filter((t) => t.id !== tourId) : prev));
} catch (err) {
  setError(err instanceof Error ? err.message : "Could not delete this tour.");
} finally {
  setDeletingId(null);
}
}

if (!credentials) {
return (
  <EmptyState
    title="Sign in to see your tours"
    body="Use the Sign in button in the header to log in, then your saved tours will appear here."
  />
);
}

return (
<div>
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold text-stone-900">My Tours</h1>
      <p className="mt-1 text-sm text-stone-500">
        Tours you saved, {credentials.username}. Plan dates and keep notes for each trip.
      </p>
    </div>
    <Button onClick={onBrowse}>Browse destinations</Button>
  </div>

  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
    <div className="relative flex-1">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
      <input
        type="text"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search your tours..."
        className={`${inputClass} pl-9`}
      />
    </div>
    <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${inputClass} sm:w-44`} aria-label="Filter by category">
      <option value="">All categories</option>
      {CATEGORY_OPTIONS.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
    <select value={state} onChange={(e) => setState(e.target.value)} className={`${inputClass} sm:w-44`} aria-label="Filter by state">
      <option value="">All states</option>
      {STATE_OPTIONS.map((s) => (
        <option key={s} value={s}>
          {s}
        </option>
      ))}
    </select>
  </div>

  {error && (
    <div className="mt-4">
      <Alert kind="error">{error}</Alert>
    </div>
  )}

  {tours === null && !error ? (
    <Spinner label="Loading your tours..." />
  ) : tours !== null && tours.length === 0 && !error ? (
    <div className="mt-6">
      <EmptyState
        title="No saved tours yet"
        body="Find a destination you love and tap 'Plan this tour' to add it here."
      />
    </div>
  ) : (
    <ul className="mt-6 space-y-4">
      {(tours ?? []).map((tour) => {
        const raw = tour as SavedTourResponse & {
          destination?: Destination;
          destinationID?: number;
          destinationId?: number;
        };
        const destId = raw.destination?.id ?? raw.destinationID ?? raw.destinationId;
        const destination = raw.destination ?? (destId !== undefined ? destinationById.get(destId) : undefined);
        const heading = destination?.name ?? (destId !== undefined ? `Destination #${destId}` : `Tour #${tour.id}`);
        return (
          <li
            key={tour.id}
            className="flex flex-col gap-4 rounded-2xl border border-stone-200/90 bg-white p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center"
          >
            {destination && (
              <img
                src={destinationImage(destination)}
                alt={destination.name}
                className="h-28 w-full shrink-0 rounded-xl object-cover sm:h-24 sm:w-36"
              />
            )}
            <div className="flex-1">
              <h3 className="font-semibold text-stone-900">{heading}</h3>
              {destination && (
                <p className="mt-0.5 flex items-center gap-1 text-sm text-stone-500">
                  <MapPin className="h-3.5 w-3.5" /> {destination.state} · {destination.category}
                </p>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-stone-600">
                <span className="flex items-center gap-1">
                  <CalendarDays className="h-4 w-4 text-emerald-600" />
                  {tour.plannedDate ?? "No date planned yet"}
                </span>
              </div>
              {tour.notes && (
                <p className="mt-2 flex items-start gap-1.5 text-sm text-stone-500">
                  <Notebook className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" /> {tour.notes}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {destination && (
                <Button size="sm" variant="secondary" onClick={() => onPlan(destination)}>
                  Edit plan
                </Button>
              )}
              <Button
                size="sm"
                variant="danger"
                loading={deletingId === tour.id}
                onClick={() => handleDelete(tour.id)}
              >
                <Trash2 className="h-4 w-4" /> Remove
              </Button>
            </div>
          </li>
        );
      })}
    </ul>
  )}
</div>
);
}

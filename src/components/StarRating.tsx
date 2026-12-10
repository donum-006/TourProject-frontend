import { useState } from "react";
import { Star } from "lucide-react";

export function RatingBadge({
  average,
  count,
  compact = false,
}: {
  average: number;
  count: number;
  compact?: boolean;
}) {
  if (count === 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-500">
        <Star className="h-3.5 w-3.5 text-stone-400" />
        {compact ? "No ratings" : "No ratings yet"}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-200/80">
      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
      <span>{average.toFixed(1)}</span>
      <span className="text-amber-700/80">({count})</span>
    </span>
  );
}

export function StarInput({
  value,
  onChange,
  disabled = false,
}: {
  value: number;
  onChange: (stars: number) => void;
  disabled?: boolean;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const activeValue = hovered ?? value;

  return (
    <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="Destination rating">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= activeValue;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            disabled={disabled}
            onClick={() => onChange(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(null)}
            className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Star
              className={`h-6 w-6 transition-colors ${
                filled ? "fill-amber-400 text-amber-500" : "text-stone-300"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}

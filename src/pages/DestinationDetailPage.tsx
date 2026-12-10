import { useEffect, useState } from "react";
import { searchDestinationById } from "../api/client";
import type { Destination } from "../api/types";
import { Alert, Button, Spinner } from "../components/ui";
import { destinationImage } from "../lib/images";
import { ArrowLeft, CalendarPlus, MapPin, Thermometer, Users, Wallet } from "lucide-react";

interface Props {
  destinationId: number;
  onBack: () => void;
  onPlan: (destination: Destination) => void;
  onEdit: (destination: Destination) => void;
  onDelete: (destination: Destination) => void;
}

export default function DestinationDetailPage({
  destinationId,
  onBack,
  onPlan,
  onEdit,
  onDelete,
}: Props) {
  const [destination, setDestination] = useState<Destination | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setError(null);
    setDestination(null);
    searchDestinationById(destinationId)
      .then((d) => {
        if (active) setDestination(d);
      })
      .catch(() => {
        if (active) setError("Could not load this destination. Check that the backend is running.");
      });
    return () => {
      active = false;
    };
  }, [destinationId]);

  if (error) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Alert kind="error">{error}</Alert>
      </div>
    );
  }

  if (!destination) {
    return <Spinner label="Loading destination..." />;
  }

  const facts = [
    { icon: MapPin, label: "State", value: destination.state },
    { icon: Users, label: "Nearby cities", value: destination.nearbyCities },
    {
      icon: Wallet,
      label: "Estimated cost",
      value: `ETB ${destination.estimatedCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
    },
    { icon: Thermometer, label: "Average temperature", value: destination.averageTemp },
    {
      icon: Wallet,
      label: "Distance from Addis",
      value: `${destination.distanceFromAddis} km`,
    },
  ];

  return (
    <div>
      <Button variant="ghost" onClick={onBack} className="mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to destinations
      </Button>

      <article className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm">
        <div className="aspect-[16/9] max-h-96 w-full overflow-hidden bg-stone-100">
          <img
            src={destinationImage(destination)}
            alt={destination.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 ring-1 ring-inset ring-emerald-200/70">
                {destination.category}
              </span>
              <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                {destination.name}
              </h1>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => onPlan(destination)}>
                <CalendarPlus className="h-4 w-4" /> Plan this tour
              </Button>
            </div>
          </div>

          <p className="mt-4 max-w-2xl leading-relaxed text-stone-600">{destination.description}</p>

          <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label} className="rounded-xl border border-stone-200 bg-stone-50 p-4">
                <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-stone-500">
                  <f.icon className="h-4 w-4 text-emerald-600" /> {f.label}
                </dt>
                <dd className="mt-1 text-sm font-medium text-stone-900">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </article>
    </div>
  );
}

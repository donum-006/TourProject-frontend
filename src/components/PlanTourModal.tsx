import { useState } from "react";
import { cleanErrorMessage, createTour } from "../api/client";
import type { Destination } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { Alert, Button, Field, Modal, inputClass } from "../components/ui";
import { destinationImage } from "../lib/images";
import { CalendarDays, Notebook } from "lucide-react";

interface Props {
  destination: Destination;
  onClose: () => void;
  onSaved: () => void;
}

export default function PlanTourModal({ destination, onClose, onSaved }: Props) {
  const { credentials } = useAuth();
  const [plannedDate, setPlannedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function handleSubmit() {
    if (!credentials) {
      setError("Please sign in first to save a tour.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await createTour(credentials, {
        destinationID: destination.id,
        plannedDate: plannedDate || null,
        notes: notes.trim() ? notes.trim() : null,
      });
      setSaved(true);
      onSaved();
    } catch (err) {
      const rawMessage = err instanceof Error ? err.message : "Could not save this tour.";
      const cleanedMessage = cleanErrorMessage(rawMessage);
      setError(cleanedMessage || "Could not save this tour.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Plan a tour" onClose={onClose}>
      <div className="mb-4 flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-3">
        <img
          src={destinationImage(destination)}
          alt={destination.name}
          className="h-14 w-20 shrink-0 rounded-lg object-cover"
        />
        <div className="min-w-0">
          <p className="truncate font-semibold text-stone-900">{destination.name}</p>
          <p className="text-sm text-stone-500">
            {destination.state} · ETB {destination.estimatedCost.toLocaleString()} estimated
          </p>
        </div>
      </div>

      {saved ? (
        <div className="space-y-4">
          <Alert kind="success">
            Tour saved. You can see it (and edit the date or notes) on the My Tours page.
          </Alert>
          <div className="flex justify-end">
            <Button onClick={onClose}>Close</Button>
          </div>
        </div>
      ) : (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void handleSubmit();
          }}
        >
          {!credentials && (
            <Alert kind="info">You need to sign in before the tour can be saved.</Alert>
          )}
          <Field label="Planned date" hint="Optional — you can decide later.">
            <input
              type="date"
              className={inputClass}
              value={plannedDate}
              onChange={(e) => setPlannedDate(e.target.value)}
            />
          </Field>
          <Field label="Notes" hint="Optional — things to remember for this trip.">
            <textarea
              className={`${inputClass} min-h-24`}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Pack warm clothes, book the morning bus..."
            />
          </Field>

          {error && <Alert kind="error">{error}</Alert>}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={saving} disabled={!credentials}>
              <CalendarDays className="h-4 w-4" /> Save tour
            </Button>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-stone-400">
            <Notebook className="h-3.5 w-3.5" /> Saved tours appear under "My Tours" for your account.
          </p>
        </form>
      )}
    </Modal>
  );
}

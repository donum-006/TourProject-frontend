import ConfirmModal from "../components/ConfirmModal";
import { useEffect, useState } from "react";
import {
  ApiError,
  deleteDestination,
  getDestinations,
  saveDestination,
  updateDestination,
} from "../api/client";
import type { Destination, DestinationInput } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { Alert, Button, Field, Modal, Spinner, inputClass } from "../components/ui";
import { destinationImage } from "../lib/images";
import { Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";

type Pending = { kind: "create" } | { kind: "edit"; destination: Destination } | null;

const EMPTY_FORM: DestinationInput = {
  name: "",
  state: "",
  nearbyCities: "",
  distanceFromAddis: 0,
  averageTemp: "",
  estimatedCost: 0,
  category: "",
  description: "",
};

export default function AdminPage({ onDataChanged }: { onDataChanged: () => void }) {
  const { credentials, isAdmin, setIsAdmin, signUpAdmin } = useAuth();
  const [pending, setPending] = useState<Pending>(null);
  const [form, setForm] = useState<DestinationInput>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [adminUsername, setAdminUsername] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminMessage, setAdminMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [promoting, setPromoting] = useState(false);

  if (!credentials || !isAdmin) {
    return (
      <Alert kind="info">
        Sign in with an admin account to manage destinations. The admin tools appear here once you
        are signed in with admin permissions.
      </Alert>
    );
  }

  function openCreate() {
    setForm(EMPTY_FORM);
    setPending({ kind: "create" });
  }

  function openEdit(d: Destination) {
    const { id: _id, ...rest } = d;
    setForm(rest);
    setFormError(null);
    setPending({ kind: "edit", destination: d });
  }

  async function handleSave() {
    if (!credentials) return;
    setSaving(true);
    setFormError(null);
    const body: DestinationInput = {
      ...form,
      name: form.name.trim(),
      state: form.state.trim(),
      nearbyCities: form.nearbyCities.trim(),
      averageTemp: form.averageTemp.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
    };
    try {
      if (pending && pending.kind === "edit") {
        await updateDestination(credentials, pending.destination.id, body);
      } else {
        await saveDestination(credentials, body);
      }
      setPending(null);
      setIsAdmin(true);
      onDataChanged();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (
        (err instanceof ApiError && err.status === 403) ||
        msg.includes("403") ||
        msg.toLowerCase().includes("forbidden")
      ) {
        setIsAdmin(false);
      }
      setFormError(err instanceof Error ? err.message : "Could not save the destination.");
    } finally {
      setSaving(false);
    }
  }

  const [pendingDelete, setPendingDelete] = useState<Destination | null>(null);
const [deleting, setDeleting] = useState(false);

function handleDelete(d: Destination) {
if (!credentials) return;
setPendingDelete(d);
}

async function confirmPendingDelete() {
if (!credentials || !pendingDelete) return;
setDeleting(true);
try {
  await deleteDestination(credentials, pendingDelete.id);
  setPendingDelete(null);
  onDataChanged();
} catch (err) {
  console.error("Failed to delete destination:", err);
  setPendingDelete(null);
} finally {
  setDeleting(false);
}
}

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Admin</h1>
          <p className="mt-1 text-sm text-stone-500">
            Create, edit, or remove destinations. The backend rejects these actions unless your
            account has the admin role.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" /> New destination
        </Button>
      </div>

      <AdminDestinationList onEdit={openEdit} onDelete={handleDelete} />

      <div className="mt-10 max-w-md space-y-3 rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 font-semibold text-stone-900">
          <ShieldCheck className="h-5 w-5 text-emerald-600" /> Create admin account
        </h2>
        <Field label="New admin username">
          <input
            className={inputClass}
            value={adminUsername}
            onChange={(e) => setAdminUsername(e.target.value)}
            autoComplete="off"
          />
        </Field>
        <Field label="New admin password">
          <input
            className={inputClass}
            type="password"
            value={adminPassword}
            onChange={(e) => setAdminPassword(e.target.value)}
            autoComplete="new-password"
          />
        </Field>
        <Button
          loading={promoting}
          disabled={!adminUsername.trim() || !adminPassword}
          onClick={async () => {
            setPromoting(true);
            setAdminMessage(null);
            const result = await signUpAdmin(adminUsername.trim(), adminPassword);
            setAdminMessage({
              ok: result.ok,
              text: result.ok
                ? `Admin account "${adminUsername.trim()}" created on the backend.`
                : result.conflict
                  ? `An admin account with username "${adminUsername.trim()}" already exists.`
                  : "Could not create the admin account. Your account must already be an admin.",
            });
            setPromoting(false);
          }}
        >
          Create admin account
        </Button>
        {adminMessage && (
          <Alert kind={adminMessage.ok ? "success" : "error"}>{adminMessage.text}</Alert>
        )}
      </div>

      {pending && (
        <Modal
          title={pending.kind === "create" ? "New destination" : `Edit ${pending.destination.name}`}
          onClose={() => setPending(null)}
        >
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              void handleSave();
            }}
          >
            <Field label="Name">
              <input
                className={inputClass}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="State">
                <input
                  className={inputClass}
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  required
                />
              </Field>
              <Field label="Category">
                <input
                  className={inputClass}
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  required
                />
              </Field>
            </div>
            <Field label="Nearby cities">
              <input
                className={inputClass}
                value={form.nearbyCities}
                onChange={(e) => setForm({ ...form, nearbyCities: e.target.value })}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Distance from Addis (km)" hint="Numbers only, e.g. 120.5">
                <input
                  className={inputClass}
                  type="number"
                  step="0.01"
                  value={form.distanceFromAddis}
                  onChange={(e) => setForm({ ...form, distanceFromAddis: Number(e.target.value) })}
                  required
                />
              </Field>
              <Field label="Average temperature" hint="Free text, e.g. 20-25°C">
                <input
                  className={inputClass}
                  value={form.averageTemp}
                  onChange={(e) => setForm({ ...form, averageTemp: e.target.value })}
                />
              </Field>
            </div>
            <Field label="Estimated cost (ETB)">
              <input
                className={inputClass}
                type="number"
                step="0.01"
                value={form.estimatedCost}
                onChange={(e) => setForm({ ...form, estimatedCost: Number(e.target.value) })}
                required
              />
            </Field>
            <Field label="Description">
              <textarea
                className={`${inputClass} min-h-24`}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </Field>

            {formError && <Alert kind="error">{formError}</Alert>}

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setPending(null)}>
                Cancel
              </Button>
              <Button type="submit" loading={saving}>
                {pending.kind === "create" ? "Create destination" : "Save changes"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {pendingDelete && (

          
        <ConfirmModal

          
        title="Delete destination"

          
          itemName={pendingDelete?.name ?? ""}

          
          confirmLabel="Delete"

          
          loading={deleting}

          
          onConfirm={confirmPendingDelete}

          
          onCancel={() => { if (!deleting) setPendingDelete(null); }}

          
        />

          
      )}
    </div>
  );
}

function AdminDestinationList({
  onEdit,
  onDelete,
}: {
  onEdit: (d: Destination) => void;
  onDelete: (d: Destination) => void;
}) {
  const [destinations, setDestinations] = useState<Destination[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getDestinations()
      .then(setDestinations)
      .catch(() => setError("Could not load destinations. Check that the backend is running."));
  }, []);

  if (error) return <Alert kind="error">{error}</Alert>;
  if (!destinations) return <Spinner label="Loading destinations..." />;


  

  return (
    <ul className="mt-6 space-y-3">
      {destinations.map((d) => (
        <li
          key={d.id}
          className="flex items-center gap-4 rounded-2xl border border-stone-200/90 bg-white p-3.5 shadow-sm"
        >
          <img
            src={destinationImage(d)}
            alt={d.name}
            className="h-14 w-20 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-stone-900">{d.name}</p>
            <p className="truncate text-sm text-stone-500">
              {d.state} · {d.category} · ID {d.id}
            </p>
    </div>
          <Button size="sm" variant="secondary" onClick={() => onEdit(d)}>
            <Pencil className="h-4 w-4" /> Edit
          </Button>
          <Button size="sm" variant="danger" onClick={() => onDelete(d)}>
            <Trash2 className="h-4 w-4" /> Delete
          </Button>
        </li>
      ))}
    </ul>
  );
}


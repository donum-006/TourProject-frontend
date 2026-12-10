import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { Alert, Button, Field, Modal, inputClass } from "../components/ui";
import type { ReactNode } from "react";

type Mode = "signin" | "signup";

interface Props {
  mode: Mode;
  onClose: () => void;
  onSwitch: (mode: Mode) => void;
  onSignedIn: () => void;
}

export default function AuthModal({ mode, onClose, onSwitch, onSignedIn }: Props) {
  const { signIn, signUp } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const headings: Record<Mode, { title: string; body: string }> = {
    signin: {
      title: "Sign in",
      body: "Sign in with your TourProject account to save and manage your tours.",
    },
    signup: {
      title: "Create account",
      body: "Create a free account. You can browse destinations even without one.",
    },
  };

  async function handleSubmit() {
setBusy(true);
setError(null);
const trimmedUsername = username.trim();
if (!trimmedUsername || /\s/.test(trimmedUsername)) {
  setError("Invalid username.");
  setBusy(false);
  return;
}
if (mode === "signup" && password !== confirm) {
  setError("Passwords do not match.");
  setBusy(false);
  return;
}
if (mode === "signin") {
  const ok = await signIn(trimmedUsername, password);
  setBusy(false);
  if (ok) {
    onSignedIn();
    onClose();
  } else {
    setError(
      "Sign in failed. Check your username and password (they are verified against your Spring Boot backend).",
    );
  }
} else {
  const result = await signUp(trimmedUsername, password);
  setBusy(false);
  if (result.ok) {
    onSignedIn();
    onClose();
  } else {
    setError(
      result.message
        ? result.message
        : result.conflict
          ? "Could not create the account. The username may already be taken."
          : "Could not create the account. Check your username and password and try again.",
    );
  }
}
}
  return (
    <Modal title={headings[mode].title} onClose={onClose}>
      <p className="mb-4 text-sm text-stone-500">{headings[mode].body}</p>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          void handleSubmit();
        }}
      >
        <Field label="Username">
          <input
            className={inputClass}
            value={username}
            onChange={(e) => {
  setUsername(e.target.value);
  if (error) setError(null);
}}
            autoComplete="username"
            required
          />
        </Field>
        <Field label="Password">
          <input
            className={inputClass}
            type="password"
            value={password}
            onChange={(e) => {
  setPassword(e.target.value);
  if (error) setError(null);
}}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            required
          />
        </Field>
        {mode === "signup" && (
          <Field label="Confirm password">
            <input
              className={inputClass}
              type="password"
              value={confirm}
              onChange={(e) => {
  setConfirm(e.target.value);
  if (error) setError(null);
}}
              autoComplete="new-password"
              required
            />
          </Field>
        )}

        {error && <Alert kind="error">{error}</Alert>}

        <Button type="submit" loading={busy} className="w-full">
          {mode === "signin" ? "Sign in" : "Create account"}
        </Button>
      </form>
      <div className="mt-4 text-center text-sm text-stone-500">
        {mode === "signin" ? (
          <p>
            No account yet?{" "}
            <SwitchLink onClick={() => onSwitch("signup")}>Create one</SwitchLink>
          </p>
        ) : (
          <p>
            Already have an account?{" "}
            <SwitchLink onClick={() => onSwitch("signin")}>Sign in</SwitchLink>
          </p>
        )}
      </div>
    </Modal>
  );
}

function SwitchLink({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="font-medium text-emerald-700 hover:text-emerald-800"
    >
      {children}
    </button>
  );
}

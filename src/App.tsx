import { useCallback, useEffect, useState } from "react";
import { getDestinations } from "./api/client";
import type { Destination } from "./api/types";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import AuthModal from "./components/AuthModal";
import PlanTourModal from "./components/PlanTourModal";
import DestinationsPage from "./pages/DestinationsPage";
import DestinationDetailPage from "./pages/DestinationDetailPage";
import MyToursPage from "./pages/MyToursPage";
import AdminPage from "./pages/AdminPage";
import { LogOut, Map, Shield, Sparkles } from "lucide-react";

type Page = "destinations" | "detail" | "tours" | "admin";

function Shell() {
  const { credentials, isAdmin, signOut } = useAuth();
  const [page, setPage] = useState<Page>("destinations");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [authModal, setAuthModal] = useState<"signin" | "signup" | null>(null);
  const [planTarget, setPlanTarget] = useState<Destination | null>(null);

  const reloadDestinations = useCallback(() => {
    getDestinations()
      .then(setDestinations)
      .catch(() => setDestinations([]));
  }, []);

  useEffect(reloadDestinations, [reloadDestinations]);

  const selected = destinations.find((d) => d.id === selectedId) ?? null;

  const navItems: { key: Page; label: string; icon: typeof Map }[] = [
  { key: "destinations", label: "Destinations", icon: Map },
  { key: "tours", label: "My Tours", icon: Sparkles },
  ...(isAdmin ? [{ key: "admin" as const, label: "Admin", icon: Shield }] : []),
];
  useEffect(() => {
  if (!isAdmin && page === "admin") {
    setPage("destinations");
  }
}, [isAdmin, page]);

  function openDetail(d: Destination) {
    setSelectedId(d.id);
    setPage("detail");
  }

  function openPlan(d: Destination) {
    setPlanTarget(d);
  }

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setPage("destinations")}
            className="flex items-center gap-2 text-lg font-bold text-stone-900"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Map className="h-4 w-4" />
            </span>
            TourProject
          </button>

          <nav className="hidden items-center gap-1 sm:flex">
            {navItems.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setPage(key)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  page === key
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {credentials ? (
              <>
                <span className="hidden text-sm text-stone-600 md:inline">
                  {credentials.username}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                >
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setAuthModal("signin")}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModal("signup")}
                  className="rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>

        <nav className="flex gap-1 border-t border-stone-100 px-4 py-2 sm:hidden">
          {navItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => setPage(key)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-medium ${
                page === key ? "bg-emerald-50 text-emerald-700" : "text-stone-600"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 pb-16 sm:px-6">
        {page === "destinations" && (
          <DestinationsPage onSelect={openDetail} onPlan={openPlan} />
        )}
        {page === "detail" && selectedId !== null && (
          <DestinationDetailPage
            destinationId={selectedId}
            onBack={() => setPage("destinations")}
            onPlan={openPlan}
            onEdit={(d) => setPage("admin")}
            onDelete={() => {
              setPage("destinations");
              reloadDestinations();
            }}
          />
        )}
        {page === "tours" && (
          <MyToursPage destinations={destinations} onPlan={openPlan} onBrowse={() => setPage("destinations")} />
        )}
        {page === "admin" && isAdmin && <AdminPage onDataChanged={reloadDestinations} />}
      </main>

      <footer className="border-t border-stone-200 bg-white py-6 text-center text-sm text-stone-500">
        TourProject — exploring Ethiopia, powered by your Spring Boot API.
      </footer>

      {authModal && (
        <AuthModal
          mode={authModal}
          onClose={() => setAuthModal(null)}
          onSwitch={(m) => setAuthModal(m)}
          onSignedIn={reloadDestinations}
        />
      )}

      {planTarget && (
        <PlanTourModal
          destination={planTarget}
          onClose={() => setPlanTarget(null)}
          onSaved={reloadDestinations}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}

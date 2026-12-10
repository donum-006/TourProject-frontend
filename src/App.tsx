import { useCallback, useEffect, useState } from "react";
import { getDestinations } from "./api/client";
import type { Destination } from "./api/types";
import { AuthProvider, useAuth } from "./auth/AuthContext";
import AuthModal from "./components/AuthModal";
import Footer from "./components/Footer";
import PlanTourModal from "./components/PlanTourModal";
import { ToastProvider } from "./components/Toast";
import DestinationsPage from "./pages/DestinationsPage";
import DestinationDetailPage from "./pages/DestinationDetailPage";
import MyToursPage from "./pages/MyToursPage";
import AdminPage from "./pages/AdminPage";
import { Compass, LogOut, Map, Shield, Sparkles, User } from "lucide-react";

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
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900 selection:bg-emerald-100 selection:text-emerald-900">
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setPage("destinations")}
            className="flex shrink-0 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Compass className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block whitespace-nowrap text-base font-bold tracking-tight text-stone-900 sm:text-lg">
                Wayfarer Ethiopia
              </span>
              <span className="hidden whitespace-nowrap text-[11px] font-medium text-stone-500 lg:block">
                Explore Ethiopia&apos;s Landscapes &amp; Heritage
              </span>
            </span>
          </button>

          <nav aria-label="Main navigation" className="hidden items-center gap-1.5 sm:flex">
            {navItems.map(({ key, label, icon: Icon }) => {
              const active = page === key || (key === "destinations" && page === "detail");
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPage(key)}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    active
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80"
                      : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" /> {label}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {credentials ? (
              <>
                <span className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700 md:inline-flex">
                  <User className="h-3.5 w-3.5 text-emerald-600" />
                  {credentials.username}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <LogOut className="h-4 w-4 shrink-0" /> Sign out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setAuthModal("signin")}
                  className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => setAuthModal("signup")}
                  className="whitespace-nowrap rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>

        <nav
          aria-label="Mobile navigation"
          className="flex gap-1 border-t border-stone-100 bg-stone-50/70 px-4 py-2 sm:hidden"
        >
          {navItems.map(({ key, label, icon: Icon }) => {
            const active = page === key || (key === "destinations" && page === "detail");
            return (
              <button
                key={key}
                type="button"
                onClick={() => setPage(key)}
                className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/80"
                    : "text-stone-600 hover:bg-white"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" /> {label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 pb-16 sm:px-6">
        {page === "destinations" && (
          <DestinationsPage onSelect={openDetail} onPlan={openPlan} />
        )}
        {page === "detail" && selectedId !== null && (
          <DestinationDetailPage
            destinationId={selectedId}
            onBack={() => setPage("destinations")}
            onPlan={openPlan}
            onEdit={() => setPage("admin")}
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

      <Footer isAdmin={isAdmin} onNavigate={(nextPage) => setPage(nextPage)} />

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
      <ToastProvider>
        <Shell />
      </ToastProvider>
    </AuthProvider>
  );
}

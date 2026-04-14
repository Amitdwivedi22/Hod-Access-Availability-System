import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/AuthContext";

function DashboardShell({ roleLabel, title, description, children }) {
  const { logout, user } = useAuth();
  const { pushToast } = useToast();

  const handleLogout = () => {
    logout();
    pushToast({
      title: "Signed out",
      message: "Your session has been cleared successfully.",
    });
  };

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#15324a_0%,#0c1726_45%,#060b12_100%)] text-white">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-white/5 px-5 py-5 shadow-2xl shadow-black/20 backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#d8a341] text-lg font-black tracking-[0.18em] text-slate-950">
              GM
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-200">{roleLabel}</p>
              <h1 className="text-2xl font-bold text-white">{title}</h1>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 sm:items-end">
            <div className="text-sm text-slate-300">
              <span className="font-semibold text-white">{user?.name}</span>
              {` • ${user?.email} • ${user?.department || "General Administration"}`}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
            >
              Logout
            </button>
          </div>
        </header>

        <section className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl shadow-black/10 backdrop-blur-md sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#d8a341]">Overview</p>
            <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">{title}</h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300">{description}</p>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#d8a341]/20 via-white/5 to-white/0 p-6 shadow-2xl shadow-black/10 backdrop-blur-md sm:p-8">
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}

export default DashboardShell;

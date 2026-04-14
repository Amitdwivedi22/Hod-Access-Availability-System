import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

function UserDirectory({ department, initialRole = "", title = "User Directory" }) {
  const { apiBaseUrl } = useAuth();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState(initialRole);
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const abortController = new AbortController();

    const loadUsers = async () => {
      try {
        setIsLoading(true);

        const query = new URLSearchParams();

        if (department) {
          query.set("department", department);
        }

        if (role) {
          query.set("role", role);
        }

        if (search.trim()) {
          query.set("search", search.trim());
        }

        const response = await fetch(`${apiBaseUrl}/api/users?${query.toString()}`, {
          signal: abortController.signal,
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Unable to load users.");
        }

        const payload = await response.json();
        setUsers(payload.data || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          setUsers([]);
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    const timeoutId = window.setTimeout(loadUsers, 250);

    return () => {
      abortController.abort();
      window.clearTimeout(timeoutId);
    };
  }, [apiBaseUrl, department, role, search]);

  return (
    <section className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5 shadow-xl shadow-slate-950/20 backdrop-blur">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-100">Search & Filter</p>
          <h3 className="mt-2 text-xl font-bold text-white">{title}</h3>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email"
            className="rounded-2xl border border-white/10 bg-slate-950/30 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-400 focus:border-amber-300"
          />
          <select
            value={role}
            onChange={(event) => setRole(event.target.value)}
            className="rounded-2xl border border-white/10 bg-slate-950/30 px-4 py-3 text-sm text-white outline-none focus:border-amber-300"
          >
            <option value="">All roles</option>
            <option value="faculty">Faculty</option>
            <option value="student">Student</option>
            <option value="hod">HOD</option>
          </select>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {isLoading ? <p className="text-sm text-slate-300">Loading users...</p> : null}

        {!isLoading && users.length === 0 ? <p className="text-sm text-slate-300">No users matched your filters.</p> : null}

        {users.map((user) => (
          <article key={user._id} className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-white">{user.name}</p>
                <p className="text-sm text-slate-300">{user.email}</p>
              </div>
              <div className="text-sm text-slate-300">
                <span className="rounded-full border border-white/10 px-3 py-1 uppercase tracking-[0.14em]">
                  {user.role}
                </span>
                <span className="ml-2">{user.department}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default UserDirectory;

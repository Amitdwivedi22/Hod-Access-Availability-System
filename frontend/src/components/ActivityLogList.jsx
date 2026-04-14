import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../context/AuthContext";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL || "http://localhost:5000";

function ActivityLogList({ department }) {
  const { apiBaseUrl } = useAuth();
  const [logs, setLogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const abortController = new AbortController();

    const loadLogs = async () => {
      try {
        const query = new URLSearchParams();

        if (department) {
          query.set("department", department);
        }

        const response = await fetch(`${apiBaseUrl}/api/status/logs?${query.toString()}`, {
          signal: abortController.signal,
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Unable to load activity logs.");
        }

        const payload = await response.json();
        setLogs(payload.data || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          setLogs([]);
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    loadLogs();

    return () => {
      abortController.abort();
    };
  }, [apiBaseUrl, department]);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });

    socket.on("activityLogged", (activity) => {
      if (department && activity.department !== department) {
        return;
      }

      setLogs((currentLogs) => [activity, ...currentLogs].slice(0, 20));
    });

    return () => {
      socket.off("activityLogged");
      socket.disconnect();
    };
  }, [department]);

  return (
    <section className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5 shadow-xl shadow-slate-950/20 backdrop-blur">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.22em] text-brand-100">Activity Logs</p>
          <h3 className="mt-2 text-xl font-bold text-white">Recent status changes</h3>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {isLoading ? <p className="text-sm text-slate-300">Loading activity history...</p> : null}

        {!isLoading && logs.length === 0 ? (
          <p className="text-sm text-slate-300">No activity logs are available for this department yet.</p>
        ) : null}

        {logs.map((log) => (
          <article key={log._id} className="rounded-2xl border border-white/10 bg-slate-950/30 p-4">
            <p className="text-sm font-semibold text-white">
              {log.actor?.name || "Unknown user"} updated {log.department}
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Status: {log.metadata?.status || "Not Available"}
              {log.metadata?.timeSlots?.length ? ` • ${log.metadata.timeSlots.map((slot) => slot.label).join(", ")}` : ""}
            </p>
            <p className="mt-2 text-xs uppercase tracking-[0.18em] text-slate-400">
              {new Date(log.createdAt).toLocaleString()}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default ActivityLogList;

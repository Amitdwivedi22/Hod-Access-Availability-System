import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import StatusCard from "./StatusCard";
import { useToast } from "../context/ToastContext";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_BASE_URL;

const defaultStatus = {
  status: "Not Available",
  lastUpdatedAt: null,
  updatedBy: null,
};

const buildStatusDescription = (statusData) => {
  if (!statusData.lastUpdatedAt) {
    return "No HOD status has been published yet.";
  }

  const updatedAt = new Date(statusData.lastUpdatedAt).toLocaleString();
  const updatedByName = statusData.updatedBy?.name || "the HOD";

  return `Last updated by ${updatedByName} on ${updatedAt}.`;
};

function LiveStatusPanel({ title = "Current Status", compact = false, department, showToasts = false }) {
  const [currentStatus, setCurrentStatus] = useState(defaultStatus);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [statusError, setStatusError] = useState("");
  const { pushToast } = useToast();

  useEffect(() => {
    const abortController = new AbortController();

    const loadCurrentStatus = async () => {
      try {
        setStatusError("");

        const query = new URLSearchParams();

        if (department) {
          query.set("department", department);
        }

        const response = await fetch(`${API_BASE_URL}/api/status?${query.toString()}`, {
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load the current HOD status.");
        }

        const payload = await response.json();
        setCurrentStatus(payload.data || defaultStatus);
      } catch (error) {
        if (error.name === "AbortError") {
          return;
        }

        setStatusError(error.message || "Unable to load the current HOD status.");
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoadingStatus(false);
        }
      }
    };

    loadCurrentStatus();

    return () => {
      abortController.abort();
    };
  }, [department]);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });

    socket.on("statusUpdated", (updatedStatus) => {
      if (department && updatedStatus.department !== department) {
        return;
      }

      setCurrentStatus(updatedStatus);
      setStatusError("");
      setIsLoadingStatus(false);

      if (showToasts) {
        pushToast({
          title: `Status updated for ${updatedStatus.department}`,
          message: `${updatedStatus.status}${updatedStatus.timeSlots?.length ? ` • ${updatedStatus.timeSlots.map((slot) => slot.label).join(", ")}` : ""}`,
        });
      }
    });

    socket.on("connect_error", () => {
      setStatusError((currentError) => currentError || "Live status updates are temporarily unavailable.");
    });

    return () => {
      socket.off("statusUpdated");
      socket.off("connect_error");
      socket.disconnect();
    };
  }, [department, pushToast, showToasts]);

  return (
    <StatusCard
      title={title}
      value={isLoadingStatus ? "Loading..." : currentStatus.status}
      description={statusError || buildStatusDescription(currentStatus)}
      details={[
        currentStatus.department ? `Department: ${currentStatus.department}` : "",
        currentStatus.timeSlots?.length ? `Time Slots: ${currentStatus.timeSlots.map((slot) => slot.label).join(", ")}` : "Time Slots: Not specified",
      ].filter(Boolean)}
      compact={compact}
    />
  );
}

export default LiveStatusPanel;

import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function useDepartments() {
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    const abortController = new AbortController();

    const loadDepartments = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/status/departments`, {
          signal: abortController.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load departments");
        }

        const payload = await response.json();
        setDepartments(payload.data || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          setDepartments([]);
        }
      }
    };

    loadDepartments();

    return () => {
      abortController.abort();
    };
  }, []);

  return departments;
}

export default useDepartments;

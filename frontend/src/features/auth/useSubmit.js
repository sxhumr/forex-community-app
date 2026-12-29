import { useState } from "react";
import { errorMessage } from "../../services/http";

/** Tracks loading and error state around a form's API call. */
export function useSubmit(action, fallbackError) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await action();
    } catch (err) {
      setError(err.isAxiosError ? errorMessage(err, fallbackError) : err.message);
    } finally {
      setLoading(false);
    }
  };

  return { submit, error, loading };
}

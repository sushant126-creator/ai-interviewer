import { useState } from "react";

export function useAsync(operation) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function run(...args) {
    setLoading(true);
    setError(null);
    try {
      return await operation(...args);
    } catch (requestError) {
      setError(requestError);
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { loading, error, run };
}
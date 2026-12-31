import { useEffect, useState } from "react";

/** Lädt neu, sobald sich `key` ändert. Ältere Antworten überschreiben keine neueren. */
export function useData<T>(load: () => Promise<T>, key: unknown) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let stale = false;
    load().then(
      (d) => !stale && (setData(d), setError("")),
      (e: Error) => !stale && setError(e.message),
    );
    return () => {
      stale = true;
    };
  }, [key]);
  return { data, error };
}

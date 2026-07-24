import { useEffect, useState } from "react";
import { catalogService } from "@/features/catalog/api/catalogService";
import type { PribaSiteCatalogImmeubleRow } from "@/types/database";

interface UseProjectsResult {
  projects: PribaSiteCatalogImmeubleRow[];
  isLoading: boolean;
  error: string | null;
}

export function useProjects(): UseProjectsResult {
  const [projects, setProjects] = useState<PribaSiteCatalogImmeubleRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    setIsLoading(true);
    catalogService
      .listPublishedProjects()
      .then((data) => {
        if (isMounted) setProjects(data);
      })
      .catch((err: Error) => {
        if (isMounted) setError(err.message);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return { projects, isLoading, error };
}

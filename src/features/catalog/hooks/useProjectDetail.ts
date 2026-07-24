import { useEffect, useState } from "react";
import {
  catalogService,
  type ProjectDetail,
} from "@/features/catalog/api/catalogService";

interface UseProjectDetailResult {
  detail: ProjectDetail | null;
  isLoading: boolean;
  error: string | null;
  notFound: boolean;
}

export function useProjectDetail(slug: string | undefined): UseProjectDetailResult {
  const [detail, setDetail] = useState<ProjectDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) {
      setIsLoading(false);
      setNotFound(true);
      return;
    }

    let isMounted = true;
    setIsLoading(true);
    setNotFound(false);
    setError(null);

    catalogService
      .getProjectDetailBySlug(slug)
      .then((result) => {
        if (!isMounted) return;
        if (!result) {
          setNotFound(true);
          return;
        }
        setDetail(result);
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
  }, [slug]);

  return { detail, isLoading, error, notFound };
}

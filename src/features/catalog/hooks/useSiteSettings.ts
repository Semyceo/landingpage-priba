import { useEffect, useState } from "react";
import { catalogService } from "@/features/catalog/api/catalogService";

interface UseSiteSettingsResult {
  settings: Record<string, unknown>;
  isLoading: boolean;
  error: string | null;
}

export function useSiteSettings(): UseSiteSettingsResult {
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    catalogService
      .listSiteSettings()
      .then((data) => {
        if (isMounted) setSettings(data);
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

  return { settings, isLoading, error };
}

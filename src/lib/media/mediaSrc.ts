import { supabase } from "@/lib/supabase/client";
import { MEDIA_BUCKET, resolveMediaUrl } from "@/lib/media/resolveMediaUrl";

export function mediaSrc(media: {
  external_url?: string | null;
  storage_path?: string | null;
}): string {
  return resolveMediaUrl(media, (storagePath) => {
    const { data } = supabase.storage
      .from(MEDIA_BUCKET)
      .getPublicUrl(storagePath);
    return data.publicUrl;
  });
}

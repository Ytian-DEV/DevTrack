import type { SupabaseClient } from '@supabase/supabase-js';
import type { ProjectStep } from '@/types/database';

export const PROJECT_ASSETS_BUCKET = 'project-assets';
export const PROJECT_ASSET_URI_PREFIX = 'storage://project-assets/';

export function toProjectAssetUri(path: string): string {
  const normalized = path.replace(/^\/+/, '');
  return `${PROJECT_ASSET_URI_PREFIX}${normalized}`;
}

export function extractProjectAssetPath(urlOrPath: string | null | undefined): string | null {
  if (!urlOrPath) return null;
  const trimmed = urlOrPath.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith(PROJECT_ASSET_URI_PREFIX)) {
    const rest = trimmed.slice(PROJECT_ASSET_URI_PREFIX.length).replace(/^\/+/, '');
    return rest || null;
  }

  // Handle legacy Supabase public or signed URLs stored before private bucket hardening.
  const markerPublic = `/storage/v1/object/public/${PROJECT_ASSETS_BUCKET}/`;
  const markerSign = `/storage/v1/object/sign/${PROJECT_ASSETS_BUCKET}/`;

  for (const marker of [markerPublic, markerSign]) {
    const idx = trimmed.indexOf(marker);
    if (idx !== -1) {
      const rawPath = trimmed.slice(idx + marker.length).split('?')[0];
      try {
        return decodeURIComponent(rawPath) || null;
      } catch {
        return rawPath || null;
      }
    }
  }

  // Direct relative storage path (not an external HTTP/data/blob URL).
  if (
    !trimmed.startsWith('http://') &&
    !trimmed.startsWith('https://') &&
    !trimmed.startsWith('blob:') &&
    !trimmed.startsWith('data:')
  ) {
    return trimmed.replace(/^\/+/, '');
  }

  return null;
}

export async function resolveProjectAssetUrl(
  supabase: SupabaseClient,
  urlOrPath: string | null | undefined,
  expiresInSeconds = 3600
): Promise<string | null> {
  if (!urlOrPath || !urlOrPath.trim()) return null;

  const storagePath = extractProjectAssetPath(urlOrPath);
  if (!storagePath) {
    return urlOrPath;
  }

  const { data, error } = await supabase.storage
    .from(PROJECT_ASSETS_BUCKET)
    .createSignedUrl(storagePath, expiresInSeconds);

  if (!error && data?.signedUrl) {
    return data.signedUrl;
  }

  // Never leak raw internal storage:// URIs to <img> or <a> tags if signing fails.
  if (urlOrPath.startsWith(PROJECT_ASSET_URI_PREFIX)) {
    return null;
  }

  return urlOrPath;
}

export async function resolveProjectStepsArtifacts(
  supabase: SupabaseClient,
  steps: ProjectStep[],
  expiresInSeconds = 3600
): Promise<ProjectStep[]> {
  return Promise.all(
    steps.map(async (step) => {
      const uploaded = step.data_payload?.uploaded_artifact;
      if (!uploaded) return step;

      const pathCandidate =
        uploaded.storagePath ?? extractProjectAssetPath(uploaded.url);
      if (!pathCandidate) return step;

      const signedUrl = await resolveProjectAssetUrl(
        supabase,
        toProjectAssetUri(pathCandidate),
        expiresInSeconds
      );

      return {
        ...step,
        data_payload: {
          ...step.data_payload,
          uploaded_artifact: {
            ...uploaded,
            storagePath: pathCandidate,
            url: signedUrl ?? uploaded.url,
          },
        },
      };
    })
  );
}

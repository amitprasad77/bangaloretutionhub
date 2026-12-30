const BUCKET = "tutor-documents";

export const ALLOWED_DOCUMENT_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const MAX_DOCUMENT_BYTES = 4 * 1024 * 1024;

function storageConfig() {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/+$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || "").trim();
  if (!url || !key) throw new Error("Document storage is not configured.");
  return { url, key };
}

function encodePath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}

async function ensureBucket(url: string, key: string) {
  const headers = { Authorization: `Bearer ${key}`, apikey: key };
  const list = await fetch(`${url}/storage/v1/bucket`, { headers, cache: "no-store" });
  if (list.ok) {
    const buckets = (await list.json().catch(() => [])) as Array<{ id?: string; name?: string }>;
    if (Array.isArray(buckets) && buckets.some((b) => b.id === BUCKET || b.name === BUCKET)) {
      return;
    }
  }
  const create = await fetch(`${url}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({
      id: BUCKET,
      name: BUCKET,
      public: false,
      file_size_limit: MAX_DOCUMENT_BYTES * 2,
      allowed_mime_types: Array.from(ALLOWED_DOCUMENT_TYPES),
    }),
  });
  if (!create.ok && create.status !== 409) {
    const detail = await create.text().catch(() => "");
    throw new Error(`Unable to prepare document storage (${create.status}): ${detail.slice(0, 160)}`);
  }
}

export async function uploadDocumentFile(path: string, data: ArrayBuffer, contentType: string) {
  const { url, key } = storageConfig();
  await ensureBucket(url, key);
  const res = await fetch(`${url}/storage/v1/object/${BUCKET}/${encodePath(path)}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      apikey: key,
      "Content-Type": contentType,
      "x-upsert": "false",
    },
    body: data,
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Upload failed (${res.status}): ${detail.slice(0, 160)}`);
  }
}

export async function deleteDocumentFile(path: string) {
  try {
    const { url, key } = storageConfig();
    const res = await fetch(`${url}/storage/v1/object/${BUCKET}/${encodePath(path)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${key}`, apikey: key },
    });
    if (!res.ok && res.status !== 404) {
      console.error("Document storage delete failed:", res.status);
    }
  } catch (error) {
    console.error("Document storage delete failed:", error);
  }
}

export async function downloadDocumentFile(path: string) {
  const { url, key } = storageConfig();
  const res = await fetch(`${url}/storage/v1/object/${BUCKET}/${encodePath(path)}`, {
    headers: { Authorization: `Bearer ${key}`, apikey: key },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Download failed (${res.status})`);
  return {
    bytes: await res.arrayBuffer(),
    contentType: res.headers.get("content-type") || "application/octet-stream",
  };
}

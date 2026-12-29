// Google Drive original-photo backup helper (free 15 GB tier).
// Env-gated: returns null cleanly when GOOGLE_* credentials are not configured.

interface DriveUploadResult {
  fileId: string;
}

export function isDriveConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REFRESH_TOKEN &&
      process.env.GOOGLE_DRIVE_FOLDER_ID,
  );
}

async function getAccessToken(): Promise<string | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) return null;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { access_token?: string };
  return json.access_token ?? null;
}

export async function uploadOriginalToDrive(params: {
  bytes: Uint8Array;
  fileName: string;
  mimeType: string;
}): Promise<DriveUploadResult | null> {
  if (!isDriveConfigured()) return null;
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID!;
  const accessToken = await getAccessToken();
  if (!accessToken) return null;

  const boundary = `temple_boundary_${Date.now()}`;
  const metadata = JSON.stringify({
    name: params.fileName,
    parents: [folderId],
  });

  const enc = new TextEncoder();
  const part1 = enc.encode(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n` +
      `--${boundary}\r\nContent-Type: ${params.mimeType || "application/octet-stream"}\r\n\r\n`,
  );
  const part3 = enc.encode(`\r\n--${boundary}--`);

  const body = new Uint8Array(part1.length + params.bytes.length + part3.length);
  body.set(part1, 0);
  body.set(params.bytes, part1.length);
  body.set(part3, part1.length + params.bytes.length);

  const res = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body,
    },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { id?: string };
  return data.id ? { fileId: data.id } : null;
}

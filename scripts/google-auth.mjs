// One-time local OAuth helper to obtain GOOGLE_REFRESH_TOKEN and create the
// Temple-Media folder in Google Drive (free 15 GB tier, drive.file scope).
//
// Usage:
//   1. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local
//   2. Add http://localhost:3456/callback as an authorized redirect URI in Google Cloud Console
//   3. Run: node scripts/google-auth.mjs

import http from "node:http";
import fs from "node:fs";
import path from "node:path";

function loadEnv() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, "");
    }
  }
}

loadEnv();

const clientId = process.env.GOOGLE_CLIENT_ID;
const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
const redirectUri = "http://localhost:3456/callback";

if (!clientId || !clientSecret) {
  console.error("Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env.local first.");
  process.exit(1);
}

const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
authUrl.searchParams.set("client_id", clientId);
authUrl.searchParams.set("redirect_uri", redirectUri);
authUrl.searchParams.set("response_type", "code");
authUrl.searchParams.set("scope", "https://www.googleapis.com/auth/drive.file");
authUrl.searchParams.set("access_type", "offline");
authUrl.searchParams.set("prompt", "consent");

console.log("\nOpen this URL in your browser and sign in with vvanjaneyatemple@gmail.com:\n");
console.log(authUrl.toString(), "\n");

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost:3456");
  if (url.pathname !== "/callback") {
    res.writeHead(404);
    res.end();
    return;
  }
  const code = url.searchParams.get("code");
  if (!code) {
    res.writeHead(400);
    res.end("Missing code parameter");
    return;
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const tokens = await tokenRes.json();

  if (!tokens.refresh_token) {
    res.writeHead(500);
    res.end("Failed to get refresh token: " + JSON.stringify(tokens));
    server.close();
    return;
  }

  // Create Temple-Media folder in Drive
  const folderRes = await fetch("https://www.googleapis.com/drive/v3/files", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${tokens.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: "Temple-Media",
      mimeType: "application/vnd.google-apps.folder",
    }),
  });
  const folder = await folderRes.json();

  console.log("\nAdd these lines to your .env.local (and Vercel Environment Variables):\n");
  console.log(`GOOGLE_REFRESH_TOKEN=${tokens.refresh_token}`);
  if (folder.id) {
    console.log(`GOOGLE_DRIVE_FOLDER_ID=${folder.id}`);
  }
  console.log("");

  res.writeHead(200, { "Content-Type": "text/plain" });
  res.end("Success! You can close this tab and check your terminal.");
  server.close();
});

server.listen(3456, () => {
  console.log("Waiting for Google OAuth callback on http://localhost:3456/callback ...");
});

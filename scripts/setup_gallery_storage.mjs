/**
 * One-time setup (run locally): node scripts/setup_gallery_storage.mjs
 *
 * Creates the public "gallery" Supabase Storage bucket (if missing) and the
 * four starter gallery categories. Idempotent — safe to run again.
 * The matching SQL policies live in supabase/migrations/0008_gallery_storage.sql
 * (apply that file once in the Supabase SQL editor for storage policies;
 * server uploads use the secret key and work even before that).
 */
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const env = {};
for (const line of fs.readFileSync(new URL("../.env.local", import.meta.url), "utf8").split(/\r?\n/)) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
  if (match) env[match[1]] = match[2].trim();
}

const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: buckets, error: listError } = await supabase.storage.listBuckets();
if (listError) {
  console.error("Could not list buckets:", listError.message);
  process.exit(1);
}

const existing = buckets.find((b) => b.id === "gallery");
if (!existing) {
  const { error } = await supabase.storage.createBucket("gallery", { public: true });
  if (error) {
    console.error("Could not create gallery bucket:", error.message);
    process.exit(1);
  }
  console.log("Created public storage bucket: gallery");
} else if (!existing.public) {
  const { error } = await supabase.storage.updateBucket("gallery", { public: true });
  if (error) {
    console.error("Could not make gallery bucket public:", error.message);
    process.exit(1);
  }
  console.log("Updated existing gallery bucket to public.");
} else {
  console.log("Gallery bucket already exists and is public.");
}

const categories = [
  { slug: "daily-pooja", name_te: "దైనందిన పూజలు", name_en: "Daily Poojas", display_order: 1 },
  { slug: "festivals", name_te: "పండుగలు", name_en: "Festivals", display_order: 2 },
  { slug: "temple", name_te: "దేవాలయం", name_en: "Temple", display_order: 3 },
  { slug: "events", name_te: "కార్యక్రమాలు", name_en: "Events", display_order: 4 },
];

for (const category of categories) {
  const { data } = await supabase
    .from("gallery_categories")
    .select("id")
    .eq("slug", category.slug)
    .maybeSingle();
  if (data) continue;
  const { error } = await supabase
    .from("gallery_categories")
    .insert({ ...category, status: "published" });
  if (error) {
    console.error(`Could not create category ${category.slug}:`, error.message);
    process.exit(1);
  }
  console.log(`Created category: ${category.slug}`);
}

console.log("Gallery storage setup complete.");

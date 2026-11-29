const ARTWORK_FILES = new Set([
  "cartoon-bethany.png",
  "cartoon-evan.png",
  "cartoon-auggie.png",
  "cartoon-rucca.png"
]);
const MAX_UPLOAD = 8 * 1024 * 1024;
const ALLOWED_ORIGINS = new Set([
  "https://homepage-development-bethany-does-things.evan-marsh.workers.dev",
  "https://preview.bethanydoesthings.com"
]);

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers }
  });
}
function corsHeaders(origin) {
  return origin && ALLOWED_ORIGINS.has(origin) ? {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET,POST,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  } : {};
}
function safeName(value) {
  return value.replace(/\\/g, "/").split("/").pop().replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9 _-]/g, "").trim().slice(0, 70) || "Jigsaw puzzle";
}
function fileExtension(type) {
  return type === "image/jpeg" ? "jpg" : type === "image/png" ? "png" : "webp";
}
async function validImage(file) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (file.type === "image/png") return bytes.length >= 8 && [137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);
  if (file.type === "image/jpeg") return bytes.length >= 3 && bytes[0]===255 && bytes[1]===216 && bytes[2]===255;
  if (file.type === "image/webp") return bytes.length >= 12 && String.fromCharCode(...bytes.slice(0,4))==="RIFF" && String.fromCharCode(...bytes.slice(8,12))==="WEBP";
  return false;
}
async function handleJigsaw(request, env, url) {
  const origin = request.headers.get("Origin") || "";
  const cors = corsHeaders(origin);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (request.method !== "GET" && !ALLOWED_ORIGINS.has(origin)) return json({ error: "Development-origin check failed." }, 403);
  if (!env.JIGSAW_DB || !env.JIGSAW_STORAGE) return json({ error: "Jigsaw storage bindings are not configured." }, 503);

  const imageMatch = url.pathname.match(/^\/api\/jigsaw\/image\/([a-f0-9-]+)$/i);
  if (imageMatch && request.method === "GET") {
    const row = await env.JIGSAW_DB.prepare("SELECT original_object_key FROM jigsaw_puzzles WHERE id = ?").bind(imageMatch[1]).first();
    if (!row) return new Response("Not found", { status: 404 });
    const object = await env.JIGSAW_STORAGE.get(row.original_object_key);
    if (!object) return new Response("Not found", { status: 404 });
    const headers = new Headers(cors);
    headers.set("Content-Type", object.httpMetadata?.contentType || "application/octet-stream");
    headers.set("Cache-Control", "public, max-age=300");
    headers.set("ETag", object.httpEtag);
    return new Response(object.body, { headers });
  }

  if (url.pathname === "/api/jigsaw/puzzles" && request.method === "GET") {
    const archived = url.searchParams.get("view") === "archived";
    const result = await env.JIGSAW_DB.prepare(
      "SELECT id, title, status, in_rotation, created_at FROM jigsaw_puzzles WHERE status " +
      (archived ? "= 'archived'" : "!= 'archived'") + " ORDER BY created_at DESC"
    ).all();
    const count = await env.JIGSAW_DB.prepare("SELECT COUNT(*) AS count FROM jigsaw_puzzles WHERE status = 'published' AND in_rotation = 1").first();
    return json({ puzzles: (result.results || []).map(p => ({ ...p, image_url: "/api/jigsaw/image/" + p.id })), active_count: count?.count || 0, capacity: 40 }, 200, cors);
  }

  if (url.pathname === "/api/jigsaw/puzzles" && request.method === "POST") {
    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > MAX_UPLOAD + 100000) return json({ error: "Image is larger than the 8 MB limit." }, 413, cors);
    const form = await request.formData();
    const file = form.get("image");
    if (!(file instanceof File) || file.size < 1 || file.size > MAX_UPLOAD) return json({ error: "Choose an image up to 8 MB." }, 400, cors);
    if (!["image/png","image/jpeg","image/webp"].includes(file.type) || !(await validImage(file))) return json({ error: "The file must be a valid PNG, JPG or WEBP image." }, 400, cors);
    const count = await env.JIGSAW_DB.prepare("SELECT COUNT(*) AS count FROM jigsaw_puzzles WHERE status = 'published' AND in_rotation = 1").first();
    if ((count?.count || 0) >= 40) return json({ error: "The active puzzle library is full (40 images)." }, 409, cors);
    const id = crypto.randomUUID();
    const key = "jigsaw/originals/" + id + "." + fileExtension(file.type);
    const title = safeName(file.name);
    await env.JIGSAW_STORAGE.put(key, file.stream(), { httpMetadata: { contentType: file.type } });
    try {
      await env.JIGSAW_DB.prepare(
        "INSERT INTO jigsaw_puzzles (id,title,slug,description,original_object_key,status,in_rotation,rotation_order) VALUES (?,?,?,?,?,'published',1,?)"
      ).bind(id, title, id, "", key, Date.now()).run();
    } catch (error) {
      await env.JIGSAW_STORAGE.delete(key);
      throw error;
    }
    return json({ ok: true, id, title }, 201, cors);
  }

  const itemMatch = url.pathname.match(/^\/api\/jigsaw\/puzzles\/([a-f0-9-]+)$/i);
  if (itemMatch && request.method === "POST") {
    const id = itemMatch[1];
    const body = await request.json().catch(() => ({}));
    if (body.action === "archive") {
      await env.JIGSAW_DB.prepare("UPDATE jigsaw_puzzles SET status='archived', in_rotation=0, updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(id).run();
      return json({ ok: true }, 200, cors);
    }
    if (body.action === "restore") {
      const count = await env.JIGSAW_DB.prepare("SELECT COUNT(*) AS count FROM jigsaw_puzzles WHERE status='published' AND in_rotation=1").first();
      if ((count?.count || 0) >= 40) return json({ error: "The active library is full. Archive another image first." }, 409, cors);
      const result = await env.JIGSAW_DB.prepare("UPDATE jigsaw_puzzles SET status='published', in_rotation=1, updated_at=CURRENT_TIMESTAMP WHERE id=? AND status='archived'").bind(id).run();
      if (!result.meta?.changes) return json({ error: "Archived image not found." }, 404, cors);
      return json({ ok: true }, 200, cors);
    }
    return json({ error: "Unknown library action." }, 400, cors);
  }

  if (itemMatch && request.method === "DELETE") {
    const puzzle = await env.JIGSAW_DB.prepare("SELECT original_object_key FROM jigsaw_puzzles WHERE id=?").bind(itemMatch[1]).first();
    if (!puzzle) return json({ error: "Puzzle not found." }, 404, cors);
    const versions = await env.JIGSAW_DB.prepare("SELECT generated_object_key FROM jigsaw_puzzle_versions WHERE puzzle_id=?").bind(itemMatch[1]).all();
    await env.JIGSAW_DB.prepare("DELETE FROM jigsaw_puzzles WHERE id=?").bind(itemMatch[1]).run();
    await env.JIGSAW_STORAGE.delete(puzzle.original_object_key);
    for (const version of versions.results || []) await env.JIGSAW_STORAGE.delete(version.generated_object_key);
    return json({ ok: true }, 200, cors);
  }
  return json({ error: "Jigsaw endpoint not found." }, 404, cors);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/jigsaw/")) {
      try { return await handleJigsaw(request, env, url); }
      catch (error) { return json({ error: "Jigsaw library error.", detail: error?.message || "Unknown error" }, 500, corsHeaders(request.headers.get("Origin"))); }
    }
    const match = url.pathname.match(/^\/artwork\/characters\/([^/]+)$/);
    if (match && ARTWORK_FILES.has(match[1])) {
      const upstream = await fetch(
        "https://raw.githubusercontent.com/BethanyDoesThings/bethany-does-things/homepage-development/assets/images/characters/" +
        encodeURIComponent(match[1]),
        { cf: { cacheTtl: 86400, cacheEverything: true } }
      );
      if (!upstream.ok) return new Response("Artwork not found", { status: 404 });
      const headers = new Headers(upstream.headers);
      headers.set("Content-Type", "image/png");
      headers.set("Cache-Control", "public, max-age=86400");
      return new Response(upstream.body, { status: 200, headers });
    }
    return env.ASSETS.fetch(request);
  }
};
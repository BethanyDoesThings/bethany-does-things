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
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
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
  if (request.method !== "GET" && !(await hasAdminSession(request, env.DEDUCTO_DB))) return json({ error: "Administrator login required." }, 401);

  const versionImageMatch = url.pathname.match(/^\/api\/jigsaw\/version\/([a-f0-9-]+)\/(48|96|192|300)$/i);
  if (versionImageMatch && request.method === "GET") {
    const version = await env.JIGSAW_DB.prepare(
      "SELECT generated_object_key FROM jigsaw_puzzle_versions WHERE puzzle_id = ? AND piece_count = ? AND status = 'approved'"
    ).bind(versionImageMatch[1], Number(versionImageMatch[2])).first();
    if (!version) return new Response("Not found", { status: 404 });
    const object = await env.JIGSAW_STORAGE.get(version.generated_object_key);
    if (!object) return new Response("Not found", { status: 404 });
    const headers = new Headers(cors);
    headers.set("Content-Type", object.httpMetadata?.contentType || "image/webp");
    headers.set("Cache-Control", "public, max-age=300");
    headers.set("ETag", object.httpEtag);
    return new Response(object.body, { headers });
  }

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

  if (url.pathname === "/api/jigsaw/settings" && request.method === "GET") {
    const result = await env.JIGSAW_DB.prepare("SELECT setting_key, setting_value FROM jigsaw_settings").all();
    const settings = {};
    for (const row of result.results || []) {
      try { settings[row.setting_key] = JSON.parse(row.setting_value); }
      catch { settings[row.setting_key] = row.setting_value; }
    }
    return json({ settings }, 200, cors);
  }

  if (url.pathname === "/api/jigsaw/puzzles" && request.method === "GET") {
    const archived = url.searchParams.get("view") === "archived";
    const result = await env.JIGSAW_DB.prepare(
      "SELECT id, title, status, in_rotation, created_at FROM jigsaw_puzzles WHERE status " +
      (archived ? "= 'archived'" : "!= 'archived'") + " ORDER BY created_at DESC"
    ).all();
    const count = await env.JIGSAW_DB.prepare("SELECT COUNT(*) AS count FROM jigsaw_puzzles WHERE status = 'published' AND in_rotation = 1").first();
    const versionRows = await env.JIGSAW_DB.prepare("SELECT puzzle_id, piece_count, status, width, height FROM jigsaw_puzzle_versions WHERE status = 'approved'").all();
    const versionsByPuzzle = new Map();
    for (const version of versionRows.results || []) {
      if (!versionsByPuzzle.has(version.puzzle_id)) versionsByPuzzle.set(version.puzzle_id, []);
      versionsByPuzzle.get(version.puzzle_id).push(version);
    }
    return json({
      puzzles: (result.results || []).map(p => ({
        ...p,
        image_url: "/api/jigsaw/image/" + p.id,
        versions: (versionsByPuzzle.get(p.id) || []).map(v => ({ ...v, image_url: "/api/jigsaw/version/" + p.id + "/" + v.piece_count }))
      })),
      active_count: count?.count || 0,
      capacity: 40
    }, 200, cors);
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

  const versionsMatch = url.pathname.match(/^\/api\/jigsaw\/puzzles\/([a-f0-9-]+)\/versions$/i);
  if (versionsMatch && request.method === "GET") {
    const result = await env.JIGSAW_DB.prepare(
      "SELECT piece_count, width, height, status, created_at FROM jigsaw_puzzle_versions WHERE puzzle_id = ? ORDER BY piece_count"
    ).bind(versionsMatch[1]).all();
    return json({ versions: result.results || [] }, 200, cors);
  }

  if (versionsMatch && request.method === "POST") {
    const puzzleId = versionsMatch[1];
    const puzzle = await env.JIGSAW_DB.prepare("SELECT id FROM jigsaw_puzzles WHERE id = ?").bind(puzzleId).first();
    if (!puzzle) return json({ error: "Puzzle not found." }, 404, cors);
    const form = await request.formData();
    const file = form.get("image");
    const pieceCount = Number(form.get("piece_count"));
    const width = Number(form.get("width"));
    const height = Number(form.get("height"));
    if (![48, 96, 192, 300].includes(pieceCount)) return json({ error: "Unsupported puzzle difficulty." }, 400, cors);
    if (!(file instanceof File) || file.size < 1 || file.size > MAX_UPLOAD) return json({ error: "Generated image must be between 1 byte and 8 MB." }, 400, cors);
    if (file.type !== "image/webp" || !(await validImage(file))) return json({ error: "Generated versions must be valid WEBP images." }, 400, cors);
    if (!Number.isInteger(width) || !Number.isInteger(height) || width < 1 || height < 1 || width > 4096 || height > 4096) {
      return json({ error: "Invalid generated image dimensions." }, 400, cors);
    }
    const key = "jigsaw/versions/" + puzzleId + "/" + pieceCount + "-" + crypto.randomUUID() + ".webp";
    const previous = await env.JIGSAW_DB.prepare(
      "SELECT generated_object_key FROM jigsaw_puzzle_versions WHERE puzzle_id = ? AND piece_count = ?"
    ).bind(puzzleId, pieceCount).first();
    await env.JIGSAW_STORAGE.put(key, file.stream(), { httpMetadata: { contentType: "image/webp" } });
    try {
      await env.JIGSAW_DB.prepare(
        "INSERT INTO jigsaw_puzzle_versions (id,puzzle_id,piece_count,generated_object_key,width,height,status) VALUES (?,?,?,?,?,?,'approved') " +
        "ON CONFLICT(puzzle_id,piece_count) DO UPDATE SET generated_object_key=excluded.generated_object_key,width=excluded.width,height=excluded.height,status='approved',created_at=CURRENT_TIMESTAMP"
      ).bind(crypto.randomUUID(), puzzleId, pieceCount, key, width, height).run();
    } catch (error) {
      await env.JIGSAW_STORAGE.delete(key);
      throw error;
    }
    if (previous?.generated_object_key && previous.generated_object_key !== key) {
      await env.JIGSAW_STORAGE.delete(previous.generated_object_key);
    }
    return json({ ok: true, puzzle_id: puzzleId, piece_count: pieceCount, width, height, image_url: "/api/jigsaw/version/" + puzzleId + "/" + pieceCount }, 201, cors);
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


const DEDUCTO_IMAGE_LIMIT = 10 * 1024 * 1024;
const ADMIN_COOKIE = "deducto_admin_session";
const SESSION_SECONDS = 30 * 24 * 60 * 60;
let authSchemaReady = false;
async function ensureAdminAuthSchema(db) {
  if (authSchemaReady) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS deducto_admin_auth (id INTEGER PRIMARY KEY CHECK (id=1), password_salt TEXT NOT NULL, password_hash TEXT NOT NULL, iterations INTEGER NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS deducto_admin_sessions (token_hash TEXT PRIMARY KEY, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL)").run();
  await db.prepare("CREATE TABLE IF NOT EXISTS deducto_admin_login_attempts (ip_hash TEXT PRIMARY KEY, window_started_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0)").run();
  authSchemaReady = true;
}
function bytesToHex(bytes) { return [...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,"0")).join(""); }
function hexToBytes(hex) { return new Uint8Array((hex.match(/.{2}/g)||[]).map(v=>parseInt(v,16))); }
async function digestHex(value) { return bytesToHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value))); }
async function derivePassword(password, salt, iterations) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  return bytesToHex(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations},key,256));
}
function cookieValue(request,name) {
  const raw=request.headers.get("Cookie")||"";
  for(const part of raw.split(";")){const i=part.indexOf("=");if(i>0&&part.slice(0,i).trim()===name)return decodeURIComponent(part.slice(i+1).trim());}
  return "";
}
function sessionCookie(token) { return ADMIN_COOKIE+"="+encodeURIComponent(token)+"; Path=/; Max-Age="+SESSION_SECONDS+"; HttpOnly; Secure; SameSite=Lax"; }
function clearedSessionCookie() { return ADMIN_COOKIE+"=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax"; }
async function createAdminSession(db) {
  const token=bytesToHex(crypto.getRandomValues(new Uint8Array(32))), now=Math.floor(Date.now()/1000);
  await db.prepare("INSERT INTO deducto_admin_sessions (token_hash,created_at,expires_at) VALUES (?,?,?)").bind(await digestHex(token),now,now+SESSION_SECONDS).run();
  return token;
}
async function hasAdminSession(request,db) {
  const token=cookieValue(request,ADMIN_COOKIE); if(!token) return false;
  const hash=await digestHex(token),now=Math.floor(Date.now()/1000);
  const row=await db.prepare("SELECT token_hash FROM deducto_admin_sessions WHERE token_hash=? AND expires_at>?").bind(hash,now).first();
  return !!row;
}
async function handleDeductoAuth(request,env,url) {
  const origin=request.headers.get("Origin")||url.origin, cors=corsHeaders(origin);
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:cors});
  if(!ALLOWED_ORIGINS.has(origin)) return json({error:"Development-origin check failed."},403,cors);
  if(!env.DEDUCTO_DB) return json({error:"Deducto database is not configured."},503,cors);
  const db=env.DEDUCTO_DB; await ensureAdminAuthSchema(db);
  const authBase=url.pathname.startsWith("/api/admin/auth/")?"/api/admin/auth":"/api/deducto/auth";
  if(url.pathname===authBase+"/status"&&request.method==="GET"){
    const configured=!!(await db.prepare("SELECT id FROM deducto_admin_auth WHERE id=1").first());
    return json({configured,authenticated:await hasAdminSession(request,db)},200,cors);
  }
  if(url.pathname===authBase+"/setup"&&request.method==="POST"){
    const existing=await db.prepare("SELECT id FROM deducto_admin_auth WHERE id=1").first();
    if(existing)return json({error:"Administrator password is already configured. Please log in."},409,cors);
    const supplied=(request.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"").trim();
    if(!env.DEDUCTO_ADMIN_TOKEN||supplied.length<32||supplied!==env.DEDUCTO_ADMIN_TOKEN)return json({error:"The one-time administrator setup code was not accepted. Check the preview Worker secret."},401,cors);
    const body=await request.json().catch(()=>({})),password=String(body.password||"");
    if(password.length<14||password.length>256)return json({error:"Choose a passphrase between 14 and 256 characters."},400,cors);
    const salt=crypto.getRandomValues(new Uint8Array(16)),iterations=100000,hash=await derivePassword(password,salt,iterations);
    await db.prepare("INSERT INTO deducto_admin_auth (id,password_salt,password_hash,iterations) VALUES (1,?,?,?)").bind(bytesToHex(salt),hash,iterations).run();
    const token=await createAdminSession(db);
    return json({ok:true},200,{...cors,"Set-Cookie":sessionCookie(token)});
  }
  if(url.pathname===authBase+"/login"&&request.method==="POST"){
    const body=await request.json().catch(()=>({})),password=String(body.password||""),ip=request.headers.get("CF-Connecting-IP")||"unknown",ipHash=await digestHex(ip),now=Math.floor(Date.now()/1000);
    const attempts=await db.prepare("SELECT window_started_at,attempts,locked_until FROM deducto_admin_login_attempts WHERE ip_hash=?").bind(ipHash).first();
    if(attempts&&attempts.locked_until>now)return json({error:"Too many attempts. Wait 15 minutes before trying again."},429,cors);
    const record=await db.prepare("SELECT password_salt,password_hash,iterations FROM deducto_admin_auth WHERE id=1").first();
    if(!record)return json({error:"Administrator setup is required first."},409,cors);
    const candidate=await derivePassword(password,hexToBytes(record.password_salt),record.iterations);
    if(candidate!==record.password_hash){
      const withinWindow=attempts&&now-attempts.window_started_at<900;
      const failures=withinWindow?attempts.attempts+1:1;
      const window=withinWindow?attempts.window_started_at:now;
      const lockedUntil=failures>=5?now+900:0;
      await db.prepare("INSERT INTO deducto_admin_login_attempts (ip_hash,window_started_at,attempts,locked_until) VALUES (?,?,?,?) ON CONFLICT(ip_hash) DO UPDATE SET window_started_at=excluded.window_started_at,attempts=excluded.attempts,locked_until=excluded.locked_until").bind(ipHash,window,failures,lockedUntil).run();
      return json({error:"Password not recognized."},401,cors);
    }
    await db.prepare("DELETE FROM deducto_admin_login_attempts WHERE ip_hash=?").bind(ipHash).run();
    const token=await createAdminSession(db);
    return json({ok:true},200,{...cors,"Set-Cookie":sessionCookie(token)});
  }
  if(url.pathname===authBase+"/logout"&&request.method==="POST"){
    const token=cookieValue(request,ADMIN_COOKIE);if(token)await db.prepare("DELETE FROM deducto_admin_sessions WHERE token_hash=?").bind(await digestHex(token)).run();
    return json({ok:true},200,{...cors,"Set-Cookie":clearedSessionCookie()});
  }
  return json({error:"Authentication endpoint not found."},404,cors);
}

function deductoAuth(request, env) {
  const expected = env.DEDUCTO_ADMIN_TOKEN;
  const supplied = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  return !!expected && supplied.length >= 32 && supplied === expected;
}
// Squares across, then down.
const DEDUCTO_SIZES = ["8x8", "12x12", "16x16", "20x20", "40x20", "40x40"];
function validMapPayload(map) {
  if (!map || typeof map !== "object" || !map.board || !map.floors) return "Map JSON must include board and floors.";
  const cols = Number(map.board.dimensions?.columns), rows = Number(map.board.dimensions?.rows);
  if (!DEDUCTO_SIZES.includes(cols + "x" + rows)) return "Board must be 8 × 8, 12 × 12, 16 × 16, 20 × 20, 40 × 20 or 40 × 40 squares.";
  const floors = Object.values(map.floors);
  if (!floors.length || floors.length > 8) return "Map must contain between 1 and 8 floors.";
  for (const floor of floors) {
    if (!Array.isArray(floor.squares) || floor.squares.length !== cols * rows) return "Each floor must contain one record for every board coordinate.";
    if (!Array.isArray(floor.spaces)) return "Each floor must include its room/corridor list.";
  }
  return null;
}
async function handleDeductoMaps(request, env, url) {
  // Same-origin browser GET requests commonly omit the Origin header.
  // Recover the page origin from Fetch Metadata or Referer for safe read requests.
  let origin = request.headers.get("Origin") || "";
  if (!origin && request.method === "GET") {
    if (request.headers.get("Sec-Fetch-Site") === "same-origin") {
      origin = url.origin;
    } else {
      const referer = request.headers.get("Referer") || "";
      try { origin = new URL(referer).origin; } catch {}
    }
  }
  const cors = corsHeaders(origin);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (!ALLOWED_ORIGINS.has(origin)) return json({ error: "Development-origin check failed." }, 403, cors);
  if (!env.DEDUCTO_DB || !env.DEDUCTO_STORAGE) return json({ error: "Deducto storage bindings are not configured." }, 503, cors);
  if (!(await hasAdminSession(request, env.DEDUCTO_DB)) && !deductoAuth(request, env)) return json({ error: "Administrator login required." }, 401, cors);

  const imageMatch = url.pathname.match(/^\/api\/deducto\/maps\/([a-f0-9-]+)\/artwork\/([a-z0-9_-]+)$/i);
  if (imageMatch && request.method === "GET") {
    const row = await env.DEDUCTO_DB.prepare("SELECT artwork_manifest FROM deducto_maps WHERE id = ?").bind(imageMatch[1]).first();
    if (!row) return new Response("Not found", { status: 404 });
    const assets = JSON.parse(row.artwork_manifest || "[]");
    const asset = assets.find(item => item.floorKey === imageMatch[2]);
    if (!asset) return new Response("Not found", { status: 404 });
    const object = await env.DEDUCTO_STORAGE.get(asset.objectKey);
    if (!object) return new Response("Not found", { status: 404 });
    const headers = new Headers(cors);
    headers.set("Content-Type", object.httpMetadata?.contentType || "application/octet-stream");
    headers.set("Cache-Control", "private, no-store");
    return new Response(object.body, { headers });
  }

  if (url.pathname === "/api/deducto/maps" && request.method === "GET") {
    const result = await env.DEDUCTO_DB.prepare(
      "SELECT id, name, building_id, board_id, board_profile, columns_count, rows_count, status, created_at, updated_at FROM deducto_maps ORDER BY updated_at DESC"
    ).all();
    return json({ maps: result.results || [] }, 200, cors);
  }

  if (url.pathname === "/api/deducto/maps" && request.method === "POST") {
    const length = Number(request.headers.get("Content-Length") || 0);
    if (length > DEDUCTO_IMAGE_LIMIT * 8 + 2 * 1024 * 1024) return json({ error: "Map upload is too large." }, 413, cors);
    const form = await request.formData();
    let map;
    try { map = JSON.parse(String(form.get("map") || "")); }
    catch { return json({ error: "Map JSON is missing or invalid." }, 400, cors); }
    const problem = validMapPayload(map);
    if (problem) return json({ error: problem }, 400, cors);
    const id = /^[a-f0-9-]{36}$/i.test(String(map.board.mapId || "")) ? map.board.mapId : crypto.randomUUID();
    const name = String(form.get("name") || map.board.name || map.board.boardId || "Untitled map").trim().slice(0,100);
    if (!name) return json({ error: "Map name is required." }, 400, cors);
    const status = ["draft","validated","approved","retired"].includes(map.board.status) ? map.board.status : "draft";
    const artworkManifest = [];
    const prior = await env.DEDUCTO_DB.prepare("SELECT artwork_manifest FROM deducto_maps WHERE id = ?").bind(id).first();
    const previousAssets = prior ? JSON.parse(prior.artwork_manifest || "[]") : [];
    for (const [floorKey, floor] of Object.entries(map.floors)) {
      const field = "artwork_" + floorKey;
      const file = form.get(field);
      if (file instanceof File && file.size > 0) {
        if (file.size > DEDUCTO_IMAGE_LIMIT || !["image/png","image/jpeg","image/webp","image/avif"].includes(file.type)) return json({ error: "Floor artwork must be PNG, JPEG, WebP or AVIF and no larger than 10 MB per floor." }, 400, cors);
        const key = "deducto/maps/" + id + "/" + floorKey + "-" + crypto.randomUUID();
        await env.DEDUCTO_STORAGE.put(key, file.stream(), { httpMetadata: { contentType: file.type } });
        artworkManifest.push({ floorId: floor.floorId || floorKey, floorKey, fileName: file.name.slice(0,180), contentType: file.type, objectKey: key });
      } else if (form.get("remove_artwork_" + floorKey) !== "1") {
        const old = previousAssets.find(item => item.floorKey === floorKey);
        if (old) artworkManifest.push(old);
      }
    }
    map.board.mapId = id;
    map.board.name = name;
    map.board.status = status;
    map.artworkManifest = artworkManifest.map(item => ({ floorId:item.floorId, floorKey:item.floorKey, fileName:item.fileName, contentType:item.contentType }));
    try {
      await env.DEDUCTO_DB.prepare(
        "INSERT INTO deducto_maps (id,name,building_id,board_id,board_profile,columns_count,rows_count,status,map_json,artwork_manifest) VALUES (?,?,?,?,?,?,?,?,?,?) " +
        "ON CONFLICT(id) DO UPDATE SET name=excluded.name,building_id=excluded.building_id,board_id=excluded.board_id,board_profile=excluded.board_profile,columns_count=excluded.columns_count,rows_count=excluded.rows_count,status=excluded.status,map_json=excluded.map_json,artwork_manifest=excluded.artwork_manifest,updated_at=CURRENT_TIMESTAMP"
      ).bind(id,name,String(map.board.buildingId || ""),String(map.board.boardId || id),String(map.board.boardProfile || ""),map.board.dimensions.columns,map.board.dimensions.rows,status,JSON.stringify(map),JSON.stringify(artworkManifest)).run();
    } catch (error) {
      for (const item of artworkManifest) if (!previousAssets.some(old => old.objectKey === item.objectKey)) await env.DEDUCTO_STORAGE.delete(item.objectKey);
      throw error;
    }
    for (const old of previousAssets) if (!artworkManifest.some(item => item.objectKey === old.objectKey)) await env.DEDUCTO_STORAGE.delete(old.objectKey);
    return json({ ok:true, id, name, status, artworkCount:artworkManifest.length }, 201, cors);
  }

  const itemMatch = url.pathname.match(/^\/api\/deducto\/maps\/([a-f0-9-]+)$/i);
  if (itemMatch && request.method === "GET") {
    const row = await env.DEDUCTO_DB.prepare("SELECT id,name,building_id,board_id,board_profile,columns_count,rows_count,status,map_json,artwork_manifest,created_at,updated_at FROM deducto_maps WHERE id = ?").bind(itemMatch[1]).first();
    if (!row) return json({ error: "Map not found." }, 404, cors);
    const map = JSON.parse(row.map_json);
    map.artworkManifest = JSON.parse(row.artwork_manifest || "[]").map(item => ({ floorId:item.floorId, floorKey:item.floorKey, fileName:item.fileName, contentType:item.contentType, url:"/api/deducto/maps/"+row.id+"/artwork/"+item.floorKey }));
    return json({ map, record: { id:row.id,name:row.name,status:row.status,createdAt:row.created_at,updatedAt:row.updated_at } }, 200, cors);
  }
  if (itemMatch && request.method === "DELETE") {
    const row = await env.DEDUCTO_DB.prepare("SELECT artwork_manifest FROM deducto_maps WHERE id = ?").bind(itemMatch[1]).first();
    if (!row) return json({ error: "Map not found." }, 404, cors);
    await env.DEDUCTO_DB.prepare("DELETE FROM deducto_maps WHERE id = ?").bind(itemMatch[1]).run();
    for (const item of JSON.parse(row.artwork_manifest || "[]")) await env.DEDUCTO_STORAGE.delete(item.objectKey);
    return json({ ok:true }, 200, cors);
  }
  const statusMatch = url.pathname.match(/^\/api\/deducto\/maps\/([a-f0-9-]+)\/status$/i);
  if (statusMatch && request.method === "POST") {
    const status = (await request.json().catch(() => ({}))).status;
    if (!["approved","draft"].includes(status)) return json({ error: "Status must be approved or draft." }, 400, cors);
    const row = await env.DEDUCTO_DB.prepare("SELECT map_json,columns_count,rows_count FROM deducto_maps WHERE id = ?").bind(statusMatch[1]).first();
    if (!row) return json({ error: "Map not found." }, 404, cors);
    if (status === "approved" && !DEDUCTO_SIZES.includes(row.columns_count + "x" + row.rows_count)) return json({ error: "The game uses 8 × 8, 12 × 12, 16 × 16, 20 × 20, 40 × 20 and 40 × 40 boards." }, 400, cors);
    // The editor reads the status from the saved map, so both copies must agree.
    const map = JSON.parse(row.map_json);
    map.board.status = status;
    await env.DEDUCTO_DB.prepare("UPDATE deducto_maps SET status=?, map_json=?, updated_at=CURRENT_TIMESTAMP WHERE id=?").bind(status, JSON.stringify(map), statusMatch[1]).run();
    return json({ ok:true, id:statusMatch[1], status }, 200, cors);
  }
  return json({ error: "Deducto Map Library endpoint not found." }, 404, cors);
}
// What players may read, without signing in: approved boards of one size and their artwork.
// Drafts, notes and storage details are never sent, and nothing here can write.
async function handleDeductoPlay(request, env, url) {
  if (request.method !== "GET") return json({ error: "Read only." }, 405);
  if (!env.DEDUCTO_DB || !env.DEDUCTO_STORAGE) return json({ error: "Deducto storage bindings are not configured." }, 503);
  if (url.pathname === "/api/deducto/play/boards") {
    // "20" means 20 × 20. A board that is not square gives both numbers, such as "40x20".
    const asked = url.searchParams.get("size") || "8", size = asked.includes("x") ? asked : asked + "x" + asked;
    if (!DEDUCTO_SIZES.includes(size)) return json({ boards: [] });
    const result = await env.DEDUCTO_DB.prepare(
      "SELECT id,name,map_json,artwork_manifest,updated_at FROM deducto_maps WHERE status='approved' AND columns_count=? AND rows_count=? ORDER BY updated_at DESC LIMIT ?"
    ).bind(...size.split("x").map(Number), size.startsWith("40x") ? 12 : 40).all();
    return json({ boards: (result.results || []).map(row => {
      const map = JSON.parse(row.map_json), art = new Set(JSON.parse(row.artwork_manifest || "[]").map(item => item.floorKey));
      return {
        id: row.id, name: row.name, gridAlignment: map.gridAlignment || null,
        floors: Object.fromEntries(Object.entries(map.floors).map(([key, floor]) => [key, {
          name: floor.name,
          spaces: (floor.spaces || []).map(s => ({ id:s.id, name:s.name, type:s.type, color:s.color })),
          squares: floor.squares.map(s => ({ x:s.x, y:s.y, spaceId:s.spaceId, playable:s.playable, placementPermissions:s.placementPermissions })),
          features: (map.architecturalFeatures?.floors?.[key] || []).map(f => ({ charactersCanStand:f.charactersCanStand, footprint:(f.footprint || []).map(p => ({ x:p.x, y:p.y })) })),
          artwork: art.has(key) ? {
            url: "/api/deducto/play/boards/" + row.id + "/artwork/" + key + "?v=" + encodeURIComponent(row.updated_at),
            alignment: (map.artworkAssociations || []).find(a => a.floorId === floor.floorId)?.alignment || null
          } : null
        }]))
      };
    }) });
  }
  const imageMatch = url.pathname.match(/^\/api\/deducto\/play\/boards\/([a-f0-9-]+)\/artwork\/([a-z0-9_-]+)$/i);
  if (imageMatch) {
    const row = await env.DEDUCTO_DB.prepare("SELECT artwork_manifest FROM deducto_maps WHERE id=? AND status='approved'").bind(imageMatch[1]).first();
    const asset = row && JSON.parse(row.artwork_manifest || "[]").find(item => item.floorKey === imageMatch[2]);
    const object = asset && await env.DEDUCTO_STORAGE.get(asset.objectKey);
    if (!object) return new Response("Not found", { status: 404 });
    return new Response(object.body, { headers: { "Content-Type": object.httpMetadata?.contentType || "application/octet-stream", "Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff" } });
  }
  return json({ error: "Not found." }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/deducto/auth/") || url.pathname.startsWith("/api/admin/auth/")) {
      try { return await handleDeductoAuth(request, env, url); }
      catch (error) { return json({ error: "Deducto authentication error.", detail: error?.message || "Unknown error" }, 500, corsHeaders(request.headers.get("Origin"))); }
    }
    if (url.pathname.startsWith("/api/deducto/play/")) {
      try { return await handleDeductoPlay(request, env, url); }
      catch { return json({ error: "Deducto boards could not be loaded." }, 500); }
    }
    if (url.pathname.startsWith("/api/deducto/maps")) {
      try { return await handleDeductoMaps(request, env, url); }
      catch (error) { return json({ error: "Deducto Map Library error.", detail: error?.message || "Unknown error" }, 500, corsHeaders(request.headers.get("Origin"))); }
    }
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
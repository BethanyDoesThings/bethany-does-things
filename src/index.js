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



const DEDUCTO_SESSION_SECONDS = 30 * 24 * 60 * 60;
const DEDUCTO_PASSWORD_ITERATIONS = 310000;
function b64url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\\+/g,"-").replace(/\\//g,"_").replace(/=+$/,"");
}
function fromB64url(value) {
  const raw = atob(value.replace(/-/g,"+").replace(/_/g,"/"));
  return Uint8Array.from(raw, ch => ch.charCodeAt(0));
}
async async function sha256Hex(value) {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  return Array.from(digest, b => b.toString(16).padStart(2,"0")).join("");
}
async async function passwordDigest(password, salt, iterations = DEDUCTO_PASSWORD_ITERATIONS) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt:fromB64url(salt),iterations}, key, 256);
  return b64url(new Uint8Array(bits));
}
function cookieValue(request, name) {
  const cookies = request.headers.get("Cookie") || "";
  const part = cookies.split(";").map(v=>v.trim()).find(v=>v.startsWith(name+"="));
  return part ? decodeURIComponent(part.slice(name.length+1)) : "";
}
function sessionCookie(token, maxAge = DEDUCTO_SESSION_SECONDS) {
  return "deducto_admin_session="+encodeURIComponent(token)+"; Path=/; Max-Age="+maxAge+"; HttpOnly; Secure; SameSite=Lax";
}
async async function hasDeductoSession(request, env) {
  const token = cookieValue(request,"deducto_admin_session");
  if (!token || !env.DEDUCTO_DB) return false;
  const hash = await sha256Hex(token);
  const row = await env.DEDUCTO_DB.prepare("SELECT expires_at FROM deducto_admin_sessions WHERE token_hash=?").bind(hash).first();
  if (!row || Number(row.expires_at) <= Math.floor(Date.now()/1000)) {
    if (row) await env.DEDUCTO_DB.prepare("DELETE FROM deducto_admin_sessions WHERE token_hash=?").bind(hash).run();
    return false;
  }
  return true;
}
async async function createDeductoSession(env) {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  const token = b64url(bytes), hash = await sha256Hex(token);
  const expires = Math.floor(Date.now()/1000)+DEDUCTO_SESSION_SECONDS;
  await env.DEDUCTO_DB.prepare("INSERT INTO deducto_admin_sessions (token_hash,expires_at) VALUES (?,?)").bind(hash,expires).run();
  return token;
}
async function handleDeductoAuth(request, env, url) {
  const origin=request.headers.get("Origin")||"", cors={...corsHeaders(origin),"Access-Control-Allow-Credentials":"true"};
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:cors});
  if(origin ? !ALLOWED_ORIGINS.has(origin) : request.method!=="GET") return json({error:"Development-origin check failed."},403,cors);
  if(!env.DEDUCTO_DB) return json({error:"Deducto database is not configured."},503,cors);
  let authStage="administrator credential lookup";
  try {
  const credentials=await env.DEDUCTO_DB.prepare("SELECT id FROM deducto_admin_credentials WHERE id=1").first();
  if(url.pathname==="/api/deducto/auth/status" && request.method==="GET") return json({configured:!!credentials,authenticated:await hasDeductoSession(request,env)},200,cors);
  if(url.pathname==="/api/deducto/auth/setup" && request.method==="POST") {
    if(credentials) return json({error:"Administrator password is already configured."},409,cors);
    const body=await request.json().catch(()=>({}));
    const setupKey=String(body.setupKey||"").trim(), password=String(body.password||"");
    authStage="one-time setup record lookup";
    const setup=await env.DEDUCTO_DB.prepare("SELECT token_hash,expires_at,attempts,locked_until FROM deducto_admin_setup_tokens WHERE id=1").first();
    const now=Math.floor(Date.now()/1000);
    authStage="setup key verification";
    let setupAccepted=!!env.DEDUCTO_ADMIN_TOKEN && setupKey===env.DEDUCTO_ADMIN_TOKEN;
    if(setup && Number(setup.expires_at)>now && Number(setup.locked_until)<=now) {
      const suppliedHash=await sha256Hex(setupKey);
      if(suppliedHash===setup.token_hash) setupAccepted=true;
      else if(!setupAccepted) {
        const attempts=Number(setup.attempts)+1, locked=attempts>=5?now+900:0;
        await env.DEDUCTO_DB.prepare("UPDATE deducto_admin_setup_tokens SET attempts=?,locked_until=? WHERE id=1").bind(attempts,locked).run();
      }
    }
    if(!setupAccepted) return json({error:"The one-time setup key was not accepted. Check the DEDUCTO_ADMIN_TOKEN secret on the preview Worker."},401,cors);
    if(password.length<14 || password.length>256) return json({error:"Choose a passphrase between 14 and 256 characters."},400,cors);
    authStage="password salt generation";
    const salt=b64url(crypto.getRandomValues(new Uint8Array(16)));
    authStage="password hashing";
    const hash=await passwordDigest(password,salt);
    authStage="administrator credential storage";
    await env.DEDUCTO_DB.prepare("INSERT INTO deducto_admin_credentials (id,salt,password_hash,iterations) VALUES (1,?,?,?)").bind(salt,hash,DEDUCTO_PASSWORD_ITERATIONS).run();
    await env.DEDUCTO_DB.prepare("DELETE FROM deducto_admin_setup_tokens WHERE id=1").run();
    authStage="administrator session creation";
    const token=await createDeductoSession(env);
    return json({ok:true},200,{...cors,"Set-Cookie":sessionCookie(token)});
  }
  if(url.pathname==="/api/deducto/auth/login" && request.method==="POST") {
    if(!credentials) return json({error:"Administrator password setup is required first."},409,cors);
    const ip=request.headers.get("CF-Connecting-IP")||"unknown", ipHash=await sha256Hex(ip), now=Math.floor(Date.now()/1000);
    const attempt=await env.DEDUCTO_DB.prepare("SELECT attempts,window_started_at,locked_until FROM deducto_admin_login_attempts WHERE ip_hash=?").bind(ipHash).first();
    if(attempt && Number(attempt.locked_until)>now) return json({error:"Too many attempts. Try again later."},429,cors);
    const body=await request.json().catch(()=>({})), password=String(body.password||"");
    const stored=await env.DEDUCTO_DB.prepare("SELECT salt,password_hash,iterations FROM deducto_admin_credentials WHERE id=1").first();
    const candidate=await passwordDigest(password,stored.salt,Number(stored.iterations));
    if(candidate!==stored.password_hash) {
      const within=attempt && now-Number(attempt.window_started_at)<900;
      const attempts=within?Number(attempt.attempts)+1:1;
      const locked=attempts>=5?now+900:0;
      await env.DEDUCTO_DB.prepare("INSERT INTO deducto_admin_login_attempts (ip_hash,attempts,window_started_at,locked_until) VALUES (?,?,?,?) ON CONFLICT(ip_hash) DO UPDATE SET attempts=excluded.attempts,window_started_at=excluded.window_started_at,locked_until=excluded.locked_until").bind(ipHash,attempts,within?Number(attempt.window_started_at):now,locked).run();
      return json({error:locked?"Too many attempts. Try again in 15 minutes.":"Password was not accepted."},401,cors);
    }
    await env.DEDUCTO_DB.prepare("DELETE FROM deducto_admin_login_attempts WHERE ip_hash=?").bind(ipHash).run();
    const token=await createDeductoSession(env);
    return json({ok:true},200,{...cors,"Set-Cookie":sessionCookie(token)});
  }
  if(url.pathname==="/api/deducto/auth/logout" && request.method==="POST") {
    const token=cookieValue(request,"deducto_admin_session");
    if(token) await env.DEDUCTO_DB.prepare("DELETE FROM deducto_admin_sessions WHERE token_hash=?").bind(await sha256Hex(token)).run();
    return json({ok:true},200,{...cors,"Set-Cookie":sessionCookie("",0)});
  }
  if(url.pathname==="/api/deducto/auth/session" && request.method==="GET") return json({authenticated:await hasDeductoSession(request,env)},200,cors);
  return json({error:"Deducto authentication endpoint not found."},404,cors);
  } catch(error) {
    return json({error:"Deducto authentication error.",detail:error?.message||"Unknown error",stage:authStage},500,cors);
  }
}

const DEDUCTO_IMAGE_LIMIT = 10 * 1024 * 1024;
function deductoAuth(request, env) {
  const expected = env.DEDUCTO_ADMIN_TOKEN;
  const supplied = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  return !!expected && supplied.length >= 32 && supplied === expected;
}
function validMapPayload(map) {
  if (!map || typeof map !== "object" || !map.board || !map.floors) return "Map JSON must include board and floors.";
  const cols = Number(map.board.dimensions?.columns), rows = Number(map.board.dimensions?.rows);
  if (![8,12,16,20,40].includes(cols) || rows !== cols) return "Board must use an approved fixed square profile (8, 12, 16, 20 or 40).";
  const floors = Object.values(map.floors);
  if (!floors.length || floors.length > 8) return "Map must contain between 1 and 8 floors.";
  for (const floor of floors) {
    if (!Array.isArray(floor.squares) || floor.squares.length !== cols * rows) return "Each floor must contain one record for every board coordinate.";
    if (!Array.isArray(floor.spaces)) return "Each floor must include its room/corridor list.";
  }
  return null;
}
async function handleDeductoMaps(request, env, url) {
  const origin = request.headers.get("Origin") || "";
  const cors = corsHeaders(origin);
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (!ALLOWED_ORIGINS.has(origin)) return json({ error: "Development-origin check failed." }, 403, cors);
  if (!env.DEDUCTO_DB || !env.DEDUCTO_STORAGE) return json({ error: "Deducto storage bindings are not configured." }, 503, cors);
  if (!(await hasDeductoSession(request, env)) && !deductoAuth(request, env)) return json({ error: "Administrator login required." }, 401, {...cors,"Access-Control-Allow-Credentials":"true"});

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
      } else {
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
  return json({ error: "Deducto Map Library endpoint not found." }, 404, cors);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/deducto/auth/")) {
      try { return await handleDeductoAuth(request, env, url); }
      catch (error) { return json({ error: "Deducto authentication error.", detail: error?.message || "Unknown error" }, 500, {...corsHeaders(request.headers.get("Origin")),"Access-Control-Allow-Credentials":"true"}); }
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
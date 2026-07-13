import { join, normalize } from "node:path";

const PORT = Number.parseInt(process.env.PORT ?? "3000", 10);
const BASE_URL =
  process.env.BASE_URL ??
  (process.env.RAILWAY_PUBLIC_DOMAIN
    ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
    : `http://localhost:${PORT}`);
const PUBLIC_DIR = process.env.PUBLIC_DIR;

const links = new Map();
const BASE62 = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(),
    },
  });
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function randomCode(length = 6) {
  let out = "";
  for (let i = 0; i < length; i += 1) {
    out += BASE62[Math.floor(Math.random() * BASE62.length)];
  }
  return out;
}

function generateUniqueCode() {
  let code = randomCode();
  while (links.has(code)) {
    code = randomCode();
  }
  return code;
}

function buildLink(url) {
  const code = generateUniqueCode();
  const createdAt = new Date().toISOString();
  const link = {
    code,
    url,
    shortUrl: `${BASE_URL.replace(/\/$/, "")}/${code}`,
    hits: 0,
    createdAt,
  };
  links.set(code, link);
  return link;
}

async function tryServeStatic(urlPath) {
  if (!PUBLIC_DIR) {
    return null;
  }

  const requestedPath = urlPath === "/" ? "/index.html" : urlPath;
  const decoded = decodeURIComponent(requestedPath);
  const normalized = normalize(decoded)
    .replace(/^([/\\])+/, "")
    .replace(/^([.][.][/\\])+/, "");
  const filePath = join(PUBLIC_DIR, normalized);
  const file = Bun.file(filePath);

  if (!(await file.exists())) {
    return null;
  }

  return new Response(file, {
    status: 200,
    headers: {
      ...corsHeaders(),
    },
  });
}

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const reqUrl = new URL(req.url);
    const { pathname } = reqUrl;

    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    if (req.method === "POST" && pathname === "/api/links") {
      let payload;
      try {
        payload = await req.json();
      } catch {
        return json({ error: "Invalid JSON" }, 400);
      }

      const maybeUrl = payload?.url;
      if (typeof maybeUrl !== "string" || !isHttpUrl(maybeUrl)) {
        return json({ error: "URL must be http(s)" }, 400);
      }

      const link = buildLink(maybeUrl);
      return json(link, 201);
    }

    if (req.method === "GET" && pathname === "/api/links") {
      return json(Array.from(links.values()));
    }

    if (req.method === "GET") {
      const staticResponse = await tryServeStatic(pathname);
      if (staticResponse) {
        return staticResponse;
      }

      const code = pathname.slice(1);
      const link = links.get(code);

      if (!link) {
        return new Response("Not Found", { status: 404, headers: corsHeaders() });
      }

      link.hits += 1;
      return new Response(null, {
        status: 302,
        headers: {
          Location: link.url,
          ...corsHeaders(),
        },
      });
    }

    return new Response("Not Found", { status: 404, headers: corsHeaders() });
  },
});

console.log(`Snip backend listening on :${server.port}`);

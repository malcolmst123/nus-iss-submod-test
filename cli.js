#!/usr/bin/env node

const [, , command, arg1, arg2] = process.argv;
const baseUrl = (arg2 ?? process.env.SNIP_API_BASE ?? "http://localhost:3000").replace(/\/$/, "");

function usage() {
  console.log("Usage:");
  console.log("  node cli.js create <url> [api-base]");
  console.log("  node cli.js list [api-base]");
  console.log("Examples:");
  console.log("  node cli.js create https://example.com");
  console.log("  node cli.js list http://localhost:3000");
}

async function createLink(url) {
  const res = await fetch(`${baseUrl}/api/links`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(body?.error ?? `Request failed (${res.status})`);
    process.exit(1);
  }

  console.log(JSON.stringify(body, null, 2));
}

async function listLinks() {
  const res = await fetch(`${baseUrl}/api/links`);
  const body = await res.json().catch(() => []);

  if (!res.ok) {
    console.error(`Request failed (${res.status})`);
    process.exit(1);
  }

  console.log(JSON.stringify(body, null, 2));
}

if (command === "create") {
  if (!arg1) {
    usage();
    process.exit(1);
  }
  await createLink(arg1);
} else if (command === "list") {
  await listLinks();
} else {
  usage();
  process.exit(command ? 1 : 0);
}
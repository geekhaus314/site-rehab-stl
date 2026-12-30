#!/usr/bin/env node
/**
 * Provision Cloudflare resources for Web Rehab STL.
 * Requires CLOUDFLARE_API_TOKEN. Does not deploy unless --deploy is passed.
 */
import { spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const workersDir = resolve(root, "workers");
const deploy = process.argv.includes("--deploy");

function run(command, args, cwd = root, extraEnv = {}) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, ...extraEnv },
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed:\n${result.stderr || result.stdout}`);
  }
  return `${result.stdout || ""}${result.stderr || ""}`;
}

function requireToken() {
  if (!process.env.CLOUDFLARE_API_TOKEN) {
    throw new Error(
      "CLOUDFLARE_API_TOKEN is not set. Create a token with Account.D1 edit, Workers Scripts edit, Pages edit, and Access edit, then rerun.",
    );
  }
}

function parseDatabaseId(output) {
  const match = output.match(/database_id\s*=\s*"([^"]+)"/) || output.match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
  return match?.[1] || null;
}

function writeDatabaseId(databaseId) {
  const path = resolve(workersDir, "wrangler.toml");
  const current = readFileSync(path, "utf8");
  const next = current.replace(/database_id = "[^"]+"/, `database_id = "${databaseId}"`);
  writeFileSync(path, next);
}

function parseKvId(output) {
  const match = output.match(/id\s*=\s*"([^"]+)"/) || output.match(/([0-9a-f]{32})/i);
  return match?.[1] || null;
}

function writeKvId(filePath, kvId) {
  const current = readFileSync(filePath, "utf8");
  const next = current.replace(/binding = "SESSION"\nid = "[^"]+"/, `binding = "SESSION"\nid = "${kvId}"`);
  writeFileSync(filePath, next);
}

function ensureKv(title) {
  try {
    const created = run("npx", ["wrangler", "kv", "namespace", "create", title], workersDir);
    const id = parseKvId(created);
    if (!id) throw new Error(`Could not parse KV id for ${title}`);
    console.log(created);
    return id;
  } catch (error) {
    const listed = run("npx", ["wrangler", "kv", "namespace", "list"], workersDir);
    const parsed = JSON.parse(listed.slice(listed.indexOf("[")));
    const found = parsed.find((entry) => entry.title === title);
    if (!found?.id) throw error;
    console.log(`KV namespace ${title} already exists.`);
    return found.id;
  }
}

requireToken();

console.log("Checking Cloudflare authentication...");
console.log(run("npx", ["wrangler", "whoami"], workersDir));

console.log("Creating D1 database webrehabstl-leads if needed...");
let databaseId = null;
try {
  const created = run("npx", ["wrangler", "d1", "create", "webrehabstl-leads"], workersDir);
  databaseId = parseDatabaseId(created);
  console.log(created);
} catch (error) {
  const listed = run("npx", ["wrangler", "d1", "list"], workersDir);
  const line = listed.split("\n").find((entry) => entry.includes("webrehabstl-leads"));
  databaseId = line ? parseDatabaseId(line) : null;
  if (!databaseId) throw error;
  console.log("D1 database already exists.");
}

if (!databaseId) {
  throw new Error("Could not determine the D1 database_id.");
}

writeDatabaseId(databaseId);
console.log(`Wrote database_id ${databaseId} to workers/wrangler.toml`);

console.log("Creating SESSION KV namespaces for the Astro Cloudflare adapter...");
const publicSessionId = ensureKv("webrehabstl-session");
const adminSessionId = ensureKv("webrehabstl-admin-session");
writeKvId(resolve(root, "wrangler.toml"), publicSessionId);
writeKvId(resolve(root, "admin-app/wrangler.toml"), adminSessionId);
console.log("Wrote SESSION KV ids to the Pages Wrangler configs.");

console.log("Applying D1 migrations...");
console.log(run("npx", ["wrangler", "d1", "migrations", "apply", "webrehabstl-leads", "--remote"], workersDir));

const adminSecret = process.env.ADMIN_API_SECRET || randomBytes(32).toString("hex");
console.log("Setting Worker secret ADMIN_API_SECRET...");
const secretPut = spawnSync("npx", ["wrangler", "secret", "put", "ADMIN_API_SECRET"], {
  cwd: workersDir,
  encoding: "utf8",
  input: `${adminSecret}\n`,
  env: process.env,
});
if (secretPut.status !== 0) {
  throw new Error(secretPut.stderr || secretPut.stdout || "Failed to set ADMIN_API_SECRET");
}

if (process.env.RESEND_API_KEY) {
  console.log("Setting Worker secret RESEND_API_KEY...");
  const resendPut = spawnSync("npx", ["wrangler", "secret", "put", "RESEND_API_KEY"], {
    cwd: workersDir,
    encoding: "utf8",
    input: `${process.env.RESEND_API_KEY}\n`,
    env: process.env,
  });
  if (resendPut.status !== 0) {
    throw new Error(resendPut.stderr || resendPut.stdout || "Failed to set RESEND_API_KEY");
  }
} else {
  console.log("RESEND_API_KEY not provided. Checkups will still save; email stays off.");
}

if (deploy) {
  console.log("Deploying Worker...");
  console.log(run("npx", ["wrangler", "deploy"], workersDir));
  console.log("Building and deploying public Pages project...");
  console.log(run("npm", ["run", "build"]));
  console.log(run("npx", ["wrangler", "pages", "deploy", "dist", "--project-name", "webrehabstl", "--branch", "main"]));
  console.log("Building and deploying admin Pages project...");
  console.log(run("npm", ["run", "build"], resolve(root, "admin-app")));
  console.log(run("npx", ["wrangler", "pages", "deploy", "dist", "--project-name", "webrehabstl-admin", "--branch", "main"], resolve(root, "admin-app")));
} else {
  console.log("Skipped deploy. Re-run with --deploy only when you want production updated.");
}

console.log(`
Next dashboard steps:
1. Attach webrehabstl.com, www.webrehabstl.com, webrehabstl.info, and www.webrehabstl.info to the public Pages project.
2. Set admin Pages secrets/vars:
   WORKER_API_URL=https://webrehabstl-api.<your-subdomain>.workers.dev
   ADMIN_API_SECRET=${adminSecret}
3. Protect admin.webrehabstl.com with Cloudflare Access and allow only your email.
4. Set the public site PUBLIC_API_URL to the deployed Worker URL.
`);

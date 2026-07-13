#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const repoRoot = resolve(__dirname, "..");

const backendDir = join(repoRoot, "backend");
const frontendDir = join(repoRoot, "frontend");
const cliDir = join(repoRoot, "cli");
const bundleDir = join(repoRoot, "bundle");

const frontendDistRoot = join(frontendDir, "dist", "snip-frontend");
const frontendBrowserDir = join(frontendDistRoot, "browser");
const frontendIndexPath = join(frontendBrowserDir, "index.html");
const bundlePublicDir = join(bundleDir, "public");

const npmBin = process.platform === "win32" ? "npm.cmd" : "npm";
const ngBin = process.platform === "win32"
  ? join(frontendDir, "node_modules", ".bin", "ng.cmd")
  : join(frontendDir, "node_modules", ".bin", "ng");

const shouldPush = process.argv.includes("--push");

function run(command, args, options = {}) {
  const cwd = options.cwd ?? repoRoot;
  const stdio = options.stdio ?? "inherit";
  const encoding = options.encoding;

  const result = spawnSync(command, args, {
    cwd,
    stdio,
    encoding,
    shell: false,
  });

  if (result.error) {
    throw result.error;
  }

  if (typeof result.status === "number" && result.status !== 0) {
    const cmd = `${command} ${args.join(" ")}`;
    throw new Error(`Command failed (${result.status}): ${cmd}`);
  }

  return result;
}

function hasStagedChanges(cwd) {
  const result = spawnSync("git", ["diff", "--cached", "--quiet"], {
    cwd,
    stdio: "ignore",
    shell: false,
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status === 0) {
    return false;
  }

  if (result.status === 1) {
    return true;
  }

  throw new Error(`Unable to inspect staged diff in ${cwd}`);
}

function stageAndCommit(cwd, addPaths, message, noOpMessage) {
  run("git", ["add", ...addPaths], { cwd });

  if (!hasStagedChanges(cwd)) {
    console.log(noOpMessage);
    return false;
  }

  run("git", ["commit", "-m", message], { cwd });
  return true;
}

function ensureFileExists(path, label) {
  if (!existsSync(path)) {
    throw new Error(`${label} missing: ${path}`);
  }
}

function writeBundleFiles() {
  ensureFileExists(join(backendDir, "server.js"), "Backend entry");
  ensureFileExists(join(cliDir, "cli.js"), "CLI entry");
  ensureFileExists(frontendIndexPath, "Frontend build output");

  cpSync(join(backendDir, "server.js"), join(bundleDir, "server.js"));
  cpSync(join(cliDir, "cli.js"), join(bundleDir, "cli.js"));

  rmSync(bundlePublicDir, { recursive: true, force: true });
  mkdirSync(bundlePublicDir, { recursive: true });
  cpSync(frontendBrowserDir, bundlePublicDir, { recursive: true });

  writeFileSync(join(bundleDir, ".env"), "PUBLIC_DIR=./public\n", "utf8");

  const packageJson = {
    name: "snip-bundle",
    private: true,
    scripts: {
      start: "bun server.js",
    },
  };
  writeFileSync(join(bundleDir, "package.json"), `${JSON.stringify(packageJson, null, 2)}\n`, "utf8");

  const dockerfile = [
    "FROM oven/bun:1-alpine",
    "WORKDIR /app",
    "COPY . .",
    "ENV PORT=3000",
    "EXPOSE 3000",
    "CMD [\"bun\", \"server.js\"]",
    "",
  ].join("\n");
  writeFileSync(join(bundleDir, "Dockerfile"), dockerfile, "utf8");

  const dockerIgnore = [
    ".git",
    ".gitmodules",
    "node_modules",
    "npm-debug.log",
    "yarn-error.log",
    "bun.lockb",
    "",
  ].join("\n");
  writeFileSync(join(bundleDir, ".dockerignore"), dockerIgnore, "utf8");

  const railwayJson = {
    $schema: "https://railway.com/railway.schema.json",
    build: {
      builder: "DOCKERFILE",
    },
  };
  writeFileSync(join(bundleDir, "railway.json"), `${JSON.stringify(railwayJson, null, 2)}\n`, "utf8");
}

function main() {
  console.log("Updating source submodules...");
  run("git", ["submodule", "update", "--init", "--remote", "backend", "frontend", "cli"]);

  console.log("Installing frontend dependencies...");
  run(npmBin, ["install"], { cwd: frontendDir });

  console.log("Building frontend bundle...");
  run(ngBin, ["build", "--output-path", "dist/snip-frontend"], { cwd: frontendDir });

  ensureFileExists(frontendIndexPath, "Frontend build output");

  console.log("Assembling bundle submodule content...");
  writeBundleFiles();

  const bundleCommitted = stageAndCommit(
    bundleDir,
    ["."],
    "chore: regenerate bundle output",
    "bundle: no staged changes, skipping commit",
  );

  const superprojectCommitted = stageAndCommit(
    repoRoot,
    ["backend", "frontend", "cli", "bundle", ".gitmodules"],
    "chore: bump submodule pointers",
    "main: no staged changes, skipping commit",
  );

  if (shouldPush) {
    console.log("Pushing bundle branch...");
    run("git", ["push", "origin", "HEAD:bundle"], { cwd: bundleDir });

    console.log("Pushing main branch...");
    run("git", ["push", "origin", "HEAD:main"], { cwd: repoRoot });
  } else {
    console.log("Push skipped (run with --push to publish).\n");
  }

  console.log(
    `Done. bundle commit: ${bundleCommitted ? "created" : "no-op"}; main commit: ${superprojectCommitted ? "created" : "no-op"}`,
  );
}

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
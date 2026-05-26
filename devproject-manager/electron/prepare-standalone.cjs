const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const standaloneDir = path.join(root, ".next", "standalone");
const standaloneNextDir = path.join(standaloneDir, ".next");

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(from, to, { recursive: true });
}

if (!fs.existsSync(path.join(standaloneDir, "server.js"))) {
  throw new Error("Next standalone build was not found. Run npm run build first.");
}

fs.mkdirSync(standaloneNextDir, { recursive: true });
copyDir(path.join(root, ".next", "static"), path.join(standaloneNextDir, "static"));
copyDir(path.join(root, "public"), path.join(standaloneDir, "public"));

console.log("Prepared .next/standalone for Electron packaging.");

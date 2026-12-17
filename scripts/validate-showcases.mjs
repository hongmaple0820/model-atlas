import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";

const source = await readFile(new URL("../docs/data/catalog.js", import.meta.url), "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox, { timeout: 1000 });
const entries = sandbox.window.MODELATLAS_CATALOG;
if (!Array.isArray(entries)) throw new Error("catalog.js must define MODELLATLAS_CATALOG");

let hostedCount = 0;
for (const entry of entries) {
  if (entry.type !== "demo" || entry.demo?.mode !== "hosted-static" || !entry.demo.hostedPath) continue;
  hostedCount++;
  const relativeDir = entry.demo.hostedPath.replace(/^demos\//, "");
  const demoDir = path.resolve(new URL("../docs/demos/", import.meta.url).pathname, relativeDir);
  const demoRoot = path.resolve(new URL("../docs/demos/", import.meta.url).pathname);
  if (!demoDir.startsWith(demoRoot + path.sep)) throw new Error(`${entry.id}: hostedPath escapes docs/demos`);
  const entryFile = entry.demo.entryFile || "index.html";
  if (path.isAbsolute(entryFile) || entryFile.split(/[\\/]/).includes("..")) throw new Error(`${entry.id}: unsafe entryFile`);
  const filePath = path.resolve(demoDir, entryFile);
  if (!filePath.startsWith(demoDir + path.sep)) throw new Error(`${entry.id}: entryFile escapes its demo directory`);
  try {
    const info = await stat(filePath);
    if (!info.isFile()) throw new Error("not a file");
  } catch {
    throw new Error(`${entry.id}: hosted demo entry does not exist: docs/demos/${relativeDir}/${entryFile}`);
  }
}
console.log(`Hosted demo validation passed: ${hostedCount} hosted-static entries checked.`);

import { build } from "esbuild";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
if (process.env.YUGALA_ARCHIVE_DATA_DIR) {
  const temporary = await mkdtemp(join(tmpdir(), "yugala-discovery-"));
  try {
    const entry = join(temporary, "catalog.mjs");
    await build({
      entryPoints: ["scripts/export-library.ts"],
      outfile: entry,
      bundle: true,
      platform: "node",
      format: "esm",
    });
    const exported = spawnSync(process.execPath, [entry], { stdio: "inherit" });
    if (exported.status !== 0) throw new Error("Library catalog export failed");
    const result = spawnSync(
      "python3",
      [
        "server/build_library_index.py",
        process.cwd(),
        process.env.YUGALA_ARCHIVE_DATA_DIR,
        process.env.YUGALA_LIBRARY_DB ||
          "/var/lib/yugala-library/search.sqlite",
      ],
      { stdio: "inherit" },
    );
    if (result.status !== 0) throw new Error("Discovery index failed");
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

import fs from "fs";
import path from "path";

const storeSongs = (
  constellationMap: Record<string, { songName: string; anchorTime: number }[]>,
  outDir: string,
  options: { append?: boolean } = {},
): { filePath: string; writelines: number } => {
  console.log(Object.keys(constellationMap).length);
  const { append = true } = options;
  const resolvedPath = path.resolve(outDir);

  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });

  const lines = [];

  for (const [hash, entries] of Object.entries(constellationMap)) {
    const list = Array.isArray(entries) ? entries : [entries];

    for (const entry of list) {
      lines.push(
        JSON.stringify({
          hash,
          songName: entry.songName,
          anchorTime: entry.anchorTime,
        }),
      );
    }
  }

  const payload = lines.length > 0 ? `${lines.join("\n")}\n` : "";

  if (append) {
    fs.appendFileSync(resolvedPath, payload, "utf-8");
  } else {
    fs.writeFileSync(resolvedPath, payload, "utf-8");
  }

  return { filePath: resolvedPath, writelines: lines.length };
};

export { storeSongs };

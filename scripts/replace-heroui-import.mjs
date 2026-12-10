import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), "src");

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/\.tsx?$/.test(entry.name)) {
      let text = fs.readFileSync(p, "utf8");
      const next = text.replaceAll("@heroui/react", "@/src/lib/heroui");
      if (next !== text) fs.writeFileSync(p, next);
    }
  }
}

walk(root);
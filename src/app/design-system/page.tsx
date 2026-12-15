import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { DesignSystem } from "../../components/design-system";
export const metadata = { title: "Puppertino · Biblioteca visual | Vértice" };
export default async function DesignPage() {
  const directory = path.join(
    process.cwd(),
    "node_modules/@codedgar/puppertino/dist/css",
  );
  const files = (await readdir(directory)).filter(
    (f) => f.endsWith(".css") && !f.endsWith(".min.css"),
  );
  const css = (
    await Promise.all(
      files.map((f) => readFile(path.join(directory, f), "utf8")),
    )
  ).join("\n");
  const classes = [...new Set(css.match(/\.p-[a-zA-Z0-9_-]+/g))]
    .map((c) => c.slice(1))
    .sort();
  return <DesignSystem classes={classes} />;
}

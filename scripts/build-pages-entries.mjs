import { copyFile, mkdir, readFile } from "node:fs/promises"
import { dirname, join } from "node:path"

// Pages serves /name from name.html. The production router uses absolute, literal paths.
const router = await readFile("src/routes/AppRoutes.jsx", "utf8")
const paths = Array.from(router.matchAll(/<Route\s+path="(\/[\w/-]+)"/g), match => match[1])
const entries = new Set(["404.html"])
for (const route of paths) {
  const page = route.slice(1)
  entries.add(page + ".html")
  // A parent such as /admin also has a directory because of its child routes.
  if (paths.some(child => child.startsWith(route + "/"))) entries.add(join(page, "index.html"))
}

for (const entry of entries) {
  const file = join("dist", entry)
  await mkdir(dirname(file), { recursive: true })
  await copyFile("dist/index.html", file)
}

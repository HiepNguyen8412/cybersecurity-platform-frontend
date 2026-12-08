import { copyFile, mkdir, readFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { SAMPLE_CERT_CODES } from "../src/data/sampleCertificateCodes.js"

// Pages serves /name from name.html. The production router uses absolute, literal paths.
const router = await readFile("src/routes/AppRoutes.jsx", "utf8")
const paths = Array.from(router.matchAll(/<Route\s+path="(\/[\w/-]+)"/g), match => match[1])
const entries = new Set(["404.html"])
for (const route of paths) {
  const page = route.slice(1)
  entries.add(page + ".html")
  // A parent such as /admin also has a directory because of its child routes.
  // /learning/workspace also gets an index.html entry to support trailing slashes cleanly.
  if (
    route === "/learning/workspace" ||
    paths.some(child => child.startsWith(route + "/"))
  ) {
    entries.add(join(page, "index.html"))
  }
}

// Old bookmarks contain the certificate code in the path, so each needs a Pages file.
const additionalCodes = (process.env.LEGACY_CERTIFICATE_CODES ?? "").split(/[\s,]+/).filter(Boolean)
for (const code of [...SAMPLE_CERT_CODES, ...additionalCodes]) {
  if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(code)) {
    throw new Error("Invalid certificate code in the Pages entry list")
  }
  entries.add(join("verify", code + ".html"))
}
entries.add(join("verify", "index.html"))

for (const entry of entries) {
  const file = join("dist", entry)
  await mkdir(dirname(file), { recursive: true })
  await copyFile("dist/index.html", file)
}

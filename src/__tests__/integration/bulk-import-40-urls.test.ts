import { describe, expect, it } from "vitest"
import { readFileSync } from "fs"
import { parseUniqueUrls } from "@/modules/admin/import-utils"
import { extractYouTubeId } from "@/lib/video-utils"

describe("Bulk import integration: 40 URLs fixture", () => {
  it("normaliza, deduplica y extrae video IDs válidos para todo el lote", () => {
    const raw = readFileSync("scratch/bulk_urls_40.txt", "utf8")
    const deduped = parseUniqueUrls(raw)
    const ids = deduped.map((url) => extractYouTubeId(url))

    expect(deduped.length).toBe(40)
    expect(ids.every((id) => typeof id === "string" && id.length === 11)).toBe(true)
  })
})

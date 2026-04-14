import { describe, expect, it } from "vitest"
import { parseUniqueUrls, suggestCategoryId, validateYouTubeUrl } from "@/modules/admin/import-utils"

describe("admin import utils", () => {
  it("deduplica urls y elimina líneas vacías", () => {
    const parsed = parseUniqueUrls(`
      https://youtube.com/watch?v=dQw4w9WgXcQ
      https://youtube.com/watch?v=dQw4w9WgXcQ

      https://youtu.be/3JZ_D3ELwOQ
    `)
    expect(parsed.length).toBe(2)
  })

  it("valida urls de youtube", () => {
    expect(validateYouTubeUrl("https://youtube.com/watch?v=dQw4w9WgXcQ").valid).toBe(true)
    expect(validateYouTubeUrl("https://vimeo.com/123").valid).toBe(false)
  })

  it("sugiere categoría por coincidencia simple", () => {
    const suggestion = suggestCategoryId("Best horror short film", [
      { id: "1", name: "Horror", slug: "horror" },
      { id: "2", name: "Comedy", slug: "comedy" },
    ])
    expect(suggestion?.id).toBe("1")
  })
})

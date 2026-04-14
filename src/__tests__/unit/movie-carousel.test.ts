import { describe, expect, it } from "vitest"
import { computeItemsPerPage } from "@/modules/catalog/components/movie-carousel"

describe("movie carousel pagination", () => {
  it("returns at least one item for tiny widths", () => {
    expect(computeItemsPerPage(0)).toBe(1)
    expect(computeItemsPerPage(120)).toBe(1)
  })

  it("applies mobile/tablet/desktop caps", () => {
    expect(computeItemsPerPage(500)).toBeLessThanOrEqual(3)
    expect(computeItemsPerPage(800)).toBeLessThanOrEqual(3)
    expect(computeItemsPerPage(1100)).toBeLessThanOrEqual(4)
    expect(computeItemsPerPage(1500)).toBeLessThanOrEqual(5)
  })

  it("scales up with width without decreasing", () => {
    const w1 = computeItemsPerPage(640)
    const w2 = computeItemsPerPage(900)
    const w3 = computeItemsPerPage(1280)
    expect(w2).toBeGreaterThanOrEqual(w1)
    expect(w3).toBeGreaterThanOrEqual(w2)
  })
})

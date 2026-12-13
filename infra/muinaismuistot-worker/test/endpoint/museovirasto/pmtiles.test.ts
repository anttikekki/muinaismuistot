import { beforeEach, describe, expect, it } from "vitest"
import { museovirastoRequest, pmtilesBody, resetMuseovirastoData } from "../../support/museovirasto"

beforeEach(resetMuseovirastoData)

describe("Museovirasto PMTiles endpoint", () => {
  it("serves byte ranges", async () => {
    const response = await museovirastoRequest("/pmtiles", { headers: { Range: "bytes=0-6" } })

    expect(response.status).toBe(206)
    expect(response.headers.get("Content-Range")).toBe(`bytes 0-6/${pmtilesBody.length}`)
    expect(new TextDecoder().decode(await response.arrayBuffer())).toBe("PMTiles")
  })

  it("serves the last bytes of the archive", async () => {
    const response = await museovirastoRequest("/pmtiles", { headers: { Range: "bytes=-3" } })

    expect(response.status).toBe(206)
    expect(response.headers.get("Content-Length")).toBe("3")
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(pmtilesBody.slice(-3))
  })

  it.each(["bytes=0-1,4-5", "bytes=5-2", `bytes=${pmtilesBody.length}-`, "items=0-1"])("rejects %s", async (range) => {
    const response = await museovirastoRequest("/pmtiles", { headers: { Range: range } })

    expect(response.status).toBe(416)
  })

  it("does not expose an unused HEAD operation", async () => {
    const response = await museovirastoRequest("/pmtiles", { method: "HEAD" })

    expect(response.status).toBe(405)
    expect(response.headers.get("Allow")).toBe("GET, OPTIONS")
  })
})

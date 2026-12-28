// Jakaja zoom-tasoilla 0–5. Tasolta 6 alkaen piirretään aina kaikki pisteet.
const divisors = [32, 32, 16, 8, 4, 2]
const pointLimit = 20_000

type Clock = Pick<
  Window,
  | "requestAnimationFrame"
  | "cancelAnimationFrame"
  | "setTimeout"
  | "clearTimeout"
>

// Uusi pyyntö korvaa edellisen sekä ennen seuraavaa ruutua että viiveen aikana.
function afterFrame(clock: Clock, delay: number) {
  let frame: number | undefined
  let timer: number | undefined

  return (update: () => void) => {
    if (frame !== undefined) clock.cancelAnimationFrame(frame)
    if (timer !== undefined) clock.clearTimeout(timer)
    frame = clock.requestAnimationFrame(() => {
      frame = undefined
      timer = clock.setTimeout(() => {
        timer = undefined
        update()
      }, delay)
    })
  }
}

/**
 * Mittaus alkaa asetusten vaihtuessa tai karttatiilien latauduttua.
 * OpenLayers kutsuu shouldRenderPoint-metodia suodattimet läpäiseville
 * pisteille. Laskemme tyylikutsuja, emme yksilöllisiä rekisterikohteita.
 * Tason postrender päättää mittauksen ja vahvistaa harvennuksen tilan.
 */
export class MuseovirastoRendering {
  private divisor = 1
  private sampling = false
  private pointCount?: number
  private pendingTiles = 0
  private readonly scheduleMeasurement
  public readonly scheduleSettingsUpdate

  constructor(
    private readonly redraw: () => void,
    clock: Clock = window
  ) {
    // Suodatinmuutokset näkyvät nopeasti. Tiilille annetaan enemmän aikaa,
    // jotta peräkkäiset latauserät eivät käynnistä turhia mittauksia.
    this.scheduleSettingsUpdate = afterFrame(clock, 25)
    this.scheduleMeasurement = afterFrame(clock, 100)
  }

  setZoom(zoom: number | undefined) {
    const level = Math.max(0, Math.floor(zoom ?? 0))
    this.divisor = divisors[level] ?? 1
  }

  tileLoadStarted() {
    this.pendingTiles++
  }

  tileLoadFinished() {
    this.pendingTiles = Math.max(0, this.pendingTiles - 1)
    if (this.pendingTiles === 0)
      this.scheduleMeasurement(() => this.beginMeasurement())
  }

  beginMeasurement() {
    this.pointCount = 0
    this.redraw()
  }

  shouldRenderPoint(feature: {
    getId(): string | number | undefined
  }): boolean {
    if (this.pointCount !== undefined) this.pointCount++
    if (this.divisor === 1) return true

    // Ensimmäisellä tiheällä piirrolla harvennus alkaa heti rajan ylityttyä.
    // Seuraavilla piirroilla se koskee kaikkia pisteitä alusta asti.
    if (!this.sampling && (this.pointCount ?? 0) <= pointLimit) return true

    // Sama tunniste valitaan joka piirrolla. Ilman luotettavaa tunnistetta
    // piste näytetään aina.
    const id = Number(feature.getId())
    return !Number.isSafeInteger(id) || id % this.divisor === 0
  }

  finishMeasurement() {
    if (this.pointCount === undefined) return
    const sampling = this.divisor > 1 && this.pointCount > pointLimit
    this.pointCount = undefined

    // Vain tilan vaihto vaatii uuden piirron, jotta koko näkymässä
    // käytetään samaa sääntöä. Tavallinen postrender ei käynnistä silmukkaa.
    if (sampling !== this.sampling) {
      this.sampling = sampling
      this.redraw()
    }
  }
}

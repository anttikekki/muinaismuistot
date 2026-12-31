// MARY2 (2024). Each municipal PDF is indexed by the first ALUE_ID
// and the starting PDF page of each consecutive site card.
// Shared sites 56 and 175 use Hollola and Orimattila respectively.
const reports: [string, number, number[]][] = [
  [
    "Asikkala",
    1,
    [1, 5, 11, 13, 16, 18, 22, 24, 27, 30, 32, 36, 39, 42, 45, 48, 51, 54, 56]
  ],
  ["Hartola", 20, [1, 6, 8, 11, 14, 17]],
  [
    "Heinola",
    26,
    [1, 6, 9, 12, 15, 18, 21, 23, 25, 27, 30, 32, 35, 38, 41, 43, 45, 48, 50]
  ],
  [
    "Hollola",
    45,
    [
      1, 4, 7, 9, 11, 13, 15, 17, 21, 25, 27, 30, 33, 36, 38, 40, 43, 47, 50,
      52, 56, 59, 63, 66, 68
    ]
  ],
  ["Iitti", 70, [1, 7, 10, 12, 14, 18, 22, 28, 31, 34, 37, 39, 41, 44, 46]],
  ["Karkola", 85, [1, 6, 11, 14, 17, 20, 25, 28, 31]],
  [
    "Lahti",
    94,
    [
      1, 4, 6, 12, 14, 17, 22, 25, 28, 31, 34, 38, 42, 45, 48, 51, 54, 56, 58,
      61, 63, 65, 67, 69, 71, 73, 76, 79, 81, 83, 85, 87, 89, 91, 93, 99, 102,
      106, 108, 110, 113, 115, 117, 120, 122, 125, 127, 130, 132, 134, 136, 138,
      140, 142, 144, 146, 148, 150, 152, 154, 156, 158
    ]
  ],
  [
    "Orimattila",
    156,
    [
      1, 5, 8, 11, 13, 15, 18, 22, 25, 28, 30, 33, 36, 38, 41, 43, 45, 48, 50,
      52, 54, 58, 61, 63, 65, 68, 71, 73
    ]
  ],
  ["Padasjoki", 184, [1, 7, 10, 13, 16, 18, 21, 25, 29, 31, 34, 36, 39, 42]],
  ["Sysma", 198, [1, 7, 10, 13, 15, 18, 21, 23, 26, 28, 30, 33, 36]]
]

export function paijatHameCard(id: number) {
  if (!Number.isInteger(id)) return undefined
  for (const [municipality, first, pages] of reports) {
    const page = pages[id - first]
    if (page)
      return `https://paijat-hame.fi/wp-content/uploads/2025/02/MARY2_aluekortti_${municipality}.pdf#page=${page}`
  }
  return undefined
}

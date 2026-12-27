/** Opening lines that fit the eight bars, 1 = low do to 8 = high do. Check new ones against a real score. */
export interface Song { id: string; name: string; notes: number[] }
const song = (id: string, name: string, notes: string): Song => ({ id, name, notes: [...notes.replace(/\s/g, '')].map(Number) })

// The six Filipino songs were read off published scores, moved into the bars' range without changing a note.
export const songs: Song[] = [
  song('bahay-kubo', 'Bahay Kubo', '1453 1231'),
  song('leron', 'Leron Leron Sinta', '554345 565454'),
  song('sitsiritsit', 'Sitsiritsit Alibangbang', '55535432 44424321'),
  song('lobo', 'Ako ay May Lobo', '345531 345432'),
  song('pakitong', 'Tong Tong Tong Pakitong-kitong', '123444164 4164164'),
  song('magtanim', 'Magtanim ay Di Biro', '3458351 1235432'),
  song('twinkle', 'Twinkle Twinkle', '1155665 4433221'),
  song('jingle', 'Jingle Bells', '333 333 35123'),
  song('mary', 'Mary Had a Little Lamb', '3212333 222 355'),
  song('birthday', 'Happy Birthday', '112143 112154'),
  song('macdonald', 'Old MacDonald', '4441221 66554'),
  song('row', 'Row Your Boat', '11123 32345'),
  song('sleeping', 'Are You Sleeping', '1231 1231 345 345'),
  song('bridge', 'London Bridge', '5654345 234 345'),
  song('buns', 'Hot Cross Buns', '321 321 11112222 321'),
  song('old-man', 'This Old Man', '535 535 6543234'),
  song('saints', 'When the Saints', '1345 1345 1345 3132'),
  song('joy', 'Ode to Joy', '3345 5432 1123 322'),
]
/** Longest song that fits the two rows of notes. */
export const MOST_NOTES = 18

import type { CategoryId, Cut, Photo, Product, TileArt } from '../lib/types'

// Names, prices and box contents come from the shop's own Instagram posts of December 12, 2026.
// Lines marked SAMPLE are made up for the MVP: ask the shop before launch.
// Photos live in public/photos and cut-out toys in public/toys, each as <name>-s.webp and <name>-l.webp.

export const categories: { id: CategoryId; name: string }[] = [
  { id: 'learning', name: 'Learning' },
  { id: 'puzzles', name: 'Puzzles' },
  { id: 'pretend', name: 'Pretend play' },
  { id: 'making', name: 'Art and building' },
]

const pic = (src: string, alt: string): Photo => ({ src, alt })
const cut = (src: string, at: Cut['at'], more: Omit<Cut, 'src' | 'at'> = {}): Cut => ({ src, at, ...more })
const tile = (bg: TileArt['bg'], alt: string, ...cuts: Cut[]): TileArt => ({ bg, alt, cuts })
const full = (photo: string, alt: string): TileArt => ({ bg: 'navy', alt, photo, cuts: [] })
/** A box held up in someone's hand. The wrist runs off the bottom left corner, where the photo ended. */
const held = (src: string, alt: string) => tile('navy', alt, cut(src, { left: '0', bottom: '0', width: '99%' }))

const SMALL_PARTS = 'Small parts. Not for children under 3.'

export const products: Product[] = [
  {
    id: 'eight-in-one',
    name: '8-in-1 Wooden Toy Set',
    price: 360,
    category: 'learning',
    facts: '8 toys in one set',
    blurb: 'Eight wooden toys for numbers, shapes, colors and music.',
    includes: ['Rainbow xylophone', 'Number and math puzzle board', 'Learning clock puzzle', 'Rainbow ring stacker', 'Shape sorter', 'Bendy caterpillar', 'Tangram puzzle', 'Mini bead maze'],
    age: '3 and up', // SAMPLE
    safety: SMALL_PARTS, // SAMPLE
    tile: tile('red', 'All eight wooden toys together', cut('group8', { left: '-34%', bottom: '0', height: '103%' })),
    wide: tile('red', 'All eight wooden toys together', cut('group8', { left: '0', bottom: '-3%', height: '113%' })),
    photos: [
      pic('eight-xylophone', 'Rainbow xylophone'),
      pic('eight-numbers', 'Number and math puzzle board'),
      pic('eight-clock', 'Clock puzzle with numbered shapes'),
      pic('eight-stacker', 'Rainbow ring stacker'),
      pic('eight-shapes', 'Shape sorter with four posts'),
      pic('eight-caterpillar', 'Bendy caterpillar with round beads'),
      pic('eight-beads', 'Mini bead maze'),
      pic('eight-tangram', 'Tangram puzzle in its tray'),
    ],
  },
  {
    id: 'ten-frame',
    name: 'Ten Frame Math Set',
    price: 350,
    category: 'learning',
    facts: 'Wooden boards, pegs and cards',
    blurb: 'Count, add and subtract by placing pegs on a wooden board. Covers numbers 1 to 20, odd and even, and greater than or less than.',
    includes: ['2 wooden ten frame boards', 'Counting pegs', 'Number and symbol discs', 'Addition and subtraction flashcards', 'Activity guide', 'Drawstring pouch'],
    age: '3 and up',
    safety: SMALL_PARTS,
    tile: tile('navy', 'Ten frame box held up, with its pegs, discs and flashcards', cut('tenbox', { left: '-9%', bottom: '3%', width: '107%' }), cut('pegs', { right: '-26%', bottom: '-22%', width: '84%' }, { turn: 7, clip: 'polygon(8.5% 38.5%, 57.5% 42%, 58.5% 44%, 56.5% 71%, 5.5% 69.5%, 6% 66%)' })),
    photos: [
      pic('tenframe-parts', 'Everything inside the ten frame box'),
      pic('tenframe-open', 'Ten frame boards, pegs, number discs and flashcards'),
      pic('tenframe-guide', 'Activity guide showing addition and subtraction'),
    ],
  },
  {
    id: 'word-spelling',
    name: 'Word Spelling Game',
    price: 180,
    category: 'learning',
    facts: 'Up to 4 players',
    blurb: 'Pick a card, spell the word with letter cubes and ring the bell. Most cards wins. Up to 4 players, and no helping, Mommy and Daddy.',
    includes: ['20 letter cubes in 4 colors', '64 picture and word cards', 'Game bell', 'Instruction manual'],
    age: '3 and up',
    safety: SMALL_PARTS,
    round: true,
    tile: tile('yellow', 'Letter cubes, picture cards and the game bell in the box', cut('cubes2', { left: '-13%', bottom: '0', width: '121%' })),
    photos: [
      pic('spelling-box', 'Front of the Word Spelling Game box'),
      pic('spelling-guide', 'Instruction manual with an example word'),
    ],
  },
  {
    id: 'food-cutting',
    name: 'Food Cutting Set',
    price: 250,
    category: 'pretend',
    facts: 'With board and toy knife',
    blurb: 'Slice the wooden food on the board, then stick the halves back together.',
    includes: ['Wooden food that pulls apart', 'Chopping board', 'Toy knife'],
    age: '3 and up', // SAMPLE
    safety: SMALL_PARTS, // SAMPLE
    tile: tile('teal', 'Wooden donut, ice cream and cookie cut in halves, with a toy knife', cut('cut-desserts', { left: '-3%', bottom: '0', width: '108%' })),
    photos: [],
    variantLabel: 'Set',
    variants: [
      { id: 'desserts', name: 'Desserts', detail: 'Ice cream, donut, cookie, cupcake, macaron and more', pick: 'cut-desserts', tile: full('cut-desserts', 'Desserts set: donut, ice cream, cookie and macaron') },
      { id: 'fruits', name: 'Fruits', detail: 'Watermelon, strawberry, banana, avocado, kiwi, dragon fruit and more', pick: 'cut-fruits', tile: full('cut-fruits', 'Fruits set: dragon fruit, watermelon, orange, banana, kiwi and avocado') },
      { id: 'vegetables', name: 'Vegetables', detail: 'Carrot, eggplant, tomato, mushroom, onion, bell pepper and more', pick: 'cut-vegetables', tile: full('cut-vegetables', 'Vegetables set: eggplant, onion, tomato, mushroom and peas') },
      { id: 'meals', name: 'Meals and snacks', detail: 'Burger, hotdog, fish, chicken, egg, sausage and more', pick: 'cut-meals', tile: full('cut-meals', 'Meals and snacks set: fish, hotdog, burger and egg') },
    ],
  },
  {
    id: 'salad',
    name: 'Salad Play Set',
    price: 215,
    category: 'pretend',
    facts: 'Wooden food, bowl and servers',
    blurb: 'For the child who won’t eat vegetables but will happily serve you some. Natural wood with rounded edges.',
    includes: ['Salad bowl', 'Wooden spoon and fork', 'Lettuce, tomato, cucumber and onion', 'Cheese, bacon, fried egg and grilled patty', 'Salt shaker', 'Chili and tomato sauce'],
    age: '2 and up',
    safety: 'Use with an adult nearby.',
    tile: tile('red', 'Salad bowl with wooden lettuce, egg and tomato', cut('salad', { left: '0', bottom: '0', width: '100%' })),
    photos: [
      pic('salad-open', 'Salad bowl with its salt shaker and sauces'),
      pic('salad-bowl', 'Wooden onion, lettuce and tomato in the bowl'),
      pic('salad-box', 'Front of the Salad Play Toy Set box'),
    ],
  },
  {
    id: 'jigsaw',
    name: 'Children’s Jigsaw Puzzle',
    price: 150,
    category: 'puzzles',
    facts: '7 designs, 24 to 60 pieces',
    blurb: 'Comes in a box with its own rope handle. Parents have been known to take over.',
    includes: ['One puzzle in the design you choose', 'Carrying box'],
    age: '3 and up',
    safety: SMALL_PARTS,
    tile: held('jig-sea', 'Under the Sea puzzle box held up'),
    wide: tile('navy', 'Under the Sea, Outer Space and Mermaid Kingdom puzzle boxes',
      cut('jig-space', { left: '28%', top: '4%', width: '45%' }, { turn: -3, clip: 'polygon(12.5% 7%, 93% 0, 100% 78%, 17% 100%)' }),
      cut('jig-sea', { left: '0', bottom: '0', width: '46%' }),
      cut('jig-mermaid', { right: '1.5%', bottom: '6%', width: '45%' }, { turn: 4, clip: 'polygon(12% 4%, 92% 0, 100% 87%, 13% 100%)' })),
    photos: [pic('jigsaw-pieces', 'Forest puzzle half finished on a table')],
    variantLabel: 'Design',
    variants: [
      { id: 'sea', name: 'Under the Sea', detail: '48 pieces', pick: 'box-sea', tile: held('jig-sea', 'Under the Sea box, 48 pieces') },
      { id: 'space', name: 'Outer Space', detail: '60 pieces', pick: 'box-space', tile: held('jig-space', 'Outer Space box, 60 pieces') },
      { id: 'mermaid', name: 'Mermaid Kingdom', detail: '60 pieces', pick: 'box-mermaid', tile: held('jig-mermaid', 'Mermaid Kingdom box, 60 pieces') },
      { id: 'safari', name: 'Safari Animals', detail: '24 pieces', pick: 'box-safari', tile: held('jig-safari', 'Safari Animals box, 24 pieces') },
      { id: 'forest', name: 'Forest Adventure', detail: '60 pieces', pick: 'box-forest', tile: held('jig-forest', 'Forest Adventure box, 60 pieces') },
      { id: 'transport', name: 'Transportation', detail: '60 pieces', pick: 'box-transport', tile: held('jig-transport', 'Transportation box, 60 pieces') },
      { id: 'zootopia', name: 'Zootopia', detail: '60 pieces', pick: 'box-zootopia', tile: held('jig-zootopia', 'Zootopia box, 60 pieces') },
    ],
  },
  {
    id: 'block-challenge',
    name: 'Block Puzzle Challenge',
    price: 130,
    category: 'puzzles',
    facts: '128 pieces',
    blurb: 'Pick a card and fill its shape with blocks, leaving no gaps. Play alone or race someone.',
    includes: ['128 pieces', 'Challenge cards in several difficulty levels'],
    age: '3 and up',
    safety: 'Not for children under 3.',
    tile: tile('yellow', 'Block puzzle box held up', cut('challengebox', { left: '0', bottom: '0', width: '100%' })),
    photos: [pic('challenge-open', 'Challenge cards and a bag of colorful wooden blocks')],
  },
  {
    id: 'tetris-board',
    name: 'Tetris Puzzle Board',
    price: 100,
    category: 'puzzles',
    facts: 'Comes in a gift bag',
    blurb: 'Fit every block into the tray, or build a fish, a house or a robot. It comes in a clear gift bag with a birthday ribbon.',
    includes: ['Wooden tray', 'Colorful wooden blocks', 'Gift bag and ribbon'],
    age: '3 and up',
    safety: SMALL_PARTS,
    tile: tile('teal', 'Wooden Tetris board in its clear gift bag', cut('tetris', { left: '17%', top: '0', width: '66%' })),
    photos: [
      pic('tetris-front', 'Close-up of the board in its gift bag'),
      pic('tetris-shapes', 'Back of the pack with shapes to build'),
    ],
  },
  {
    id: 'markers',
    name: '60-Color Acrylic Markers',
    price: 320, // SAMPLE
    category: 'making',
    facts: 'In a box with a lid',
    blurb: 'Sixty acrylic markers in a storage box with a lid.',
    includes: ['60 markers', 'Storage box'],
    tile: tile('red', 'Clear box of 60 acrylic markers', cut('markers', { left: '14%', bottom: '7%', width: '72%' })),
    photos: [pic('markers', 'Marker box on top of the salad set')],
  },
  {
    id: 'building-blocks',
    name: 'DIY Building Blocks',
    price: 150, // SAMPLE
    category: 'making',
    facts: '80 or 160 pieces',
    blurb: 'Snap-together blocks with windows and roofs, for building little houses.',
    includes: ['Blocks in the size you choose', 'Windows and roofs'],
    age: '3 and up',
    tile: full('blocks-160', 'Box of 160 building blocks with houses built from them'),
    photos: [],
    variantLabel: 'Size',
    variants: [
      { id: '160', name: '160 pieces', price: 250, pick: 'blocks-160', tile: full('blocks-160', 'Box of 160 building blocks') }, // SAMPLE price
      { id: '80', name: '80 pieces', pick: 'blocks-80', tile: full('blocks-80', 'Box of 80 building blocks') },
    ],
  },
]

/** What one of this toy costs, in the design or size chosen. null while the shop hasn't set a price. */
export const priceOf = (p: Product, variantId?: string) => p.variants?.find((v) => v.id === variantId)?.price ?? p.price
/** True when some sizes cost more, so the card says "From". */
export const pricesVary = (p: Product) => !!p.variants?.some((v) => v.price !== undefined && v.price !== p.price)

export const findProduct = (id: string) => products.find((p) => p.id === id)
export const lowestPrice = Math.min(...products.flatMap((p) => (p.price === null ? [] : [p.price])))

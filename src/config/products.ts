import type { CategoryId, Photo, Product } from '../lib/types'

// Names, prices and box contents come from the shop's own Instagram posts of December 12, 2026.
// Photo names point at public/photos/<name>-s.webp and <name>-l.webp.

export const categories: { id: CategoryId; name: string }[] = [
  { id: 'learning', name: 'Learning' },
  { id: 'puzzles', name: 'Puzzles' },
  { id: 'pretend', name: 'Pretend play' },
  { id: 'making', name: 'Art and building' },
]

const pic = (src: string, alt: string): Photo => ({ src, alt })
const SMALL_PARTS = 'Small parts. Not for children under 3.'

export const products: Product[] = [
  {
    id: 'eight-in-one',
    name: '8-in-1 Wooden Toy Set',
    price: 360,
    category: 'learning',
    blurb: 'Eight wooden toys in one set, for numbers, shapes, colors and music.',
    includes: ['Rainbow xylophone', 'Number and math puzzle board', 'Learning clock puzzle', 'Rainbow ring stacker', 'Shape sorter', 'Bendy caterpillar', 'Tangram puzzle', 'Mini bead maze'],
    photos: [
      pic('eight-all', 'All eight wooden toys on a table'),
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
    name: 'Wooden Ten Frame Math Set',
    price: 350,
    category: 'learning',
    blurb: 'Count, add and subtract by placing pegs on a wooden board. Covers numbers 1 to 20, odd and even, and greater than or less than.',
    includes: ['2 wooden ten frame boards', 'Counting pegs', 'Number and symbol discs', 'Addition and subtraction flashcards', 'Activity guide', 'Drawstring pouch'],
    age: '3 and up',
    safety: SMALL_PARTS,
    photos: [
      pic('tenframe-open', 'Ten frame boards, pegs, number discs and flashcards'),
      pic('tenframe-parts', 'Everything inside the ten frame box'),
      pic('tenframe-box', 'Front of the Ten Frame Sets box'),
      pic('tenframe-guide', 'Activity guide showing addition and subtraction'),
    ],
  },
  {
    id: 'word-spelling',
    name: 'Word Spelling Game',
    price: 180,
    category: 'learning',
    blurb: 'Pick a card, spell the word with letter cubes and ring the bell. Whoever collects the most cards wins. Up to 4 players.',
    includes: ['20 letter cubes in 4 colors', '64 picture and word cards', 'Game bell', 'Instruction manual'],
    age: '3 and up',
    safety: SMALL_PARTS,
    photos: [
      pic('spelling-open', 'Letter cubes, picture cards and the game bell in the box'),
      pic('spelling-box', 'Front of the Word Spelling Game box'),
      pic('spelling-guide', 'Instruction manual with an example word'),
    ],
  },
  {
    id: 'food-cutting',
    name: 'Wooden Food Cutting Set',
    price: 250,
    category: 'pretend',
    blurb: 'Slice the wooden food on the board, then stick the halves back together.',
    includes: ['Wooden food that pulls apart', 'Chopping board', 'Toy knife'],
    photos: [pic('cut-fruits', 'Wooden fruit cut in halves with a board and toy knife')],
    variantLabel: 'Set',
    variants: [
      { id: 'fruits', name: 'Fruits', detail: 'Watermelon, strawberry, banana, avocado, kiwi, dragon fruit and more', photo: pic('cut-fruits', 'Fruits set: dragon fruit, watermelon, orange, banana, kiwi and avocado') },
      { id: 'vegetables', name: 'Vegetables', detail: 'Carrot, eggplant, tomato, mushroom, onion, bell pepper and more', photo: pic('cut-vegetables', 'Vegetables set: eggplant, onion, tomato, mushroom and peas') },
      { id: 'meals', name: 'Meals and snacks', detail: 'Burger, hotdog, fish, chicken, egg, sausage and more', photo: pic('cut-meals', 'Meals and snacks set: fish, hotdog, burger and egg') },
      { id: 'desserts', name: 'Desserts', detail: 'Ice cream, donut, cookie, cupcake, macaron and more', photo: pic('cut-desserts', 'Desserts set: donut, ice cream, cookie and macaron') },
    ],
  },
  {
    id: 'salad',
    name: 'Wooden Salad Play Set',
    price: 215,
    category: 'pretend',
    blurb: 'Mix and serve a pretend salad. Natural wood with rounded edges.',
    includes: ['Salad bowl', 'Wooden spoon and fork', 'Lettuce, tomato, cucumber and onion', 'Cheese, bacon, fried egg and grilled patty', 'Salt shaker', 'Chili and tomato sauce'],
    age: '2 and up',
    safety: 'Use with an adult nearby.',
    photos: [
      pic('salad-open', 'Salad bowl with wooden lettuce, egg and tomato, and a salt shaker'),
      pic('salad-bowl', 'Wooden onion, lettuce and tomato in the bowl'),
      pic('salad-box', 'Front of the Salad Play Toy Set box'),
    ],
  },
  {
    id: 'jigsaw',
    name: 'Children’s Jigsaw Puzzle',
    price: 150,
    category: 'puzzles',
    blurb: 'Big pieces, bright pictures and a box with its own carrying rope.',
    includes: ['One puzzle in the design you choose', 'Carrying box'],
    age: '3 and up',
    safety: SMALL_PARTS,
    photos: [pic('jigsaw-pieces', 'Forest puzzle half finished on a table')],
    variantLabel: 'Design',
    variants: [
      { id: 'safari', name: 'Safari Animals', detail: '24 pieces', photo: pic('jigsaw-safari', 'Safari Animals box, 24 pieces') },
      { id: 'sea', name: 'Under the Sea', detail: '48 pieces', photo: pic('jigsaw-sea', 'Under the Sea box, 48 pieces') },
      { id: 'forest', name: 'Forest Adventure', detail: '60 pieces', photo: pic('jigsaw-forest', 'Forest Adventure box, 60 pieces') },
      { id: 'transport', name: 'Transportation', detail: '60 pieces', photo: pic('jigsaw-transport', 'Transportation box, 60 pieces') },
      { id: 'space', name: 'Outer Space', detail: '60 pieces', photo: pic('jigsaw-space', 'Outer Space box, 60 pieces') },
      { id: 'zootopia', name: 'Zootopia', detail: '60 pieces', photo: pic('jigsaw-zootopia', 'Zootopia box, 60 pieces') },
      { id: 'mermaid', name: 'Mermaid Kingdom', detail: '60 pieces', photo: pic('jigsaw-mermaid', 'Mermaid Kingdom box, 60 pieces') },
    ],
  },
  {
    id: 'block-challenge',
    name: 'Wooden Block Puzzle Challenge',
    price: 130,
    category: 'puzzles',
    blurb: 'Pick a card and fill its shape with blocks, leaving no gaps. Play alone or race someone.',
    includes: ['128 pieces', 'Challenge cards in several difficulty levels'],
    age: '3 and up',
    photos: [
      pic('challenge-open', 'Challenge cards and a bag of colorful wooden blocks'),
      pic('challenge-box', 'Front of the 128-piece block puzzle box'),
    ],
  },
  {
    id: 'tetris-board',
    name: 'Wooden Tetris Puzzle Board',
    price: 100,
    category: 'puzzles',
    blurb: 'Fit every block into the tray, or build a fish, a house or a robot. It comes in a clear gift bag with a birthday ribbon.',
    includes: ['Wooden tray', 'Colorful wooden blocks', 'Gift bag and ribbon'],
    age: '3 and up',
    safety: SMALL_PARTS,
    photos: [
      pic('tetris-front', 'Wooden Tetris board in its clear gift bag'),
      pic('tetris-shapes', 'Back of the pack with shapes to build'),
    ],
  },
  {
    id: 'markers',
    name: '60-Color Acrylic Markers',
    price: null,
    category: 'making',
    blurb: 'Sixty acrylic markers in a storage box with a lid.',
    includes: ['60 markers', 'Storage box'],
    photos: [pic('markers', 'Box of 60 acrylic markers'), pic('markers-box', 'Acrylic markers seen from the front')],
  },
  {
    id: 'building-blocks',
    name: 'DIY Building Blocks',
    price: null,
    category: 'making',
    blurb: 'Snap-together blocks with windows and roofs, for building little houses.',
    includes: ['80 or 160 pieces'],
    age: '3 and up',
    photos: [pic('blocks-160', 'Box of 160 building blocks'), pic('blocks-80', 'Box of 80 building blocks')],
  },
]

/** These two get a double-width tile in the full grid. */
export const wideTiles = new Set(['eight-in-one', 'jigsaw'])

export const findProduct = (id: string) => products.find((p) => p.id === id)
export const lowestPrice = Math.min(...products.flatMap((p) => (p.price === null ? [] : [p.price])))

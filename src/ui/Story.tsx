import { Pic } from './bits'

export function Story() {
  return (
    <section className="story">
      <Pic photo={{ src: 'group', alt: 'The first batch: puzzles, wooden toys, building blocks and markers laid out together' }} sizes="(min-width: 900px) 620px, 100vw" />
      <div>
        <h2>Pili means choose</h2>
        <p>We named the shop after the Filipino word because we pick each toy for the ways a child can play with it: building a little house, mixing a pretend salad, finding where a puzzle piece goes, spelling a first word.</p>
        <p>We’re a small online shop in Mandaue. Our first batch arrived in December 2026.</p>
      </div>
    </section>
  )
}

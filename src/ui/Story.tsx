import { Pic } from './bits'

export function Story() {
  return (
    <section className="story">
      <Pic photo={{ src: 'group', alt: 'The first batch: puzzles, wooden toys, building blocks and markers laid out together' }} sizes="(min-width: 900px) 620px, 100vw" />
      <div>
        <h2>Pili means choose</h2>
        <p>So that’s what we do. We pick toys kids can use in more than one way, like blocks that turn into little houses, or a salad they get to serve you.</p>
        <p>We’re a small online shop in Mandaue. Our first batch arrived in December 2026.</p>
      </div>
    </section>
  )
}

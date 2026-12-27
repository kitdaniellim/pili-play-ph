import { useEffect, useRef, useState } from 'react'
import shop from '../config/shop.json'
import { filters, openFilter } from '../lib/filter'
import { clock, shopNow } from '../lib/rules'
import { useSeen } from '../lib/seen'
import { Icon, type IconName } from './icons'

const contact: { icon: IconName; text: string; href?: string }[] = [
  { icon: 'pin', text: shop.address, href: shop.mapUrl },
  { icon: 'clock', text: `Pick up until ${clock(shop.pickupCutoffHour)}` },
  { icon: 'messenger', text: 'Messenger', href: shop.messengerUrl },
  { icon: 'phone', text: shop.phone, href: `tel:${shop.phone.replace(/\s/g, '')}` },
  { icon: 'mail', text: shop.email, href: `mailto:${shop.email}` },
]
const out = (href: string) => (href.startsWith('http') ? { href, target: '_blank', rel: 'noreferrer' } : { href })
const openRules = () => document.getElementById('delivery')?.setAttribute('open', '')

export function Footer() {
  return (
    <footer id="contact">
      <div className="footer-top">
        <div className="footer-brand">
          <a className="footer-logo" href="#/" aria-label="Pili Play PH, home" onClick={() => scrollTo({ top: 0 })}><img src={`./mark.svg`} alt="" width="52" height="52" loading="lazy" /><span className="wordmark" /></a>
          <p className="slogan">{shop.tagline}</p>
          <p className="follow">
            <a {...out(shop.facebookUrl)}><Icon name="facebook" />Facebook</a>
            <a {...out(shop.instagramUrl)}><Icon name="instagram" />Instagram</a>
          </p>
        </div>
        <nav aria-label="Toys">
          <h2>Toys</h2>
          <ul>{filters.map((f) => <li key={f.id}><a href="#shop" onClick={() => openFilter(f.id)}>{f.id === 'all' ? 'All toys' : f.name}</a></li>)}</ul>
        </nav>
        <nav aria-label="Help">
          <h2>Help</h2>
          <ul>
            <li><a href="#how-to-order">How to order</a></li>
            <li><a href="#delivery" onClick={openRules}>Delivery and returns</a></li>
          </ul>
        </nav>
        <div>
          <h2>Contact</h2>
          <address>
            <ul>{contact.map((c) => <li key={c.icon}>{c.href ? <a {...out(c.href)}><Icon name={c.icon} /><span>{c.text}</span></a> : <p><Icon name={c.icon} /><span>{c.text}</span></p>}</li>)}</ul>
          </address>
        </div>
      </div>
      <Copyright />
    </footer>
  )
}

const WORD = 'PILI'
/** The year on four letter cubes. They turn over to spell the shop's name. */
function Copyright() {
  // The page is built ahead of time, so it starts from the year the shop opened and catches up here.
  const [year, setYear] = useState(shop.since)
  useEffect(() => setYear(Math.max(shop.since, Number(shopNow().day.slice(0, 4)))), [])
  const line = useRef<HTMLParagraphElement>(null)
  const seen = useSeen(line, 1)
  return (
    <p className={`copyright ${seen ?? ''}`} ref={line}>
      <span className="sr">© {year} {shop.name}. All rights reserved.</span>
      <span aria-hidden="true">©</span>
      <span className="cubes" aria-hidden="true">
        {[...String(year)].map((n, i) => <span key={i} className="cube" style={{ '--i': i } as React.CSSProperties}><b>{n}</b><b>{WORD[i]}</b></span>)}
      </span>
      <span aria-hidden="true">{shop.name}. All rights reserved.</span>
    </p>
  )
}

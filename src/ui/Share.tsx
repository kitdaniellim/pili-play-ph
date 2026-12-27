import { useEffect, useState, type ReactNode } from 'react'
import shop from '../config/shop.json'
import type { Product } from '../lib/types'
import { Icon, type IconName } from './icons'

const enc = encodeURIComponent
/** Each toy has a small page of its own at this address, so the preview in a chat shows that toy. Built by scripts/prerender.mjs. */
export const shareUrl = (id: string) => `${import.meta.env.VITE_SITE_URL}toy/${id}/`
export const shareLinks = (url: string, text: string) => ({
  facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
  messenger: `fb-messenger://share/?link=${enc(url)}`,
  viber: `viber://forward?text=${enc(`${text} ${url}`)}`,
})

export function Share({ toy }: { toy: Product }) {
  const url = shareUrl(toy.id)
  const text = `${toy.name}, ${shop.name}`
  const to = shareLinks(url, text)
  const [says, setSays] = useState<ReactNode>(null)
  const [copied, setCopied] = useState(false)
  const phone = matchMedia('(hover: none) and (pointer: coarse)').matches

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => { setCopied(false); setSays(null) }, 2500)
    return () => clearTimeout(t)
  }, [copied])

  const copy = async (then: ReactNode) => {
    setCopied(false)
    try {
      await navigator.clipboard.writeText(url)
      setSays(then)
      return true
    } catch {
      // Some in-app browsers refuse to copy, so show the link itself.
      setSays(<>Copy this link: <span className="share-url">{url}</span></>)
      return false
    }
  }
  /** Messenger and Instagram can't be handed a link from a computer's browser. */
  const pasteIn = (name: string, href: string) => copy(<>Link copied. <a className="link" href={href} target="_blank" rel="noreferrer">Paste it in {name}</a></>)
  const instagram = async () => {
    if (!phone || !navigator.share) return pasteIn('Instagram', 'https://www.instagram.com/direct/inbox/')
    // The phone's own share menu is the only way in, and Instagram is in it.
    try { await navigator.share({ title: text, url }) } catch { /* closed the menu */ }
  }

  const round = (name: IconName, label: string, on: { href: string; onClick?: () => void } | { onClick: () => void }) =>
    'href' in on
      ? <a className={`share-button ${name}`} aria-label={label} {...on} {...(on.href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}><Icon name={name} /></a>
      : <button type="button" className={`share-button ${name}`} aria-label={label} {...on}><Icon name={name} /></button>

  return (
    <div className="share" role="group" aria-label="Share this toy">
      <p className="share-says" role="status">{says ?? 'Share'}</p>
      <div className="rounds">
        {round('facebook', 'Share on Facebook', { href: to.facebook })}
        {round('messenger', 'Send in Messenger', phone ? { href: to.messenger, onClick: () => void copy('Opening Messenger. The link is copied too.') } : { onClick: () => void pasteIn('Messenger', 'https://www.messenger.com/') })}
        {round('instagram', 'Share on Instagram', { onClick: () => void instagram() })}
        {round('viber', 'Send in Viber', { href: to.viber, onClick: () => void copy('Opening Viber. The link is copied too.') })}
        {round(copied ? 'tick' : 'link', 'Copy link', { onClick: () => void copy('Link copied').then(setCopied) })}
      </div>
    </div>
  )
}

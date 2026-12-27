import shop from '../config/shop.json'

export function Footer() {
  return (
    <footer id="contact">
      <p className="slogan">{shop.tagline}</p>
      <address>
        <p><a href={shop.messengerUrl} target="_blank" rel="noreferrer">Messenger</a><br /><a href={`tel:${shop.phone.replace(/\s/g, '')}`}>{shop.phone}</a><br /><a href={`mailto:${shop.email}`}>{shop.email}</a></p>
        <p><a href={shop.mapUrl} target="_blank" rel="noreferrer">{shop.address}</a></p>
        <p><a href={shop.facebookUrl} target="_blank" rel="noreferrer">Facebook</a><br /><a href={shop.instagramUrl} target="_blank" rel="noreferrer">Instagram</a></p>
      </address>
      <p className="note">Prototype site. Some prices and details are samples.</p>
    </footer>
  )
}

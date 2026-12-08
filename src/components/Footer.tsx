const columns = [
  { title: 'Shop', links: ['New in', 'Bags', 'Audio', 'Watches'] },
  { title: 'Help', links: ['Shipping', 'Returns', 'Order tracking', 'Contact'] },
  { title: 'Company', links: ['About', 'Careers', 'Journal'] },
]

export default function Footer({ simple = true }: { simple?: boolean }) {
  if (simple) {
    return (
      <footer className="site-footer site-footer--simple">
        <div className="container">
          <span className="logo">VANTA</span>
          <span className="site-footer__copy">© 2026 Vanta. All rights reserved.</span>
        </div>
      </footer>
    )
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="site-footer__top">
          <div>
            <span className="logo">VANTA</span>
            <p className="site-footer__tagline">Essentials in black, made to last.</p>
          </div>
          <div className="site-footer__cols">
            {columns.map((c) => (
              <div key={c.title}>
                <h4>{c.title}</h4>
                <ul>
                  {c.links.map((l) => (
                    <li key={l}>
                      <a href="#">{l}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p className="site-footer__bottom site-footer__copy">© 2026 Vanta. All rights reserved.</p>
      </div>
    </footer>
  )
}

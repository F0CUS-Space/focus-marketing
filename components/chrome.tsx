import Link from "next/link";
import { contact, services, starters } from "@/content/site";
import { visibleProjects } from "@/lib/projects";
import { Starters } from "./starters";

export function Header() {
  return (
    <header className="wrap header">
      <Link className="logo" href="/">
        <img src="/logo/focus-marketing-logo-white.svg" alt="Focus Marketing home" width={817} height={100} />
      </Link>
      <nav className="nav" aria-label="Main">
        {services.length > 0 && <Link href="/#services">Services</Link>}
        {visibleProjects.length > 0 && <Link href="/#work">Work</Link>}
        <Link href="/contact">Contact</Link>
      </nav>
    </header>
  );
}

/** Closing invitation and footer, one burgundy block. */
export function Footer({ invite = true }: { invite?: boolean }) {
  return (
    <footer className="footer on-brand">
      {invite && (
        <section className="wrap invite" aria-labelledby="invite-title">
          <h2 id="invite-title">Your turn.</h2>
          <div>
            <p className="invite-lead">Pick an opener and we&apos;ll put it in the form for you. You can change it before you send.</p>
            <Starters lines={starters} />
          </div>
        </section>
      )}
      <div className="wrap footer-row">
        <p>Focus Marketing Agency is part of the Focus Holdings group.</p>
        {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
      </div>
      <div className="wrap">
        <img className="footer-logo" src="/logo/focus-marketing-logo-white.svg" alt="Focus Marketing" width={817} height={100} />
        <p className="credit">Café drawing based on a design by <a href="https://www.freepik.com" rel="noopener">pch.vector / Freepik</a></p>
      </div>
    </footer>
  );
}

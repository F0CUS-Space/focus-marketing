import Link from "next/link";
import { Footer, Header } from "@/components/chrome";

export default function NotFound() {
  return (
    <div className="on-brand contact-page">
      <Header />
      <main id="main" className="case-hero case-hero-clear">
        <div className="wrap case-head">
          <h1>This page doesn&apos;t exist.</h1>
          <div className="case-intro">
            <p className="summary">The link may be old or mistyped.</p>
            <Link className="button button-white" href="/">Go to the homepage</Link>
          </div>
        </div>
      </main>
      <Footer invite={false} />
    </div>
  );
}

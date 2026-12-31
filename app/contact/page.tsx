import type { Metadata } from "next";
import { Footer, Header } from "@/components/chrome";
import { EnquiryForm } from "@/components/enquiry-form";
import { contact } from "@/content/site";
import { share } from "@/lib/share";

export const metadata: Metadata = share({
  title: "Contact",
  description: "Tell us about your business and what you need. A few sentences is plenty.",
  image: "contact",
  alt: "Go on, tell us. A chat asking what's going on at your place.",
});

export default function Contact() {
  const hasDetails = contact.email || contact.phone || contact.address;
  return (
    <div className="on-brand contact-page">
      <Header />
      <main id="main" className="wrap contact">
        <div>
          <h1>Go on, tell&nbsp;us.</h1>
          <p className="contact-intro">Tell us about your business and what you need. A few sentences is plenty.</p>
          {hasDetails && (
            <address className="contact-details" style={{ fontStyle: "normal" }}>
              {contact.email && <div><a href={`mailto:${contact.email}`}>{contact.email}</a></div>}
              {contact.phone && <div><a href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}>{contact.phone}</a></div>}
              {contact.address && <div>{contact.address}</div>}
            </address>
          )}
        </div>
        <EnquiryForm />
      </main>
      <Footer invite={false} />
    </div>
  );
}

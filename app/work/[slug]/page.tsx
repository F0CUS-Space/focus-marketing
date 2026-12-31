import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Header } from "@/components/chrome";
import type { Feature } from "@/content/site";
import { visibleProjects } from "@/lib/projects";
import { share } from "@/lib/share";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => visibleProjects.map(({ slug }) => ({ slug }));

const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return visibleProjects.find((p) => p.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await find(params);
  return p ? share({ title: p.name, description: p.summary, image: p.slug, alt: `${p.name}, ${p.city}, with its website on a laptop` }) : {};
}

/** A heading that stays put while one side's pages scroll past it. */
function Side({ title, text, features, more, dark = false }: { title: string; text: string; features: Feature[]; more?: { title: string; text: string }[]; dark?: boolean }) {
  return (
    <section className={dark ? "section side side-dark on-brand" : "section side"}>
      <div className="wrap side-grid">
        <div className="side-head">
          <h2 className="big">{title}</h2>
          <p>{text}</p>
        </div>
        <div className="features">
          {features.map((f) => (
            <article key={f.title}>
              <div className="scene">
                <Image src={f.image} alt={f.alt} width={1600} height={1000} sizes="(min-width: 60rem) 60vw, 100vw" />
              </div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </article>
          ))}
        </div>
      </div>
      {more && (
        <div className="wrap more">
          <h3>And the rest of the job</h3>
          <dl>
            {more.map((m) => (
              <div key={m.title}>
                <dt>{m.title}</dt>
                <dd>{m.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  );
}

export default async function CaseStudy({ params }: Props) {
  const p = await find(params);
  if (!p) notFound();
  const next = visibleProjects[(visibleProjects.indexOf(p) + 1) % visibleProjects.length];
  return (
    <>
      <main id="main">
        <div className="case-hero on-brand">
          <Header />
          <div className="wrap case-head">
            <h1>{p.name}</h1>
            <div className="case-intro">
              <p className="summary">{p.summary}</p>
              <p className="city">{p.city}</p>
              <a className="button button-white" href={p.url} target="_blank" rel="noopener">Visit the website</a>
            </div>
          </div>
        </div>
        <Side title="What guests do" text="What people come to the site for, and the page that takes care of it." features={p.guests} />
        <Side dark title="What staff do" text="Reservations and tickets first. Then everything else it takes to run the place, in one system." features={p.team} more={p.admin} />
        <section className="section wrap night">
          <h2 className="big">One booking, start to&nbsp;finish</h2>
          <ol>
            {p.night.map((n) => (
              <li key={n.title}>
                <h3>{n.title}</h3>
                <p>{n.text}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="section-tint pocket">
          <div className="wrap">
            <h2 className="big">In your pocket</h2>
          </div>
          <div className="phones" tabIndex={0} role="group" aria-label={`${p.name} on a phone`}>
            {p.phones.map((x) => (
              <Image className="phone" key={x.src} src={x.src} alt={x.alt} width={720} height={1180} sizes="(min-width: 60rem) 24vw, 68vw" />
            ))}
          </div>
        </section>
        <section className="section">
          <div className="wrap case-lists">
            <div>
              <h2>On the website</h2>
              <ul>{p.website.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
            {p.results.length > 0 && (
              <div>
                <h2>Results</h2>
                <ul>{p.results.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            )}
          </div>
        </section>
        {p.photos.length > 0 && (
          <div className="wrap shots">
            {p.photos.map((x) => (
              <Image key={x.src} src={x.src} alt={x.alt} width={x.width * 400} height={x.height * 400} style={{ flex: x.width / x.height }} sizes="(min-width: 48rem) 50vw, 100vw" />
            ))}
          </div>
        )}
        {next.slug !== p.slug && (
          <Link className="next-project" href={`/work/${next.slug}`}>
            <span className="wrap">
              <span>Next project</span>
              <strong>{next.name}</strong>
            </span>
          </Link>
        )}
      </main>
      <Footer />
    </>
  );
}

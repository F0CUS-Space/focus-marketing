import Image from "next/image";
import { Footer, Header } from "@/components/chrome";
import { AskBar } from "@/components/ask-bar";
import { FillUp } from "@/components/fill-up";
import { ProjectStory } from "@/components/project-story";
import { ServiceChat } from "@/components/service-chat";
import { clients, quotes, services, team } from "@/content/site";
import { visibleProjects } from "@/lib/projects";

export default function Home() {
  return (
    <>
      <main id="main">
        <div className="hero on-brand">
          <Header />
          <div className="hero-body">
            <h1>Where are we going tonight?</h1>
            <div className="hero-foot">
              <p className="hero-intro">
                Focus Marketing makes your place the answer. We do the name, the website, the events, the posts and the photos.
              </p>
              <AskBar id="ask" label="Tell us about your place" placeholder="We open in spring…" button="Say it" />
            </div>
          </div>
        </div>

        <FillUp />

        {services.length > 0 && (
          <section className="section section-tint" id="services" aria-labelledby="services-title">
            <div className="wrap">
              <ServiceChat
                topics={services}
                closing="So, what's going on at your place?"
                head={<h2 className="big" id="services-title">You say, we do</h2>}
                foot={
                  <div className="chat-bar">
                    <AskBar id="chat-ask" label="Your message" placeholder="Well, it started when…" button="Send" />
                  </div>
                }
              />
            </div>
          </section>
        )}

        {visibleProjects.length > 0 && (
          <section className="work" id="work" aria-labelledby="work-title">
            <h2 className="wrap" id="work-title">Work</h2>
            {visibleProjects.map((p) => <ProjectStory key={p.slug} project={p} />)}
          </section>
        )}

        {quotes.length > 0 && (
          <section className="section" aria-label="What clients say">
            <div className="wrap quotes">
              {quotes.map((q) => (
                <figure key={q.text}>
                  <blockquote>{q.text}</blockquote>
                  <figcaption>{q.name}, {q.company}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {clients.length > 0 && (
          <section className="section" aria-labelledby="clients-title">
            <div className="wrap">
              <h2 className="big" id="clients-title">Clients</h2>
              <ul className="clients">{clients.map((c) => <li key={c}>{c}</li>)}</ul>
            </div>
          </section>
        )}

        {team.length > 0 && (
          <section className="section" aria-labelledby="team-title">
            <div className="wrap">
              <h2 className="big" id="team-title">Who you&apos;ll talk to</h2>
              <ul className="team">
                {team.map((t) => (
                  <li key={t.name}>
                    <Image src={t.photo} alt="" width={600} height={600} sizes="(min-width: 48rem) 25vw, 50vw" />
                    <h3>{t.name}</h3>
                    <p>{t.role}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}

import Image from "next/image";
import { cacheLife } from "next/cache";
import { ContactForm } from "@/components/ContactForm";
import { NavScroll } from "@/components/NavScroll";
import { RevealObserver } from "@/components/Reveal";
import { Spotlight } from "@/components/Spotlight";
import { StructuredData } from "@/components/StructuredData";
import { TiltCard } from "@/components/TiltCard";
import { WindLines } from "@/components/WindLines";
import { Wordmark } from "@/components/Wordmark";
import { projects } from "@/lib/projects";

const capabilities = [
  "Web apps",
  "iOS apps",
  "SaaS products",
  "AI features",
  "Real-time data",
  "Product strategy",
  "Design systems",
  "React & Next.js",
];

const timeline = [
  {
    year: "2016",
    title: "Founded as a boutique agency",
    body: "Marketing and website development for a handful of clients, under the banner “We're here to help you thrive.”",
  },
  {
    year: "2017",
    title: "Became a passion-project studio",
    body: "Leeward shifted into a place to build what I enjoy, alongside a very select group of clients.",
  },
  {
    year: "Today",
    title: "Products at the speed of AI",
    body: "Web apps, iOS apps and SaaS products, shipped faster with modern AI-assisted development.",
  },
];

export default function Home() {
  return (
    <>
      <StructuredData />
      <RevealObserver />
      <NavScroll />
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="nav">
        <div className="nav__inner container">
        <a href="#top" className="nav__brand" aria-label="Leeward Interactive, back to top">
          <Wordmark className="nav__logo" />
          <span className="tm" aria-hidden>
            ™
          </span>
        </a>
        <nav aria-label="Primary">
          <ul className="nav__links">
            <li>
              <a href="#work">Work</a>
            </li>
            <li>
              <a href="#about">About</a>
            </li>
            <li>
              <a href="#contact" className="nav__cta">
                Get in touch
              </a>
            </li>
          </ul>
        </nav>
        </div>
      </header>

      <main id="main">
        {/* HERO */}
        <section className="hero" id="top">
          <div className="hero__bg" aria-hidden>
            <div className="blob blob--a" />
            <div className="blob blob--b" />
            <div className="blob blob--c" />
            <WindLines />
          </div>
          <Spotlight />
          <div className="hero__inner container">
            <h1 className="hero__title">
              <span className="line">
                <span>We make products</span>
              </span>
              <span className="line">
                <span>and software that</span>
              </span>
              <span className="line">
                <span>
                  help you <em className="shine">thrive.</em>
                </span>
              </span>
            </h1>
            <p className="hero__sub">
              Product and software development at the speed of AI. A small, independent studio building web apps,
              iOS apps and SaaS products, plus the occasional passion project.
            </p>
            <div className="hero__ctas">
              <a href="#work" className="btn btn--primary">
                See the work <span className="btn__arrow" aria-hidden>↓</span>
              </a>
              <a href="#contact" className="btn btn--ghost">
                Start a conversation
              </a>
            </div>
          </div>
        </section>

        {/* MARQUEE */}
        <div className="marquee" aria-label="What we build">
          <div className="marquee__track">
            {[0, 1].map((dup) => (
              <ul key={dup} aria-hidden={dup === 1 || undefined}>
                {capabilities.map((c) => (
                  <li key={c}>
                    {c}
                    <span className="marquee__dot" aria-hidden>
                      ✦
                    </span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>

        {/* WORK */}
        <section className="section work" id="work">
          <div className="container">
            <div className="section__head" data-reveal>
              <p className="eyebrow">Selected work</p>
              <h2 className="section__title">
                Things we&apos;ve built <span className="muted">for clients and for fun.</span>
              </h2>
            </div>

            <ol className="projects">
              {projects.map((p, i) => (
                <li key={p.name} className="project" style={{ "--accent": p.accent } as React.CSSProperties}>
                  <div className="project__media" data-reveal>
                    <TiltCard>
                      <div className="browser">
                        <div className="browser__bar" aria-hidden>
                          <span />
                          <span />
                          <span />
                          <div className="browser__url">{new URL(p.links[0].href).host.replace(/^www\./, "")}</div>
                        </div>
                        <Image
                          src={p.image}
                          alt={`Screenshot of the ${p.name} website`}
                          width={1374}
                          height={860}
                          sizes="(max-width: 900px) 100vw, 640px"
                          className="browser__img"
                        />
                        <div className="browser__glare" aria-hidden />
                      </div>
                    </TiltCard>
                  </div>
                  <div className="project__body" data-reveal>
                    <div className="project__meta">
                      <span className="project__num">{String(i + 1).padStart(2, "0")}</span>
                      <span className={`chip ${p.kind === "Client" ? "chip--client" : ""}`}>{p.kind} project</span>
                    </div>
                    <h3 className="project__name">{p.name}</h3>
                    <p className="project__summary">{p.summary}</p>
                    <ul className="tags" aria-label="Highlights">
                      {p.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <ul className="project__links">
                      {p.links.map((l) => (
                        <li key={l.href}>
                          <a href={l.href} target="_blank" rel="noopener noreferrer" className="link-arrow">
                            {l.label}
                            <span aria-hidden>↗</span>
                            <span className="sr-only"> (opens in a new tab)</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ABOUT */}
        <section className="section about" id="about">
          <div className="container about__grid">
            <div data-reveal>
              <p className="eyebrow">About</p>
              <h2 className="section__title">
                A passion-project studio, <span className="muted">on purpose.</span>
              </h2>
              <p className="lead">
                Leeward Interactive started in 2016 as a boutique digital agency. These days it&apos;s something
                smaller and more personal: a place to build products I care about and to partner with a very select
                group of clients.
              </p>
            </div>
            <ol className="timeline" data-reveal>
              {timeline.map((t) => (
                <li key={t.year}>
                  <span className="timeline__year">{t.year}</span>
                  <div>
                    <h3>{t.title}</h3>
                    <p>{t.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* CONTACT */}
        <section className="section contact" id="contact">
          <div className="contact__glow" aria-hidden />
          <div className="container contact__grid">
            <div data-reveal>
              <p className="eyebrow">Contact</p>
              <h2 className="section__title contact__title">
                Have an idea? <span className="shine">Let&apos;s build it.</span>
              </h2>
              <p className="lead">
                Tell me a bit about what you have in mind. Projects happen in my spare time, so I&apos;m selective and
                timelines are flexible, but I read every message.
              </p>
            </div>
            <div className="card" data-reveal>
              <ContactForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <span className="footer__brand">
            <Wordmark className="footer__logo" />
            <span className="tm" aria-hidden>
              ™
            </span>
          </span>
          <div className="footer__legal">
            <p>
              © <CopyrightYear /> IMN Services, LLC, d/b/a Leeward Interactive
            </p>
            <p>
              Leeward Interactive™ is a trademark of{" "}
              <a href="https://iannerney.com" target="_blank" rel="noopener">
                Ian Nerney
              </a>
              .
            </p>
          </div>
          <a href="#top" className="footer__top">
            Back to top ↑
          </a>
        </div>
      </footer>
    </>
  );
}

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

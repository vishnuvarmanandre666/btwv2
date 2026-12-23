/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { Opening } from "@/components/Opening";
import { Socials } from "@/components/Socials";
import { Stage } from "@/components/Stage";
import { Words } from "@/components/Words";
import { jsonLd, organization, organizationId, servicePages } from "@/lib/seo";
import { services } from "@/lib/services";
import { nav, site } from "@/lib/site";
import { messages, whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const structuredData = jsonLd([
  organization,
  { "@type": "WebSite", url: site.url, name: site.name, publisher: { "@id": organizationId } },
  ...servicePages.map((s) => ({ "@type": "Service", name: s.title, url: `${site.url}${s.path}`, provider: { "@id": organizationId } })),
]);

const why = [
  ["Innovation First", "We question the obvious answer and look for the better one, then test it with a prototype before you commit."],
  ["Technology Driven", "Modern, maintainable foundations chosen for your needs, not for fashion."],
  ["Strategy Meets Creativity", "Every visual and interaction has a job to do for your goals."],
  ["Built Around Your Business", "Your customers, team and processes shape the solution. No forcing you into a template."],
];

const steps = [
  ["Discover", "Understand the business, goals and challenges."],
  ["Strategise", "Develop the right digital strategy and solution."],
  ["Create", "Design, develop and implement."],
  ["Launch & Grow", "Launch, optimise and continuously improve."],
];

function Chat({ message = messages.general, className = "btn", children }: { message?: string; className?: string; children: React.ReactNode }) {
  return (
    <a href={whatsappUrl(message)} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <span aria-hidden="true">↗</span>
    </a>
  );
}

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredData }} />
      <Stage />
      <div aria-hidden="true" className="vignette" />
      <div aria-hidden="true" className="grain" />

      <header className="site-header fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-black/90 to-transparent">
        <div className="shell flex h-24 items-center justify-between">
          <a href="#home" aria-label="BeyondTheWeb home">
            <img src="/logo.png" alt="BeyondTheWeb" width={915} height={808} className="h-14 w-auto" />
          </a>
          <nav aria-label="Primary" className="hidden md:block">
            <ul className="hud flex gap-10">
              {nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="py-2 transition-colors hover:text-white">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <Chat className="btn btn-sm">Let&apos;s talk</Chat>
        </div>
      </header>

      <main>
        <Opening />

        <section id="home" data-shape="0" className="relative flex min-h-svh flex-col justify-end pb-10">
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-[1] h-1/4 bg-gradient-to-t from-black via-black/70 to-transparent" />
          {/* Phones stack under the head; wide screens frame it on both sides. */}
          <div className="shell flex flex-col items-center text-center lg:grid lg:min-h-[calc(100svh-9rem)] lg:grid-cols-[1fr_1fr] lg:grid-rows-[1fr_auto] lg:gap-x-[30vw] lg:text-left">
            <h1 className="max-lg:sr-only lg:contents">
              <span className="display block text-[clamp(2.6rem,11vw,4rem)] lg:self-center lg:text-[6.2vw] 2xl:text-[5.6rem]">
                <span className="hud wipe mb-5 hidden lg:block">{site.positioning}</span>
                <Words text="We" /> <br className="max-lg:hidden" />
                <Words text="build" from={1} />
              </span>
              <span className="display block text-[clamp(2.6rem,11vw,4rem)] lg:self-center lg:justify-self-end lg:text-right lg:text-[6.2vw] 2xl:text-[5.6rem]">
                <Words text="what's" from={2} /> <br className="max-lg:hidden" />
                <Words text="next." from={3} />
              </span>
            </h1>
            <p className="wipe max-lg:hidden mt-5 max-w-md text-sm leading-relaxed text-mist lg:mt-0 lg:self-end">
              We turn ambitious ideas into powerful digital experiences. From websites and applications to AI-powered
              automation and intelligent business solutions, we help businesses move beyond the ordinary.
            </p>
            <div className="wipe mt-6 flex flex-wrap justify-center gap-3 lg:mt-0 lg:flex-col lg:items-end lg:self-end lg:justify-self-end">
              <Chat>Let&apos;s build something</Chat>
              <a href="#services" className="btn btn-ghost">
                Explore services
              </a>
            </div>
          </div>
        </section>

        <section id="about" data-shape="1" data-dim="0.35" className="flex min-h-[80svh] items-center py-16 text-center">
          <div className="shell reveal">
            <p className="hud wipe">Who we are</p>
            <h2 className="display mx-auto mt-6 max-w-6xl text-[clamp(2.4rem,7vw,6.5rem)]">
              <Words text="Your business deserves" /> <Words text="more than ordinary." from={3} />
            </h2>
            <p className="wipe mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-mist sm:text-xl">
              We combine creativity, technology and strategic thinking to build digital solutions that help businesses grow,
              connect and lead.
            </p>
          </div>
        </section>

        <div id="services">
          <div className="sr-only">
            <h2>Seven ways we take you further.</h2>
          </div>
          {services.map((s, i) => {
            const flip = i % 2 === 1;
            return (
              <section
                key={s.id}
                id={`service-${s.id}`}
                data-shape={i + 2}
                data-x={flip ? 0.23 : -0.23}
                aria-labelledby={`title-${s.id}`}
                className="service flex min-h-svh items-center py-10 max-md:items-end"
              >
                <div className={`shell flex ${flip ? "justify-start" : "justify-end"}`}>
                  <article className="reveal floating w-full md:max-w-[46%] lg:max-w-[34rem]">
                    <p className="fl hud flex justify-between gap-4" style={{ "--i": 0, "--depth": "30px" } as React.CSSProperties}>
                      <span>{s.kicker}</span>
                      <span className="shrink-0">{s.number} / 07</span>
                    </p>
                    <h3 id={`title-${s.id}`} className="fl display mt-5 text-[clamp(2rem,4vw,3.5rem)]" style={{ "--i": 1, "--depth": "60px" } as React.CSSProperties}>
                      <Words text={s.title} />
                    </h3>
                    <p className="fl mt-5 leading-relaxed text-mist" style={{ "--i": 3, "--depth": "100px" } as React.CSSProperties}>{s.description}</p>
                    <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${s.title} capabilities`}>
                      {s.capabilities.map((c, n) => (
                        <li key={c} className="fl border border-white/20 px-3 py-1.5 text-xs" style={{ "--i": 4 + n * 0.6, "--depth": `${130 + n * 12}px` } as React.CSSProperties}>
                          {c}
                        </li>
                      ))}
                    </ul>
                    <details className="fl group mt-6 border-t border-white/10 pt-4" style={{ "--i": 7, "--depth": "200px" } as React.CSSProperties}>
                      <summary className="hud cursor-pointer list-none py-1 hover:text-white">
                        <span className="group-open:hidden">+ Learn more</span>
                        <span className="hidden group-open:inline">− Show less</span>
                      </summary>
                      <p className="mt-3 leading-relaxed text-mist">{s.detail}</p>
                      <Link href={servicePages[i].path} className="hud mt-3 inline-block underline underline-offset-4 hover:text-white">
                        More about {s.short}
                      </Link>
                    </details>
                    <div className="fl mt-6" style={{ "--i": 8, "--depth": "230px" } as React.CSSProperties}>
                      <Chat message={s.message} className="btn btn-ghost">
                        {s.cta}
                      </Chat>
                    </div>
                  </article>
                </div>
              </section>
            );
          })}
        </div>

        <section data-shape="9" data-dim="0.35" className="py-16 lg:py-20">
          <div className="shell">
            <div className="reveal">
              <p className="hud wipe">Why BeyondTheWeb?</p>
              <h2 className="display mt-6 max-w-5xl text-[clamp(2.4rem,6.5vw,6rem)]">
                <Words text="We don't just build." /> <Words text="We create impact." from={4} />
              </h2>
              <p className="wipe mt-6 text-xl text-mist">Every project is shaped by design, code and strategy, side by side.</p>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {why.map(([title, text], i) => (
                <article key={title} className="reveal panel">
                  <p className="hud">0{i + 1}</p>
                  <h3 className="display mt-5 text-3xl">
                    <Words text={title} />
                  </h3>
                  <p className="wipe mt-3 max-w-md text-mist">{text}</p>
                </article>
              ))}
            </div>

            <div className="reveal mt-20">
              <p className="hud wipe">Our process</p>
              <h2 className="display mt-6 text-[clamp(2.4rem,6.5vw,6rem)]">
                <Words text="From idea to reality." />
              </h2>
            </div>
            <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(([title, text], i) => (
                <li key={title} className="reveal border-t border-white/25 pt-6" style={{ transitionDelay: `${i * 0.12}s` }}>
                  <span aria-hidden="true" className="display block text-7xl">
                    0{i + 1}
                  </span>
                  <h3 className="display mt-6 text-2xl">
                    <Words text={title} />
                  </h3>
                  <p className="wipe mt-3 text-mist">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="contact" data-shape="10" className="flex min-h-svh flex-col items-center justify-end pb-6 pt-24 text-center">
          <div className="shell reveal">
            <p className="hud wipe">Start a conversation</p>
            <h2 className="display mx-auto mt-3 max-w-4xl text-[clamp(2rem,4.4vw,3.8rem)]">
              <Words text="Your next big idea starts here." />
            </h2>
            <p className="wipe mx-auto mt-3 max-w-xl text-sm text-mist sm:text-base">
              Have an idea? Need a digital transformation? Let&apos;s turn your vision into something extraordinary.
            </p>
            <div className="mt-5">
              <Chat message={messages.contact}>Let&apos;s talk on WhatsApp</Chat>
            </div>
            <Socials className="mt-5 justify-center" />
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-black py-10">
        <div className="shell flex flex-col justify-between gap-8 md:flex-row">
          <div>
            <img src="/logo.png" alt="" width={915} height={808} className="h-24 w-auto" />
            <p className="mt-5 text-mist">&ldquo;{site.tagline}&rdquo;</p>
            <Socials className="mt-6" />
          </div>
          <ul className="grid grid-cols-2 content-start gap-x-12 gap-y-2 text-sm text-mist">
            {servicePages.map((s) => (
              <li key={s.id}>
                <Link href={s.path} className="hover:text-white">
                  {s.short}
                </Link>
              </li>
            ))}
            <li>
              <a href={site.url} className="hover:text-white">
                {site.domain}
              </a>
            </li>
          </ul>
        </div>
        <p className="shell mt-8 text-xs text-mist">© 2026 BeyondTheWeb. All Rights Reserved.</p>
      </footer>
    </>
  );
}

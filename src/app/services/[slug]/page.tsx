/* eslint-disable @next/next/no-img-element */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Socials } from "@/components/Socials";
import { jsonLd, ogImage, organization, organizationId, servicePages } from "@/lib/seo";
import { site } from "@/lib/site";
import { whatsappUrl } from "@/lib/whatsapp";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return servicePages.map(({ slug }) => ({ slug }));
}

async function find(params: Props["params"]) {
  const { slug } = await params;
  return servicePages.find((s) => s.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const service = await find(params);
  const title = `${service.title} | ${site.name}`;
  return {
    title: { absolute: title },
    description: service.description,
    alternates: { canonical: service.path },
    openGraph: { type: "website", url: service.path, siteName: site.name, locale: "en_IN", title, description: service.description, images: [ogImage] },
    twitter: { card: "summary_large_image", title, description: service.description, images: [ogImage.url] },
  };
}

export default async function ServicePage({ params }: Props) {
  const service = await find(params);
  const url = `${site.url}${service.path}`;

  const data = jsonLd([
    organization,
    { "@type": "Service", "@id": `${url}#service`, name: service.title, serviceType: service.title, description: service.description, url, provider: { "@id": organizationId } },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: site.url },
        { "@type": "ListItem", position: 2, name: service.title, item: url },
      ],
    },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: data }} />
      <header className="shell flex h-24 items-center justify-between">
        <Link href="/" aria-label={`${site.name} home`}>
          <img src="/logo.png" alt={site.name} width={915} height={808} className="h-14 w-auto" />
        </Link>
        <a href={whatsappUrl(service.message)} target="_blank" rel="noopener noreferrer" className="btn btn-sm">
          Let&apos;s talk
        </a>
      </header>

      <main className="shell max-w-4xl py-12">
        <nav aria-label="Breadcrumb" className="hud">
          <Link href="/" className="hover:text-white">
            Home
          </Link>{" "}
          / {service.short}
        </nav>
        <h1 className="display mt-6 text-[clamp(2.25rem,6vw,4.5rem)]">{service.title}</h1>
        <p className="mt-6 text-xl leading-relaxed text-mist">{service.description}</p>

        <h2 className="display mt-12 text-2xl">What we build</h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {service.capabilities.map((c) => (
            <li key={c} className="border border-white/20 px-4 py-3">
              {c}
            </li>
          ))}
        </ul>

        <h2 className="display mt-12 text-2xl">How we work</h2>
        <p className="mt-4 leading-relaxed text-mist">{service.detail}</p>

        <a href={whatsappUrl(service.message)} target="_blank" rel="noopener noreferrer" className="btn mt-8">
          {service.cta} <span aria-hidden="true">↗</span>
        </a>

        <h2 className="display mt-16 text-2xl">Other services</h2>
        <ul className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-mist">
          {servicePages
            .filter((s) => s.id !== service.id)
            .map((s) => (
              <li key={s.id}>
                <Link href={s.path} className="hover:text-white">
                  {s.title}
                </Link>
              </li>
            ))}
        </ul>
      </main>

      <footer className="border-t border-white/10 py-10">
        <div className="shell flex flex-col gap-6">
          <Socials />
          <p className="text-xs text-mist">© 2026 {site.name}. All Rights Reserved.</p>
        </div>
      </footer>
    </>
  );
}

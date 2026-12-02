import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import GuideGallery from "@/components/GuideGallery";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import ThanksCopy from "@/components/ThanksCopy";
import { withCounts } from "@/components/withCounts";
import { hasLocale, localePath } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

// Where both forms land after a successful send. Vercel Web Analytics counts each visit to
// /thankyou as a conversion, since the free plan has no custom events.
export async function generateMetadata({ params }: PageProps<"/[lang]/thankyou">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = (await getDictionary(lang)).thanks;
  return { title: t.metaTitle, robots: { index: false, follow: true } };
}

export default async function ThanksPage({ params }: PageProps<"/[lang]/thankyou">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const dict = await getDictionary(lang);
  const t = dict.thanks;

  return (
    <>
      <SiteHeader reviewHref={localePath(lang, "/#review")} />

      <main id="main" className="flex-1 overflow-x-clip">
        <section className="mx-auto max-w-3xl px-4 pt-36 text-center sm:px-6 md:pt-44">
          <ThanksCopy review={t.review} talk={t.talk} />
          <Link
            href={localePath(lang, "/")}
            className="rise mt-9 inline-block font-display font-semibold text-graphite underline decoration-sand decoration-2 underline-offset-8 transition-colors hover:decoration-royal"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            {t.back}
          </Link>
        </section>

        <GuideGallery heading={withCounts(t.guidesHeading)} intro={t.guidesIntro} />
      </main>

      <SiteFooter lang={lang} path="/thankyou" t={dict.footer} />
    </>
  );
}

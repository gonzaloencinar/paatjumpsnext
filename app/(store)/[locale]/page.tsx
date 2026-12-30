import { Carousel } from "components/carousel";
import Footer from "components/layout/footer";
import { Hero } from "components/layout/hero";
import { Authority } from "components/product/authority";
import { isLocale } from "lib/i18n/config";
import { getDictionary } from "lib/i18n/dictionaries";
import { homePath, languageAlternates } from "lib/i18n/routes";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await props.params;
  if (!isLocale(locale)) return notFound();
  const t = getDictionary(locale);

  return {
    // La home es la página con más autoridad: keyword primero + marca. El
    // template `%s | SITE_NAME` del layout no aplica aquí (page y layout
    // comparten segmento), así que el title se compone completo.
    title: `${t.home.metaTitle} | ${process.env.SITE_NAME ?? "Paat Jumps"}`,
    description: t.home.metaDescription,
    alternates: {
      canonical: homePath(locale),
      languages: languageAlternates(homePath),
    },
    openGraph: {
      type: "website",
    },
  };
}

export default async function HomePage(props: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  // Junk one-segment URLs (e.g. /favicon.ico with no file) land here with an
  // invalid "locale" — 404 them instead of serving the home page.
  if (!isLocale(locale)) return notFound();

  return (
    <>
      <Hero locale={locale} />
      <div className="mx-auto max-w-(--breakpoint-2xl) px-1.5 md:px-2.5 lg:px-6">
        <Authority locale={locale} stats={false} />
      </div>
      <Carousel locale={locale} />
      <Footer locale={locale} />
    </>
  );
}

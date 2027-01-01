import type { Metadata } from "next";

import Footer from "components/layout/footer";
import Prose from "components/prose";
import { isLocale } from "lib/i18n/config";
import { privacyTitle } from "lib/i18n/privacy-policy";
import { languageAlternates, privacyPath } from "lib/i18n/routes";
import { getPrivacyPolicy } from "lib/shopify";
import { notFound } from "next/navigation";

// Política de privacidad: /politica-de-privacidad, /en/privacy-policy…
// El texto (con su fecha) se edita en Shopify → Configuración → Políticas.

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await props.params;
  if (!isLocale(locale)) return notFound();
  return {
    title: privacyTitle[locale],
    alternates: {
      canonical: privacyPath(locale),
      languages: languageAlternates(privacyPath),
    },
  };
}

export default async function PrivacyPage(props: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  if (!isLocale(locale)) return notFound();
  const html = await getPrivacyPolicy(locale);
  if (!html) return notFound();

  return (
    <>
      <div className="mx-6 max-w-2xl pt-32 pb-20 sm:mx-auto md:pt-40">
        <h1 className="mb-6 text-4xl leading-none font-semibold tracking-[-0.045em] text-balance md:text-5xl">
          {privacyTitle[locale]}
        </h1>
        <Prose
          className="break-words prose-h2:text-2xl prose-h3:text-xl"
          html={html}
        />
      </div>
      <Footer locale={locale} />
    </>
  );
}

import type { Metadata } from "next";

import Footer from "components/layout/footer";
import Prose from "components/prose";
import { isLocale, localeTag } from "lib/i18n/config";
import { getDictionary } from "lib/i18n/dictionaries";
import {
  RETURNS_EMAIL,
  RETURNS_UPDATED_AT,
  returnsPolicy,
} from "lib/i18n/returns-policy";
import { languageAlternates, returnsPath } from "lib/i18n/routes";
import { notFound } from "next/navigation";

// Política de devoluciones: /politica-de-devoluciones, /en/returns-policy…
// (slugs en lib/i18n/routes.ts, textos en lib/i18n/returns-policy.ts).

export async function generateMetadata(props: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await props.params;
  if (!isLocale(locale)) return notFound();
  const { title, description } = returnsPolicy[locale];
  return {
    title,
    description,
    alternates: {
      canonical: returnsPath(locale),
      languages: languageAlternates(returnsPath),
    },
  };
}

export default async function ReturnsPage(props: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  if (!isLocale(locale)) return notFound();
  const policy = returnsPolicy[locale];
  const html = policy.sections
    .map(
      ({ title, body }) =>
        `<h2>${title}</h2>${body.map((p) => `<p>${p}</p>`).join("")}`,
    )
    .join("")
    .replaceAll(
      RETURNS_EMAIL,
      `<a href="mailto:${RETURNS_EMAIL}">${RETURNS_EMAIL}</a>`,
    );
  const updatedAt = new Intl.DateTimeFormat(localeTag(locale), {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(RETURNS_UPDATED_AT));

  return (
    <>
      <div className="mx-6 max-w-2xl pt-32 pb-20 sm:mx-auto md:pt-40">
        <h1 className="mb-6 text-4xl leading-none font-semibold tracking-[-0.045em] text-balance md:text-5xl">
          {policy.title}
        </h1>
        <p className="text-lg">{policy.intro}</p>
        <Prose className="mb-10" html={html} />
        <p className="text-sm">
          {`${getDictionary(locale).page.lastUpdatedPrefix} ${updatedAt.replace(/\.$/, "")}.`}
        </p>
      </div>
      <Footer locale={locale} />
    </>
  );
}

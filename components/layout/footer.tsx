import Link from "next/link";

import FooterMenu from "components/layout/footer-menu";
import LogoIcon from "components/icons/brand-logo";
import { defaultLocale, localeHref, type Locale } from "lib/i18n/config";
import {
  browsePath,
  categoryPath,
  COL_BEADED,
  COL_PVC,
  pagePath,
  returnsPath,
} from "lib/i18n/routes";
import { returnsPolicy } from "lib/i18n/returns-policy";
import { getDictionary } from "lib/i18n/dictionaries";
import { Suspense } from "react";

const { COMPANY_NAME, SITE_NAME } = process.env;

export default async function Footer({
  locale = defaultLocale,
}: {
  locale?: Locale;
}) {
  const t = getDictionary(locale);
  const footerMenu = [
    { title: t.footer.all, path: browsePath(locale) },
    { title: t.footer.pvc, path: categoryPath(locale, COL_PVC) },
    { title: t.footer.beaded, path: categoryPath(locale, COL_BEADED) },
    { title: "Blog", path: pagePath(locale, "blog") },
  ];
  const copyrightDate = new Date().getFullYear();
  const skeleton = "w-full h-6 animate-pulse rounded-sm bg-white/20";
  const copyrightName = COMPANY_NAME || SITE_NAME || "";

  return (
    <footer className="mx-1.5 mt-16 mb-1.5 text-white md:mx-2.5 md:mb-2.5">
      <Link
        className="folder-tab [--tab:var(--color-orange-700)]"
        href={localeHref(locale, "/")}
        aria-label={SITE_NAME}
      >
        <LogoIcon className="h-6 w-auto" />
      </Link>
      <div className="glow-brand grain relative overflow-hidden rounded-[24px] rounded-tl-none px-6 pt-10 pb-7 md:px-14 md:pt-14">
        <div className="relative z-10">
          <Suspense
            fallback={
              <div className="flex h-[188px] w-[200px] flex-col gap-2">
                <div className={skeleton} />
                <div className={skeleton} />
                <div className={skeleton} />
              </div>
            }
          >
            <FooterMenu menu={footerMenu} />
          </Suspense>
          <Link
            href={returnsPath(locale)}
            className="mt-20 inline-block text-[13px] text-white/90 transition-opacity hover:opacity-85 md:mt-28"
          >
            {returnsPolicy[locale].title}
          </Link>
          <p className="mt-2 text-[13px] text-white/90">
            &copy; {copyrightDate} {copyrightName}
            {copyrightName.length && !copyrightName.endsWith(".")
              ? "."
              : ""}{" "}
            {t.footer.rightsReserved}
          </p>
        </div>
      </div>
    </footer>
  );
}

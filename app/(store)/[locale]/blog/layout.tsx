import Footer from "components/layout/footer";
import { defaultLocale, isLocale } from "lib/i18n/config";

export default async function Layout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : defaultLocale;

  return (
    <>
      <div className="w-full">
        <div className="mx-6 max-w-3xl pt-32 pb-20 sm:mx-auto md:pt-40">
          {children}
        </div>
      </div>
      <Footer locale={locale} />
    </>
  );
}

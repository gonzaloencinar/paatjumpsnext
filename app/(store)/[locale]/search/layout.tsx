import Footer from "components/layout/footer";
import { defaultLocale, isLocale } from "lib/i18n/config";
import ChildrenWrapper from "./children-wrapper";
import { Suspense } from "react";

export default async function SearchLayout({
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
      {/* Tapa los productos que pasan entre el navbar flotante y los filtros */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 z-[25] h-[calc(var(--header-h)+24px)] bg-desk"
      />
      <div className="mx-auto min-h-screen w-full max-w-(--breakpoint-2xl) px-2.5 pt-28 pb-4 md:px-4 md:pt-32">
        <Suspense fallback={null}>
          <ChildrenWrapper>{children}</ChildrenWrapper>
        </Suspense>
      </div>
      <Footer locale={locale} />
    </>
  );
}

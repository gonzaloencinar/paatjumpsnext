import CartModal from "components/cart/modal";
import LogoIcon from "components/icons/brand-logo";
import { localeHref, type Locale } from "lib/i18n/config";
import { categoryPath } from "lib/i18n/routes";
import { getCollections } from "lib/shopify";
import Link from "next/link";
import { Suspense } from "react";
import CategoryMenu, { CategoryMenuItem } from "./category-menu";
import LanguageSwitcher from "./language-switcher";
import MobileMenu from "./mobile-menu";
import Search, { SearchSkeleton } from "./search";

const { SITE_NAME } = process.env;

export async function Navbar({ locale }: { locale: Locale }) {
  const collections = await getCollections(locale);

  // `getCollections` prepends an "All" entry (empty handle) and keeps Shopify's
  // default `frontpage` collection — neither is a real product category.
  const categories: CategoryMenuItem[] = collections
    .filter(
      (collection) =>
        collection.handle &&
        collection.handle !== "frontpage" &&
        !collection.handle.startsWith("hidden"),
    )
    .map((collection) => ({
      title: collection.title,
      path: categoryPath(locale, collection.handle),
      handle: collection.handle,
      description: collection.description,
    }));

  return (
    <nav className="pointer-events-auto relative flex h-[52px] w-full items-center justify-between rounded-full bg-[#292524]/85 p-[5px] backdrop-blur-lg md:w-auto md:justify-start">
      <Link
        href={localeHref(locale, "/")}
        prefetch={true}
        className="flex h-[42px] items-center rounded-full bg-desk px-5 max-[359px]:px-3"
        aria-label={SITE_NAME}
      >
        <LogoIcon className="h-6 w-auto" />
      </Link>
      {categories.length ? (
        <div className="mx-2 hidden md:block lg:mx-4">
          <CategoryMenu categories={categories} />
        </div>
      ) : null}
      <div className="hidden w-44 md:block lg:w-72">
        <Suspense fallback={<SearchSkeleton />}>
          <Search />
        </Suspense>
      </div>
      <div className="mr-1 ml-auto md:ml-1 lg:mx-2">
        <LanguageSwitcher />
      </div>
      <div className="flex items-center gap-1">
        <CartModal />
        <div className="md:hidden">
          <Suspense fallback={null}>
            <MobileMenu categories={categories} />
          </Suspense>
        </div>
      </div>
    </nav>
  );
}

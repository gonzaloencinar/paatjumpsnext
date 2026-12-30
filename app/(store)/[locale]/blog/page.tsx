import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedPosts } from "lib/blog/queries";
import { isLocale } from "lib/i18n/config";
import { getDictionary } from "lib/i18n/dictionaries";
import { pagePath } from "lib/i18n/routes";

// El contenido del blog solo existe en español: la canonical apunta siempre a
// la URL raíz (/blog) aunque se visite bajo otro idioma.
export async function generateMetadata(props: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await props.params;
  if (!isLocale(raw)) return notFound();
  const t = getDictionary(raw);
  return {
    title: t.blog.metaTitle,
    description: t.blog.metaDescription,
    alternates: { canonical: pagePath("es", "blog") },
  };
}

const dateFormat = new Intl.DateTimeFormat("es-ES", {
  dateStyle: "long",
  timeZone: "Europe/Madrid",
});

export default async function BlogIndexPage(props: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await props.params;
  if (!isLocale(raw)) return notFound();
  const locale = raw;
  const t = getDictionary(locale);
  const posts = await getPublishedPosts();

  return (
    <>
      <h1 className="display-1 mb-4">{t.blog.title}</h1>
      <p className="mb-12 text-[17px] text-white/70">
        {t.blog.metaDescription}
      </p>

      {posts.length === 0 ? (
        <p className="text-white/70">{t.blog.empty}</p>
      ) : (
        <div className="grid gap-2.5">
          {posts.map((post) => (
            <article
              key={post.slug}
              lang="es"
              className="rounded-[24px] bg-panel p-6 md:p-8"
            >
              <p className="mb-1 text-sm text-white/60">
                {post.published_at
                  ? dateFormat.format(new Date(post.published_at))
                  : null}
              </p>
              <h2 className="text-2xl leading-[1.15] font-semibold tracking-[-0.04em] md:text-[28px]">
                <Link
                  href={pagePath(locale, `blog/${post.slug}`)}
                  className="transition-colors hover:text-orange-400"
                >
                  {post.title}
                </Link>
              </h2>
              {post.excerpt ? (
                <p className="mt-2 leading-7 text-white/70">{post.excerpt}</p>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </>
  );
}

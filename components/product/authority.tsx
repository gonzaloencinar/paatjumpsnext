import { AuthorityReels } from "components/product/authority-reels";
import {
  PAAT_REELS,
  PAAT_SOCIAL,
  PAAT_STUDENTS,
  PAAT_YEARS,
} from "lib/authority";
import { localeTag, type Locale } from "lib/i18n/config";
import { getDictionary } from "lib/i18n/dictionaries";

/**
 * Quién es Paat (seguidores, años, alumnas) y sus reels, bajo la ficha. En la
 * home solo van los seguidores (`followersOnly`): los años ya los cuenta el hero.
 */
export function Authority({
  locale,
  followersOnly = false,
}: {
  locale: Locale;
  followersOnly?: boolean;
}) {
  const t = getDictionary(locale).authority;
  const thousands = (n: number) => `${n.toLocaleString(localeTag(locale))}K`;

  const followers: { value: string; label: string; href?: string }[] = [
    {
      value: thousands(PAAT_SOCIAL.tiktok.thousands),
      label: t.tiktok,
      href: PAAT_SOCIAL.tiktok.url,
    },
    {
      value: thousands(PAAT_SOCIAL.instagram.thousands),
      label: t.instagram,
      href: PAAT_SOCIAL.instagram.url,
    },
  ];
  const stats = followersOnly
    ? followers
    : [
        ...followers,
        { value: `+${PAAT_YEARS}`, label: t.years },
        { value: `+${PAAT_STUDENTS}`, label: t.students },
      ];

  return (
    <section
      aria-labelledby="authority-heading"
      className="px-2 pt-16 md:px-6 md:pt-24"
    >
      <h2 id="authority-heading" className="display-2">
        {t.heading}
      </h2>

      <dl
        className={`mt-8 grid grid-cols-2 gap-1.5 md:gap-2.5 ${followersOnly ? "" : "lg:grid-cols-4"}`}
      >
        {stats.map((s) => (
          <div
            key={s.label}
            className="flex flex-col-reverse justify-end gap-1.5 rounded-[16px] bg-panel p-4 md:rounded-[20px] md:p-6"
          >
            <dt className="text-[13px] leading-snug text-pretty text-white/70 md:text-[15px]">
              {s.href ? (
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-orange-400"
                >
                  {s.label}
                </a>
              ) : (
                s.label
              )}
            </dt>
            <dd className="text-[32px] leading-none font-semibold tracking-[-0.045em] text-white tabular-nums md:text-5xl">
              {s.value}
            </dd>
          </div>
        ))}
      </dl>

      <AuthorityReels
        reels={PAAT_REELS}
        labels={{
          intro: t.intro,
          watch: t.watch,
          pause: t.pause,
          play: t.play,
        }}
      />
    </section>
  );
}

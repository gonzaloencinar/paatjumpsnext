import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { SendTestForm } from "@/components/admin/flow-controls";
import { PageHeader } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { isFlowEmailId } from "@/convex/lib/flowDefs";
import { LOCALE_LABEL } from "@/lib/crm/format";
import { previewFlowEmail } from "@/lib/flows/preview";
import { defaultLocale, isLocale, locales } from "@/lib/i18n/config";

export const metadata = { title: "Vista previa" };

export default async function FlowEmailPage({
  params,
  searchParams,
}: {
  params: Promise<{ email: string }>;
  searchParams: Promise<{ l?: string }>;
}) {
  const [{ email }, { l }] = await Promise.all([params, searchParams]);
  if (!isFlowEmailId(email)) notFound();
  const locale = isLocale(l) ? l : defaultLocale;
  const { subject, html } = await previewFlowEmail(email, locale);

  return (
    <div className="flex flex-col">
      <PageHeader
        title={subject}
        description="Vista previa con productos de ejemplo"
        actions={
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={<Link href="/admin/automations" />}
          >
            <ArrowLeftIcon data-icon="inline-start" />
            Automatizaciones
          </Button>
        }
      />
      <div className="flex max-w-4xl flex-col gap-4 p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Idioma" className="flex flex-wrap gap-1">
            {locales.map((option) => (
              <Button
                key={option}
                size="sm"
                variant={option === locale ? "secondary" : "ghost"}
                nativeButton={false}
                render={
                  <Link
                    href={`/admin/automations/${email}?l=${option}`}
                    aria-current={option === locale ? "page" : undefined}
                  />
                }
              >
                {LOCALE_LABEL[option]}
              </Button>
            ))}
          </nav>
          <SendTestForm email={email} locale={locale} />
        </div>
        <iframe
          title={subject}
          srcDoc={html}
          sandbox="allow-popups"
          className="h-[80vh] w-full rounded-xl border bg-neutral-950"
        />
      </div>
    </div>
  );
}

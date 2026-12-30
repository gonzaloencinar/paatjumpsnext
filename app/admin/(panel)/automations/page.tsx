import Link from "next/link";
import { EnableAllButton, FlowSwitch } from "@/components/admin/flow-controls";
import { PageHeader } from "@/components/admin/page-header";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/convex/_generated/api";
import { FLOWS, type FlowCondition } from "@/convex/lib/flowDefs";
import { convexQuery } from "@/lib/convex/server";
import { delayLabel } from "@/lib/crm/format";
import { FLOW_COPY } from "@/lib/flows/copy";
import { FLOW_CODES } from "@/lib/flows/offer-live";
import { fill } from "@/lib/i18n/fill";

export const metadata = { title: "Automatizaciones" };

const CONDITION: Record<FlowCondition, string> = {
  no_orders: "si nunca ha comprado",
  has_orders: "si ya es cliente",
  first_order: "si es su primer pedido",
  repeat_order: "si ya había comprado",
  not_opened: "si no abrió el anterior",
};

const percent = (part: number, total: number) =>
  total > 0 ? `${Math.round((part / total) * 100)} %` : "—";

export default async function AutomationsPage() {
  const flows = await convexQuery(api.flows.overview, {});
  const allOn = flows.every((flow) => flow.enabled);

  return (
    <div className="flex flex-col">
      <PageHeader
        title="Automatizaciones"
        description="Emails que se envían solos, en el idioma de cada persona"
        actions={allOn ? null : <EnableAllButton />}
      />

      <div className="flex max-w-4xl flex-col gap-4 p-4 md:p-6">
        <p className="text-sm">
          Al activar un flujo se crean en Shopify, si faltan, los códigos{" "}
          {Object.values(FLOW_CODES)
            .map(({ code, percentage }) => `${code} (−${percentage} %)`)
            .join(" y ")}
          . El pop-up y la barra de arriba de la tienda solo salen con la
          bienvenida activada.
        </p>

        {flows.map(({ flow, enabled, active, emails }) => {
          const def = FLOWS[flow];
          let elapsed = 0;
          return (
            <Card key={flow}>
              <CardHeader>
                <CardTitle>{def.name}</CardTitle>
                <CardDescription>
                  Empieza: {def.trigger}. Termina: {def.exit}.
                  {active > 0
                    ? ` ${active} ${active === 1 ? "persona" : "personas"} dentro ahora.`
                    : ""}
                </CardDescription>
                <CardAction>
                  <FlowSwitch flow={flow} name={def.name} enabled={enabled} />
                </CardAction>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-24">Cuándo</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead className="text-right">Enviados</TableHead>
                      <TableHead className="text-right">Abren</TableHead>
                      <TableHead className="text-right">Clic</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {def.steps.flatMap((step) => {
                      elapsed += step.delay;
                      const when = delayLabel(elapsed);
                      return step.emails.map((variant) => {
                        const stats = emails[variant.id] ?? {
                          sent: 0,
                          opened: 0,
                          clicked: 0,
                        };
                        return (
                          <TableRow key={variant.id}>
                            <TableCell>{when}</TableCell>
                            <TableCell className="whitespace-normal">
                              <Link
                                href={`/admin/automations/${variant.id}`}
                                className="font-medium transition-colors hover:text-orange-400"
                              >
                                {fill(FLOW_COPY.es.emails[variant.id].subject, {
                                  pct: (variant.id.startsWith("welcome")
                                    ? FLOW_CODES.welcome
                                    : FLOW_CODES.recovery
                                  ).percentage,
                                  product: "Nombre de la comba",
                                })}
                              </Link>
                              {variant.when ? (
                                <span className="block text-xs text-muted-foreground">
                                  {CONDITION[variant.when]}
                                </span>
                              ) : null}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {stats.sent}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {percent(stats.opened, stats.sent)}
                            </TableCell>
                            <TableCell className="text-right tabular-nums">
                              {percent(stats.clicked, stats.sent)}
                            </TableCell>
                          </TableRow>
                        );
                      });
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

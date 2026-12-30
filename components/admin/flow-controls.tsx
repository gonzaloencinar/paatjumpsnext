"use client";

import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { enableAllFlows, sendFlowTest, toggleFlow } from "@/lib/flows/actions";

export function FlowSwitch({
  flow,
  name,
  enabled,
}: {
  flow: string;
  name: string;
  enabled: boolean;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <Switch
      checked={enabled}
      disabled={pending}
      aria-label={`Activar ${name}`}
      onCheckedChange={(next) =>
        startTransition(async () => {
          const result = await toggleFlow(flow, Boolean(next));
          if ("error" in result) toast.error(result.error);
          else toast.success(`${name}: ${next ? "activado" : "desactivado"}`);
        })
      }
    />
  );
}

export function EnableAllButton() {
  const [pending, startTransition] = useTransition();
  return (
    <Button
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await enableAllFlows();
          if ("error" in result) toast.error(result.error);
          else toast.success("Códigos creados y flujos activados");
        })
      }
    >
      {pending ? "Activando…" : "Activar todos"}
    </Button>
  );
}

export function SendTestForm({
  email,
  locale,
}: {
  email: string;
  locale: string;
}) {
  const [pending, startTransition] = useTransition();
  const [to, setTo] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await sendFlowTest(email, locale, to.trim());
      if ("error" in result) toast.error(result.error);
      else toast.success(`Prueba enviada a ${to.trim()}`);
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex gap-2">
      <Input
        type="email"
        required
        value={to}
        onChange={(event) => setTo(event.target.value)}
        placeholder="tu@email.com"
        aria-label="Email para la prueba"
        className="w-56"
      />
      <Button type="submit" variant="outline" size="sm" disabled={pending}>
        {pending ? "Enviando…" : "Enviar prueba"}
      </Button>
    </form>
  );
}

"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setReviewStatus } from "@/lib/reviews/actions";

export function ReviewStatusButton({
  id,
  status,
}: {
  id: string;
  status: "published" | "hidden";
}) {
  const [pending, startTransition] = useTransition();
  const next = status === "published" ? "hidden" : "published";
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          try {
            await setReviewStatus(id, next);
            toast.success(
              next === "hidden" ? "Reseña oculta" : "Reseña publicada",
            );
          } catch {
            toast.error("No se pudo cambiar la reseña");
          }
        })
      }
    >
      {next === "hidden" ? "Ocultar" : "Publicar"}
    </Button>
  );
}

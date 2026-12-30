// Cliente mínimo de la API v2 de Holded (https://api.holded.com/api/v2).
// Auth por API key (env HOLDED_API_KEY, en Convex) con `Authorization: Bearer`.
// Límites de la API: 100 peticiones/minuto y una cuota por periodo de cuenta;
// los dos responden 429.

const BASE = "https://api.holded.com/api/v2";

export function hasHoldedKey() {
  return Boolean(process.env.HOLDED_API_KEY);
}

type Method = "GET" | "POST" | "PUT" | "DELETE";

export class HoldedError extends Error {
  constructor(
    message: string,
    readonly method: Method,
    readonly status: number | null, // null = sin respuesta (red)
  ) {
    super(message);
  }
}

// Sin cuota: nada de lo que se pida ahora va a funcionar.
export const isRateLimited = (error: unknown) =>
  error instanceof HoldedError && error.status === 429;

// Fallos pasajeros en los que seguro que Holded no ha escrito nada: se repiten
// sin gastar intentos. Una escritura que acaba en 5xx o sin respuesta no
// cuenta, porque pudo llegar a hacerse.
export const isTransient = (error: unknown) =>
  isRateLimited(error) ||
  (error instanceof HoldedError &&
    error.method === "GET" &&
    (error.status === null || error.status >= 500));

export async function holdedFetch<T>(
  path: string,
  init?: { method?: Method; body?: unknown; query?: Record<string, string> },
): Promise<T> {
  const key = process.env.HOLDED_API_KEY;
  if (!key) throw new Error("HOLDED_API_KEY no configurada");

  const method = init?.method ?? "GET";
  const qs = init?.query ? `?${new URLSearchParams(init.query)}` : "";
  let res: Response;
  let text: string;
  try {
    res = await fetch(`${BASE}${path}${qs}`, {
      method,
      headers: {
        Authorization: `Bearer ${key}`,
        ...(init?.body !== undefined
          ? { "Content-Type": "application/json" }
          : {}),
      },
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
    text = await res.text();
  } catch (error) {
    throw new HoldedError(`Holded ${method} ${path}: ${error}`, method, null);
  }
  if (!res.ok) {
    throw new HoldedError(
      `Holded ${method} ${path}: ${res.status} ${text.slice(0, 400)}`,
      method,
      res.status,
    );
  }
  return (text ? JSON.parse(text) : {}) as T;
}

import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

// Convex no solapa dos ejecuciones del mismo cron: si una se alarga, se salta
// la siguiente. Las tareas de la tienda (jobs.ts) solo hacen algo con
// JOBS_ENABLED=1.
const crons = cronJobs();

crons.interval("send emails", { minutes: 1 }, internal.jobs.emails, {});
crons.interval("sync store", { minutes: 10 }, internal.jobs.store, {});
crons.interval("sync shipments", { minutes: 10 }, internal.jobs.shipments, {});

// Lista de email de FitComba (fitcombaLeads.ts).
crons.interval(
  "push leads to FitComba",
  { hours: 1 },
  internal.fitcombaLeads.push,
  {},
);

export default crons;

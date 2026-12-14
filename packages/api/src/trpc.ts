import type { Db } from "@scouting/db";
import { initTRPC } from "@trpc/server";
import superjson from "superjson";

export interface CreateContextOptions {
  db: Db;
}

export function createContext({ db }: CreateContextOptions) {
  return { db };
}

export type Context = Awaited<ReturnType<typeof createContext>>;

const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

export const router = t.router;
export const publicProcedure = t.procedure;
export const createCallerFactory = t.createCallerFactory;

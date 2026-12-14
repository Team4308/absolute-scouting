import { serve } from "@hono/node-server";
import { trpcServer } from "@hono/trpc-server";
import { appRouter, createContext } from "@scouting/api";
import { createDb } from "@scouting/db";
import { Hono } from "hono";
import { cors } from "hono/cors";

const PORT = parseInt(process.env.PORT);
const db = createDb(process.env.DATABASE_URL);
const app = new Hono();

app.use("*", cors({ origin: "*" }));

app.use(
  "/trpc/*",
  trpcServer({
    endpoint: "/trpc",
    router: appRouter,
    createContext: () => createContext({ db }),
    onError: ({ path, error }) => {
      if (error.code === "INTERNAL_SERVER_ERROR") {
        console.error(`tRPC error on ${path ?? "<no path>"}:`, error);
      }
    },
  })
);

serve(
  {
    fetch: app.fetch,
    port: PORT,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`);
  }
);

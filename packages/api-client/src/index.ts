import type { AppRouter } from "@scouting/api";
import {
  createTRPCClient,
  httpBatchLink,
  routerType,
  type HTTPHeaders,
} from "@trpc/client";
import superjson from "superjson";

export type { AppRouter, RouterInputs, RouterOutputs } from "@scouting/api";

export interface CreateApiClientOptions {
  url: string;
  headers?: HTTPHeaders | (() => HTTPHeaders | Promise<HTTPHeaders>);
}

export function createApiClient({ url, headers }: CreateApiClientOptions) {
  return createTRPCClient({
    router: routerType<AppRouter>(),
    links: [httpBatchLink({ url, headers, transformer: superjson })],
  });
}

export type ApiClient = ReturnType<typeof createApiClient>;

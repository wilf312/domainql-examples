import { initGraphQLTada, type ResultOf, type VariablesOf } from "domainql.tada";
import { print } from "@0no-co/graphql.web";
import type { introspection } from "./schema";

const graphql = initGraphQLTada<{ introspection: introspection }>();
const document = graphql(`
  query 注文検索($検索: String!) {
    注文一覧(検索: $検索) {
      番号 顧客 地域 時刻 商品 種類 数量 単価 状態
    }
  }
`);
export const query = print(document);
type Result = ResultOf<typeof document>;
export type Order = Result["注文一覧"][number];
export type Server = "Rust" | "Kotlin" | "Wasm";
export const staticMode = import.meta.env.MODE === "wasm";
type GraphQLResult = { data?: Result; errors?: { message: string }[] };
type WasmModule = {
  default: () => Promise<unknown>;
  execute: (request: string) => Promise<string>;
};

let wasm: Promise<WasmModule> | undefined;
async function loadWasm(request: string): Promise<GraphQLResult> {
  wasm ??= (async () => {
    const url = new URL("wasm/domainql_orders.js", window.document.baseURI).href;
    const module = (await import(/* @vite-ignore */ url)) as WasmModule;
    await module.default();
    return module;
  })().catch((error: unknown) => {
    wasm = undefined;
    throw error;
  });
  const module = await wasm;
  const started = performance.now();
  console.log("[DomainQL Wasm] Request", JSON.parse(request));
  try {
    const response = JSON.parse(await module.execute(request)) as GraphQLResult;
    console.log("[DomainQL Wasm] Response", response, {
      durationMs: performance.now() - started,
    });
    return response;
  } catch (error) {
    console.error("[DomainQL Wasm] Execution error", error);
    throw error;
  }
}
export async function load(
  server: Server,
  variables: VariablesOf<typeof document>,
  signal: AbortSignal,
) {
  const request = JSON.stringify({ query, variables });
  if (server === "Wasm") {
    signal.throwIfAborted();
    const result = await loadWasm(request);
    signal.throwIfAborted();
    if (!result.data || result.errors?.length)
      throw Error(result.errors?.[0]?.message || "Invalid response");
    return result.data;
  }
  const response = await fetch("/" + server.toLowerCase() + "/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: request,
    signal,
  });
  if (!response.ok) throw Error("HTTP " + response.status);
  const result: { data?: Result; errors?: { message: string }[] } =
    await response.json();
  if (!result.data || result.errors?.length)
    throw Error(result.errors?.[0]?.message || "Invalid response");
  return result.data;
}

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
export type Server = "Rust" | "Kotlin";
export async function load(
  server: Server,
  variables: VariablesOf<typeof document>,
  signal: AbortSignal,
) {
  const response = await fetch("/" + server.toLowerCase() + "/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
    signal,
  });
  if (!response.ok) throw Error("HTTP " + response.status);
  const result: { data?: Result; errors?: { message: string }[] } =
    await response.json();
  if (!result.data || result.errors?.length)
    throw Error(result.errors?.[0]?.message || "Invalid response");
  return result.data;
}

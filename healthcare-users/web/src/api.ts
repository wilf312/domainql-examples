import {
  initGraphQLTada,
  type ResultOf,
  type VariablesOf,
} from "domainql.tada";
import { print } from "@0no-co/graphql.web";
import type { introspection } from "./schema";

const graphql = initGraphQLTada<{ introspection: introspection }>();
export const listDocument = graphql(`query 利用者検索($検索: String!) {
  利用者一覧(検索: $検索) {
    利用者番号 氏名 フリガナ 生年月日 最終利用日
    被保険者証 { 確認状態 保険者名称 }
  }
}`);
export const detailDocument =
  graphql(`query 保険情報確認($利用者番号: String!) {
  利用者詳細(利用者番号: $利用者番号) {
    利用者番号 氏名 フリガナ 生年月日 最終利用日
    被保険者証 {
      保険者名称 保険者番号 記号 番号 枝番 区分
      資格取得日 有効期限 確認日 確認状態 確認方法
    }
  }
}`);
export type User = ResultOf<typeof listDocument>["利用者一覧"][number];
export type Detail = NonNullable<ResultOf<typeof detailDocument>["利用者詳細"]>;
type WasmModule = {
  default: () => Promise<unknown>;
  execute: (request: string) => Promise<string>;
};
let wasm: Promise<WasmModule> | undefined;
export type Trace = {
  query: string;
  variables: object;
  response: unknown;
  durationMs: number;
};
export async function execute<T>(
  query: string,
  variables: object,
): Promise<{ data: T; trace: Trace }> {
  wasm ??= (async () => {
    const module = (await import(
      /* @vite-ignore */ new URL(
        "wasm/domainql_healthcare.js",
        document.baseURI,
      ).href
    )) as WasmModule;
    await module.default();
    return module;
  })().catch((error) => {
    wasm = undefined;
    throw error;
  });
  const module = await wasm;
  const payload = { query, variables };
  console.log("[DomainQL Wasm] Request", payload);
  const start = performance.now();
  const response = JSON.parse(
    await module.execute(JSON.stringify(payload)),
  ) as { data?: T; errors?: { message: string }[] };
  const durationMs = performance.now() - start;
  console.log("[DomainQL Wasm] Response", response, { durationMs });
  if (!response.data || response.errors?.length)
    throw Error(response.errors?.[0]?.message || "取得に失敗しました");
  return { data: response.data, trace: { ...payload, response, durationMs } };
}
export function list(variables: VariablesOf<typeof listDocument>) {
  return execute<ResultOf<typeof listDocument>>(print(listDocument), variables);
}
export function detail(variables: VariablesOf<typeof detailDocument>) {
  return execute<ResultOf<typeof detailDocument>>(
    print(detailDocument),
    variables,
  );
}

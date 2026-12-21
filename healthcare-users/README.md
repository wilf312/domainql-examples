# つむぎケア — 医療サービス利用者一覧

[公開デモ](https://domainql-healthcare.wilf.workers.dev/)

8人の架空の利用者から、登録済みの被保険者証情報、資格取得日、有効期限、確認履歴を表示するDomainQLサンプルです。氏名・フリガナ・利用者番号で検索し、確認状態で絞り込めます。画面の「DomainQL 実行ログ」またはブラウザのConsoleで日本語クエリと変数、レスポンス、実行時間を確認できます。

Rust（async-domainql）をWasmにコンパイルし、Reactとdomainql.tadaでブラウザ内実行します。公開デモでは架空データのみ使用しています。実際の医療・保険資格を確認するサービスではありません。

## 起動とビルド

隣接するディレクトリに async-domainql のCJK対応コミットをチェックアウトしてください。注文管理サンプルと共通のフォークです。

```sh
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130 --locked
(cd web && npm ci)
./build.sh
cd web
npm exec vite preview -- --host 127.0.0.1 --port 4710
```

別ターミナルで `cd web && node smoke.mjs` を実行すると、PC・スマホ幅で検索、詳細、実行ログを検証できます。公開は `cd web && npx wrangler@4.176.0 deploy` で行います。

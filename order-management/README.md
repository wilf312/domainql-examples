# 花暦 — DomainQL 注文管理サンプル

React 19 と domainql.tada で型付けした日本語クエリを、Rust と Kotlin の2つのAPIへ送るデモです。注文は架空の12件です。ローカルでの読み取り専用デモとして使ってください。

## 起動

Git、JDK 17、Rust 1.99.1、Node.js 26、npm、curl、Bash で動作確認しています。JDK は JAVA_HOME で指定できます。

```sh
cd domainql-examples/order-management
./setup.sh   # 初回のみ。サーバーのフォークを取得し、npm ci で依存をインストール
./dev.sh
```

起動したら [花暦](http://127.0.0.1:4310/) を開いてください。終了は起動したターミナルで Ctrl+C。データやサーバーの変更後は再起動します。

ポートが使用中なら `DOMAINQL_PORT=4410 ./dev.sh` で変更できます。APIはその次の2ポートを使います。テスト実行時も同じ環境変数を指定してください。

setup.sh は domainql-examples と同じ親ディレクトリに async-domainql、domainql-kotlin がなければコミットを指定して公開フォークから取得します。既存のチェックアウトは切り替えません。CJK 対応ブランチのコミットは setup.sh に記載しています。フォークの既定ブランチには未反映の場合があります。

React と型生成には [domainql.tada@0.1.0](https://www.npmjs.com/package/domainql.tada/v/0.1.0) を使用します。TypeScript 版のローカルクローンは不要です。

## 試し方

1. 「桜」を検索すると桜もちが2件表示されます。注文を選ぶと明細が開きます。
2. 右上で Rust から Kotlin に切り替えます。検索条件と選択した注文が維持されます。
3. 「クエリを表示」で送信したクエリ・変数・取得結果を確認します。状態タブとページ送りはブラウザ内で絞り込みます。
4. 「김」「林」「WK-1048」など、異なる文字体系でも試せます。

## 実装

- rust/src/main.rs は async-domainql と Axum を使います。API は 127.0.0.1:4311/graphql です。
- kotlin/src/main/kotlin/sample/Main.kt は domainql-kotlin のソースを一緒にコンパイルし、GraphQL Java を実行します。API は 127.0.0.1:4312/graphql です。デモ用アダプターが名前を内部の ASCII 表記へ変換し、レスポンスキーを復元します。単一操作と文字列変数が対象です。汎用の DomainQL サーバーや本番用途は想定していません。
- web/generate.mjs が両サーバーの --sdl 出力から domainql.tada の型定義を生成し、差異があればビルドを止めます。web/src/orders.ts では ResultOf と VariablesOf によって戻り値と変数の型を推論します。
- web/vite.config.js が /rust/graphql と /kotlin/graphql を各 API に転送します。web/dist の静的配信だけでは動きません。

```graphql
query 注文検索($検索: String!) {
  注文一覧(検索: $検索) {
    番号 顧客 地域 時刻 商品 種類 数量 単価 状態
  }
}
```

## 検証

```sh
./dev.sh --build-only
# ./dev.sh が起動している状態で別のターミナルから実行
cd web
PW_CHANNEL=chrome npm test
# Chrome がない場合は npx playwright install chromium を実行してから npm test
```

PC 幅とスマホ幅で、検索・ページ送り・明細・接続先の切り替え・クエリ表示・空結果からの復帰を確認します。

## Wasm版（静的サイト）

[公開デモ](https://domainql-orders.wilf.workers.dev/)

Rustのスキーマと注文データをブラウザで実行するデモです。Reactはnpm版のdomainql.tadaでクエリを型付けし、wasm-bindgen経由で実行します。WasmモードではAPIサーバーは不要です。注文データは公開されるサンプルデータです。

```sh
# 初回セットアップ後、RustのWasmターゲットとCLIを追加
rustup target add wasm32-unknown-unknown
cargo install wasm-bindgen-cli --version 0.2.130 --locked
./build-wasm.sh

# ローカルプレビュー
cd web
npm exec vite preview -- --host 127.0.0.1 --port 4610

# 別ターミナルで検証
DOMAINQL_WASM_URL=http://127.0.0.1:4610 npm test -- wasm.spec.ts

# Cloudflare Workers Static Assetsへ公開
npx wrangler@4.176.0 deploy
```

公開設定は `web/wrangler.jsonc` にあります。Wasm版のビルド結果は `web/dist` です。通常のRust・Kotlin API切り替え版は `./dev.sh` で起動します。

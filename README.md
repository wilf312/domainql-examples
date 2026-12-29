# DomainQL Examples

日本語・中国語・韓国語の識別子を使って、[DomainQL 仕様](https://github.com/wilf312/domainql-spec)を試せるサンプル集です。

## [花暦 — 注文管理](./order-management/)

和菓子店の注文を検索する React アプリです。画面右上で Rust と Kotlin を切り替え、同じ日本語クエリを実行できます。「クエリを表示」から変数とレスポンスも確認できます。

[![花暦の注文一覧と明細](./order-management/preview.png)](./order-management/)

[ブラウザで実行するWasm版デモ](https://domainql-orders.wilf.workers.dev/) も利用できます。

### 起動方法

[必要なツールとテスト手順](./order-management/README.md)を確認してから実行してください。

```sh
git clone https://github.com/wilf312/domainql-examples.git
cd domainql-examples/order-management
./setup.sh
./dev.sh
```

起動後に [http://127.0.0.1:4310](http://127.0.0.1:4310/) を開きます。

### 使用するフォーク

| 実装 | 役割 |
| --- | --- |
| [domainql.tada](https://www.npmjs.com/package/domainql.tada) | Reactで使うクエリの型推論 |
| [async-domainql](https://github.com/wilf312/async-domainql) | Rustのスキーマ生成とクエリ実行 |
| [domainql-kotlin](https://github.com/wilf312/domainql-kotlin) | Kotlinのスキーマ生成。実行時はサンプル内の変換処理を使用 |

初回セットアップでは、このリポジトリと同じ親ディレクトリに不足しているRust・Kotlinのフォークを取得します。検証に使用したコミットは [setup.sh](./order-management/setup.sh) に記載しています。

## [つむぎケア — 医療サービス利用者一覧](./healthcare-users/)

利用者の検索、被保険者証情報の詳細確認、DomainQL実行ログを備えた静的Wasmデモです。 [公開デモ](https://domainql-healthcare.wilf.workers.dev/)

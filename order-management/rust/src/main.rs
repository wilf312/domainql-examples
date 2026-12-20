use async_graphql::{EmptyMutation, EmptySubscription, Object, Schema, SimpleObject};
use axum::{Json, Router, routing::post};

#[derive(serde::Deserialize, SimpleObject)]
struct 注文 {
    番号: String,
    顧客: String,
    商品: String,
    数量: i32,
    単価: i32,
    状態: String,
    地域: String,
    時刻: String,
    種類: String,
}
struct Query(Vec<注文>);
#[Object]
impl Query {
    async fn 注文一覧(&self, 検索: String) -> Vec<&注文> {
        self.0
            .iter()
            .filter(|row| {
                [&row.番号, &row.顧客, &row.商品, &row.地域]
                    .iter()
                    .any(|field| field.contains(&検索))
            })
            .collect()
    }
}
#[tokio::main]
async fn main() {
    let data = serde_json::from_str(include_str!("../../orders.json")).unwrap();
    let schema = Schema::new(Query(data), EmptyMutation, EmptySubscription);
    if std::env::args().any(|s| s == "--sdl") {
        print!("{}", schema.sdl());
        return;
    }
    let app = Router::new().route(
        "/graphql",
        post(move |Json(request): Json<async_graphql::Request>| {
            let schema = schema.clone();
            async move { Json(schema.execute(request).await) }
        }),
    );
    let port: u16 = std::env::var("RUST_PORT")
        .unwrap_or_else(|_| "4311".into())
        .parse()
        .unwrap();
    let listener = tokio::net::TcpListener::bind(("127.0.0.1", port))
        .await
        .unwrap();
    axum::serve(listener, app).await.unwrap();
}

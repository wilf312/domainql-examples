use async_graphql::Request;
use axum::{Json, Router, routing::post};
use domainql_orders::schema;

#[tokio::main]
async fn main() {
    let schema = schema();
    if std::env::args().any(|s| s == "--sdl") {
        print!("{}", schema.sdl());
        return;
    }
    let app = Router::new().route(
        "/graphql",
        post(move |Json(request): Json<Request>| {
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

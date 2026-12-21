use async_graphql::{EmptyMutation, EmptySubscription, Object, Schema, SimpleObject};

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
pub struct Query(Vec<注文>);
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

pub fn schema() -> Schema<Query, EmptyMutation, EmptySubscription> {
    let data =
        serde_json::from_str(include_str!("../../orders.json")).expect("valid bundled orders");
    Schema::new(Query(data), EmptyMutation, EmptySubscription)
}

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen::prelude::wasm_bindgen]
pub async fn execute(request: String) -> Result<String, wasm_bindgen::JsValue> {
    let request = serde_json::from_str::<async_graphql::Request>(&request)
        .map_err(|error| wasm_bindgen::JsValue::from_str(&error.to_string()))?;
    serde_json::to_string(&schema().execute(request).await)
        .map_err(|error| wasm_bindgen::JsValue::from_str(&error.to_string()))
}

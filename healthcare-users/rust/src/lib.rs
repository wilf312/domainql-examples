use async_graphql::{EmptyMutation, EmptySubscription, Object, Schema, SimpleObject};

#[derive(Clone, serde::Deserialize, SimpleObject)]
pub struct 被保険者証 {
    保険者名称: String,
    保険者番号: String,
    記号: String,
    番号: String,
    枝番: String,
    区分: String,
    資格取得日: String,
    有効期限: Option<String>,
    確認日: Option<String>,
    確認状態: String,
    確認方法: String,
}

#[derive(Clone, serde::Deserialize, SimpleObject)]
pub struct 利用者 {
    利用者番号: String,
    氏名: String,
    フリガナ: String,
    生年月日: String,
    最終利用日: String,
    被保険者証: 被保険者証,
}

pub struct Query(Vec<利用者>);

#[Object]
impl Query {
    async fn 利用者一覧(&self, 検索: String) -> Vec<&利用者> {
        self.0.iter().filter(|user| {
            [ &user.利用者番号, &user.氏名, &user.フリガナ ].iter().any(|value| value.contains(&検索))
        }).collect()
    }

    async fn 利用者詳細(&self, 利用者番号: String) -> Option<&利用者> {
        self.0.iter().find(|user| user.利用者番号 == 利用者番号)
    }
}

pub fn schema() -> Schema<Query, EmptyMutation, EmptySubscription> {
    let users = serde_json::from_str(include_str!("../../users.json")).expect("valid fictional users");
    Schema::new(Query(users), EmptyMutation, EmptySubscription)
}

#[cfg(target_arch = "wasm32")]
#[wasm_bindgen::prelude::wasm_bindgen]
pub async fn execute(request: String) -> Result<String, wasm_bindgen::JsValue> {
    let request = serde_json::from_str::<async_graphql::Request>(&request)
        .map_err(|error| wasm_bindgen::JsValue::from_str(&error.to_string()))?;
    serde_json::to_string(&schema().execute(request).await)
        .map_err(|error| wasm_bindgen::JsValue::from_str(&error.to_string()))
}

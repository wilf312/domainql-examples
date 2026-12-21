/* eslint-disable */
/* prettier-ignore */

export type introspection_types = {
    'Boolean': unknown;
    'Query': { kind: 'OBJECT'; name: 'Query'; fields: { '利用者一覧': { name: '利用者一覧'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'LIST'; name: never; ofType: { kind: 'NON_NULL'; name: never; ofType: { kind: 'OBJECT'; name: '利用者'; ofType: null; }; }; }; } }; '利用者詳細': { name: '利用者詳細'; type: { kind: 'OBJECT'; name: '利用者'; ofType: null; } }; }; };
    'String': unknown;
    '利用者': { kind: 'OBJECT'; name: '利用者'; fields: { 'フリガナ': { name: 'フリガナ'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '利用者番号': { name: '利用者番号'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '最終利用日': { name: '最終利用日'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '氏名': { name: '氏名'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '生年月日': { name: '生年月日'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '被保険者証': { name: '被保険者証'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'OBJECT'; name: '被保険者証'; ofType: null; }; } }; }; };
    '被保険者証': { kind: 'OBJECT'; name: '被保険者証'; fields: { '保険者名称': { name: '保険者名称'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '保険者番号': { name: '保険者番号'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '区分': { name: '区分'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '有効期限': { name: '有効期限'; type: { kind: 'SCALAR'; name: 'String'; ofType: null; } }; '枝番': { name: '枝番'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '番号': { name: '番号'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '確認方法': { name: '確認方法'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '確認日': { name: '確認日'; type: { kind: 'SCALAR'; name: 'String'; ofType: null; } }; '確認状態': { name: '確認状態'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '記号': { name: '記号'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; '資格取得日': { name: '資格取得日'; type: { kind: 'NON_NULL'; name: never; ofType: { kind: 'SCALAR'; name: 'String'; ofType: null; }; } }; }; };
};

/** An IntrospectionQuery representation of your schema.
 *
 * @remarks
 * This is an introspection of your schema saved as a file by GraphQLSP.
 * It will automatically be used by `gql.tada` to infer the types of your GraphQL documents.
 * If you need to reuse this data or update your `scalars`, update `tadaOutputLocation` to
 * instead save to a .ts instead of a .d.ts file.
 */
export type introspection = {
  name: never;
  query: 'Query';
  mutation: never;
  subscription: never;
  types: introspection_types;
};

import * as gqlTada from 'domainql.tada';

declare module 'domainql.tada' {
  interface setupSchema {
    introspection: introspection
  }
}
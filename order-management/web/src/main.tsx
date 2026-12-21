import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Braces,
  Search,
  ChevronRight,
  ChevronLeft,
  X,
  ArrowUpRight,
  MapPin,
  Clock3,
  Check,
  Copy,
  RefreshCw,
} from "lucide-react";
import { load, query, staticMode, type Order, type Server } from "./orders";
import { Crest, Sweet } from "./Sweet";
import "./styles.css";

const yen = (n: number) => "¥" + n.toLocaleString("ja-JP");
const tabs = ["すべて", "受付済", "準備中", "発送済"];
const size = 6;
function Badge({ state }: { state: string }) {
  return <span className={"badge b" + tabs.indexOf(state)}>{state}</span>;
}
function App() {
  const [server, setServer] = useState<Server>(staticMode ? "Wasm" : "Rust");
  const [text, setText] = useState("");
  const [status, setStatus] = useState(tabs[0]);
  const [selected, select] = useState("");
  const [page, setPage] = useState(0);
  const [refresh, retry] = useState(0);
  const [response, save] = useState<{
    key: string;
    rows: Order[];
    error?: string;
  }>();
  const [copied, copy] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const detail = useRef<HTMLElement>(null);
  const search = text.trim();
  const key = JSON.stringify([server, search, refresh]);
  const current = response?.key === key ? response : undefined;
  const rows = current?.rows ?? [];
  const filtered =
    status === tabs[0] ? rows : rows.filter((r) => r.状態 === status);
  const visible = filtered.slice(page * size, (page + 1) * size);
  const order = visible.find((r) => r.番号 === selected) ?? visible[0];
  const pages = Math.ceil(filtered.length / size);
  function reset() {
    setPage(0);
    select("");
  }
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(
      () =>
        load(server, { 検索: search }, controller.signal)
          .then((data) => {
            if (!controller.signal.aborted) save({ key, rows: data.注文一覧 });
          })
          .catch((err) => {
            if (!controller.signal.aborted)
              save({ key, rows: [], error: String(err) });
          }),
      search ? 180 : 0,
    );
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, server, search]);
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <Crest />
            <b>花暦</b>
            <span>注文管理</span>
          </div>
          <div className="server">
            <small>
              <i className={!current ? "busy" : current.error ? "bad" : ""} />
              接続先
            </small>
            <div className="toggle">
              {(staticMode ? (["Wasm"] as const) : (["Rust", "Kotlin"] as const)).map((s) => (
                <button
                  key={s}
                  aria-pressed={server === s}
                  onClick={() => setServer(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>
      <main className="wrap">
        <section className="heading">
          <h1>注文一覧</h1>
          <button
            className="inspect"
            onClick={() => {
              copy(false);
              dialog.current?.showModal();
            }}
          >
            <Braces size={18} />
            クエリを表示
          </button>
        </section>
        <div className="layout">
          <section className="panel list">
            <div className="tools">
              <nav>
                {tabs.map((t) => (
                  <button
                    key={t}
                    aria-pressed={status === t}
                    onClick={() => {
                      setStatus(t);
                      reset();
                    }}
                  >
                    {t}
                    <span>
                      {!current || current.error
                        ? "–"
                        : t === tabs[0]
                          ? rows.length
                          : rows.filter((r) => r.状態 === t).length}
                    </span>
                  </button>
                ))}
              </nav>
              <label>
                <Search size={17} />
                <input
                  type="search"
                  aria-label="注文検索"
                  placeholder="注文番号・顧客・商品・地域"
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    reset();
                  }}
                />
              </label>
            </div>
            <div className="row head">
              <span>注文番号</span>
              <span>商品</span>
              <span>顧客名</span>
              <span>合計金額</span>
              <span>状態</span>
            </div>
            {!current ? (
              <div role="status" className="empty">
                読み込み中…
              </div>
            ) : current.error ? (
              <div role="alert" className="empty">
                {server} から取得できませんでした
                <button onClick={() => retry(refresh + 1)}>
                  <RefreshCw size={14} />
                  再試行
                </button>
              </div>
            ) : !visible.length ? (
              <div className="empty">
                条件に合う注文がありません
                <button
                  onClick={() => {
                    setText("");
                    setStatus(tabs[0]);
                    reset();
                  }}
                >
                  条件をクリア
                </button>
              </div>
            ) : (
              visible.map((o) => (
                <button
                  className="row item"
                  key={o.番号}
                  aria-pressed={order === o}
                  onClick={() => {
                    select(o.番号);
                    if (window.innerWidth <= 900)
                      detail.current?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <span className="id">{o.番号}</span>
                  <span className="product">
                    <span className={"thumb " + o.種類}>
                      <Sweet kind={o.種類} />
                    </span>
                    {o.商品}
                  </span>
                  <span className="customer">{o.顧客}</span>
                  <strong>{yen(o.数量 * o.単価)}</strong>
                  <Badge state={o.状態} />
                  <ChevronRight size={16} />
                </button>
              ))
            )}
            <div className="pager">
              <span>
                {filtered.length
                  ? page * size +
                    1 +
                    "–" +
                    (page * size + visible.length) +
                    " / " +
                    filtered.length +
                    " 件"
                  : "0 件"}
              </span>
              <div>
                <button
                  aria-label="前のページ"
                  disabled={!page}
                  onClick={() => setPage(page - 1)}
                >
                  <ChevronLeft size={16} />
                </button>
                {Array.from({ length: pages }, (_, i) => (
                  <button
                    key={i}
                    aria-current={page === i ? "page" : undefined}
                    onClick={() => setPage(i)}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  aria-label="次のページ"
                  disabled={page + 1 >= pages}
                  onClick={() => setPage(page + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </section>
          <aside ref={detail} className="panel">
            <div className="detailTitle">
              <h2>注文明細</h2>
              <span className="id">{order?.番号}</span>
            </div>
            {order ? (
              <>
                <div className={"picture " + order.種類}>
                  <Sweet kind={order.種類} large />
                </div>
                <div className="name">
                  <h2>{order.商品}</h2>
                  <Badge state={order.状態} />
                </div>
                <div className="line">
                  <span>ご注文者</span>
                  <b>{order.顧客} 様</b>
                </div>
                <div className="line">
                  <span>
                    <MapPin size={15} />
                    お届け先
                  </span>
                  {order.地域}
                </div>
                <div className="line">
                  <span>
                    <Clock3 size={15} />
                    受付時刻
                  </span>
                  {order.時刻}
                </div>
                <div className="line price">
                  <span>単価 × 数量</span>
                  {yen(order.単価)} × {order.数量} 個
                </div>
                <div className="line total">
                  <b>合計金額</b>
                  <strong>{yen(order.単価 * order.数量)}</strong>
                </div>
              </>
            ) : (
              <div className="empty">注文が選択されていません</div>
            )}
          </aside>
        </div>
        <footer>
          <span>
            DomainQL <em>/</em> React + domainql.tada
          </span>
          <a
            href={
              "https://github.com/wilf312/" +
              (server === "Kotlin" ? "domainql-kotlin" : "async-domainql")
            }
            target="_blank"
            rel="noreferrer"
          >
            {server === "Wasm" ? "Rust · WebAssembly" : server + " サーバー"}
            <ArrowUpRight size={14} />
          </a>
        </footer>
      </main>
      <dialog ref={dialog}>
        <div className="detailTitle">
          <h2>DomainQL クエリ</h2>
          <button aria-label="閉じる" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <div className="line">
          <code>{server === "Wasm" ? "Wasm execute()" : "POST /" + server.toLowerCase() + "/graphql"}</code>
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(query);
              copy(true);
            }}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            {copied ? "コピー済み" : "コピー"}
          </button>
        </div>
        <pre>{query}</pre>
        <h3>変数</h3>
        <pre>{JSON.stringify({ 検索: search }, null, 2)}</pre>
        <h3>レスポンス · {server}</h3>
        <pre>
          {current?.error ||
            (!current
              ? "読み込み中…"
              : JSON.stringify({ data: { 注文一覧: rows } }, null, 2))}
        </pre>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

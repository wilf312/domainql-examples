import { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity,
  Users,
  ShieldCheck,
  Search,
  ChevronRight,
  Calendar,
  Clock3,
  ShieldAlert,
  CheckCircle2,
  Code2,
  X,
  IdCard,
  Copy,
  Check,
} from "lucide-react";
import { list, detail, type User, type Detail, type Trace } from "./api";
import "./style.css";

const statuses = ["すべて", "確認済み", "要確認", "未確認"] as const;
type Filter = (typeof statuses)[number];
const date = (value: string | null) =>
  value ? value.replaceAll("-", "/") : "未登録";
function Status({ state }: { state: string }) {
  return (
    <span
      className={
        "status " +
        (state === "確認済み"
          ? "verified"
          : state === "要確認"
            ? "warning"
            : "neutral")
      }
    >
      <i />
      {state}
    </span>
  );
}
function Field({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="field">
      <dt>{label}</dt>
      <dd>{value ?? "未登録"}</dd>
    </div>
  );
}
function App() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("すべて");
  const [users, setUsers] = useState<User[]>([]);
  const [selected, setSelected] = useState("U-1001");
  const [current, setCurrent] = useState<Detail | null>(null);
  const [trace, setTrace] = useState<Trace>();
  const [listTrace, setListTrace] = useState<Trace>();
  const [busy, setBusy] = useState(true);
  const [detailBusy, setDetailBusy] = useState(true);
  const [error, setError] = useState("");
  const [detailError, setDetailError] = useState("");
  const [copied, setCopied] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const detailPanel = useRef<HTMLElement>(null);
  const [traceKind, setTraceKind] = useState<"detail" | "list">("detail");
  useEffect(() => {
    let active = true;
    setBusy(true);
    setError("");
    const timer = setTimeout(
      () =>
        list({ 検索: search.trim() })
          .then(({ data, trace }) => {
            if (!active) return;
            setUsers(data.利用者一覧);
            setListTrace(trace);
            setBusy(false);
          })
          .catch((e) => {
            if (active) {
              setError(String(e));
              setBusy(false);
            }
          }),
      search ? 160 : 0,
    );
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search]);
  const filtered =
    filter === "すべて"
      ? users
      : users.filter((u) => u.被保険者証.確認状態 === filter);
  useEffect(() => {
    if (!busy && !filtered.some((u) => u.利用者番号 === selected))
      setSelected(filtered[0]?.利用者番号 ?? "");
  }, [users, filter, busy, selected]);
  useEffect(() => {
    let active = true;
    setCurrent(null);
    setTrace(undefined);
    setDetailError("");
    if (!selected) {
      setDetailBusy(false);
      return;
    }
    setDetailBusy(true);
    detail({ 利用者番号: selected })
      .then(({ data, trace }) => {
        if (active) {
          setCurrent(data.利用者詳細);
          setTrace(trace);
          setDetailBusy(false);
        }
      })
      .catch((e) => {
        if (active) {
          setDetailError(String(e));
          setDetailBusy(false);
        }
      });
    return () => {
      active = false;
    };
  }, [selected]);
  const card = current?.被保険者証;
  const viewedTrace = traceKind === "detail" ? trace : listTrace;
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">
            <Activity size={25} />
          </span>
          <div>
            <strong>つむぎケア</strong>
            <small>利用者管理</small>
          </div>
        </div>
        <div className="side-label">管理メニュー</div>
        <div className="side-active">
          <Users size={20} />
          利用者一覧
          <ChevronRight size={16} />
        </div>
        <div className="side-footer">
          <span className="demo-dot" /> デモ環境
          <br />
          <small>架空データ · ブラウザ実行</small>
        </div>
      </aside>
      <main>
        <header className="topbar">
          <div className="crumb">
            利用者管理 <ChevronRight size={14} /> <b>利用者一覧</b>
          </div>
          <button
            className="tech"
            onClick={() => {
              setCopied(false);
              dialog.current?.showModal();
            }}
          >
            <Code2 size={17} /> DomainQL 実行ログ
          </button>
        </header>
        <div className="content">
          <div className="headline">
            <div>
              <h1>利用者一覧</h1>
              <p>利用者を選択して、登録済みの被保険者証情報を確認できます。</p>
            </div>
            <div className="wasm">
              <span className="demo-dot" /> Rust / Wasm
            </div>
          </div>
          <section className="summary" aria-label="確認状態">
            {[
              ["登録利用者", users.length, Users, "all"],
              [
                "確認済み",
                users.filter((u) => u.被保険者証.確認状態 === "確認済み")
                  .length,
                ShieldCheck,
                "good",
              ],
              [
                "確認が必要",
                users.filter((u) => u.被保険者証.確認状態 !== "確認済み")
                  .length,
                ShieldAlert,
                "attention",
              ],
            ].map(([label, count, Icon, klass]) => {
              const CardIcon = Icon as typeof Users;
              return (
                <div className={"metric " + klass} key={String(label)}>
                  <span className="metric-icon">
                    <CardIcon size={22} />
                  </span>
                  <div>
                    <p>{String(label)}</p>
                    <strong>
                      {String(count)}
                      <small> 人</small>
                    </strong>
                  </div>
                </div>
              );
            })}
          </section>
          <div className="grid">
            <section className="list-panel">
              <div className="list-header">
                <h2>
                  登録利用者 <span>{filtered.length}件</span>
                </h2>
                <label className="search">
                  <Search size={17} />
                  <input
                    aria-label="利用者検索"
                    placeholder="氏名、フリガナ、利用者番号"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  {search && (
                    <button
                      aria-label="検索をクリア"
                      onClick={() => setSearch("")}
                    >
                      <X size={15} />
                    </button>
                  )}
                </label>
              </div>
              <div className="filters">
                {statuses.map((status) => (
                  <button
                    key={status}
                    aria-pressed={filter === status}
                    onClick={() => setFilter(status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
              <div className="colhead">
                <span>利用者</span>
                <span>最終利用日</span>
                <span>確認状態</span>
                <span />
              </div>
              {busy ? (
                <div className="empty">読み込み中…</div>
              ) : error ? (
                <div role="alert" className="empty">
                  {error}
                </div>
              ) : filtered.length === 0 ? (
                <div className="empty">該当する利用者がいません</div>
              ) : (
                filtered.map((user) => (
                  <button
                    className="user-row"
                    key={user.利用者番号}
                    aria-pressed={selected === user.利用者番号}
                    onClick={() => {
                      setSelected(user.利用者番号);
                      if (window.innerWidth <= 900)
                        detailPanel.current?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        });
                    }}
                  >
                    <span className="person">
                      <span className="avatar">{user.氏名.slice(0, 1)}</span>
                      <span>
                        <strong>{user.氏名}</strong>
                        <small>
                          {user.利用者番号} · {date(user.生年月日)}
                        </small>
                      </span>
                    </span>
                    <span className="last">{date(user.最終利用日)}</span>
                    <Status state={user.被保険者証.確認状態} />
                    <ChevronRight size={16} />
                  </button>
                ))
              )}
            </section>
            <section
              ref={detailPanel}
              className="detail-panel"
              aria-label="利用者詳細"
            >
              <div className="detail-heading">
                <h2>
                  <IdCard size={20} />
                  被保険者証
                </h2>
                {current && <Status state={current.被保険者証.確認状態} />}
              </div>
              {detailBusy ? (
                <div className="empty">情報を取得中…</div>
              ) : detailError ? (
                <div className="empty" role="alert">
                  {detailError}
                </div>
              ) : current && card ? (
                <>
                  <div className="identity">
                    <div className="avatar big">{current.氏名.slice(0, 1)}</div>
                    <div>
                      <small>{current.フリガナ}</small>
                      <h3>
                        {current.氏名}
                        <small> 様</small>
                      </h3>
                      <p>
                        {current.利用者番号}　生年月日 {date(current.生年月日)}
                      </p>
                    </div>
                  </div>
                  <div className="insurance-card">
                    <div className="card-header">
                      <ShieldCheck size={19} />
                      <span>被保険者証情報</span>
                      <span className="card-demo">SAMPLE</span>
                    </div>
                    <p>保険者名称</p>
                    <h3>{card.保険者名称}</h3>
                    <dl>
                      <Field label="保険者番号" value={card.保険者番号} />
                      <Field label="区分" value={card.区分} />
                      <Field label="記号" value={card.記号} />
                      <Field label="番号" value={card.番号} />
                      <Field label="枝番" value={card.枝番} />
                    </dl>
                  </div>
                  <h3 className="section-title">
                    <Calendar size={17} />
                    資格情報
                  </h3>
                  <dl className="details">
                    <Field label="資格取得日" value={date(card.資格取得日)} />
                    <Field label="有効期限" value={date(card.有効期限)} />
                  </dl>
                  <h3 className="section-title">
                    <Clock3 size={17} />
                    確認履歴
                  </h3>
                  <dl className="details">
                    <Field label="最終確認日" value={date(card.確認日)} />
                    <Field label="確認方法" value={card.確認方法} />
                  </dl>
                  <div
                    className={
                      "notice " +
                      (card.確認状態 === "確認済み" ? "ok" : "check")
                    }
                  >
                    {card.確認状態 === "確認済み" ? (
                      <CheckCircle2 size={19} />
                    ) : (
                      <ShieldAlert size={19} />
                    )}
                    <div>
                      <strong>
                        {card.確認状態 === "確認済み"
                          ? "確認記録あり"
                          : "確認記録を確認してください"}
                      </strong>
                      <p>表示内容は架空のサンプル資格情報です。</p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="empty">一覧から利用者を選択してください。</div>
              )}
            </section>
          </div>
          <footer>
            架空の利用者・保険情報を使用したデモです。
            <span>DomainQL · React · WebAssembly</span>
          </footer>
        </div>
      </main>
      <dialog ref={dialog}>
        <div className="dialog-title">
          <h2>DomainQL 実行ログ</h2>
          <button aria-label="閉じる" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <div className="trace-tabs">
          <button
            aria-pressed={traceKind === "list"}
            onClick={() => setTraceKind("list")}
          >
            一覧検索
          </button>
          <button
            aria-pressed={traceKind === "detail"}
            onClick={() => setTraceKind("detail")}
          >
            被保険者証詳細
          </button>
        </div>
        {viewedTrace ? (
          <>
            <p className="trace-meta">
              Wasm execute() · {viewedTrace.durationMs.toFixed(2)} ms
            </p>
            <div className="dialog-title">
              <h3>クエリ</h3>
              <button
                onClick={() =>
                  navigator.clipboard
                    .writeText(viewedTrace.query)
                    .then(() => setCopied(true))
                }
              >
                {copied ? <Check size={16} /> : <Copy size={16} />} コピー
              </button>
            </div>
            <pre>{viewedTrace.query}</pre>
            <h3>変数</h3>
            <pre>{JSON.stringify(viewedTrace.variables, null, 2)}</pre>
            <h3>レスポンス</h3>
            <pre>{JSON.stringify(viewedTrace.response, null, 2)}</pre>
          </>
        ) : (
          <p>実行結果がありません</p>
        )}
      </dialog>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);

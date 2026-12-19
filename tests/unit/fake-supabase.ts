/** 테스트용: supabase-js 쿼리 빌더 중 supabase-store.ts 가 쓰는 부분만 메모리로 흉내 낸다 */
type Row = Record<string, unknown>;
type Result = { data: unknown; error: Error | null };

export class FakeSupabase {
  tables: Record<string, Row[]> = { attempts: [], node_progress: [] };
  private nextId = 1;
  failOn: string | null = null;
  /** 이 열이 들어간 upsert 는 "열 없음" 오류 (마이그레이션 전 DB 흉내) */
  missingColumn: string | null = null;

  from(table: string) {
    return new Query(this, table);
  }

  insertRow(table: string, row: Row) {
    (this.tables[table] ??= []).push(table === "attempts" ? { id: this.nextId++, ...row } : row);
  }
}

class Query implements PromiseLike<Result> {
  private filters: [string, unknown][] = [];
  private ranges: [string, unknown][] = [];
  private op: "select" | "insert" | "upsert" | "update" = "select";
  private payload: Row | Row[] | null = null;
  private orderBy: { col: string; asc: boolean } | null = null;
  private lim: number | null = null;
  private prefixes: [string, string][] = [];
  private window: [number, number] | null = null;
  private single = false;
  private defaultToNull = true;

  constructor(
    private db: FakeSupabase,
    private table: string,
  ) {}

  select() {
    return this;
  }
  insert(row: Row) {
    this.op = "insert";
    this.payload = row;
    return this;
  }
  private conflict = ["child_id", "node_id"];
  upsert(rows: Row | Row[], opts?: { onConflict?: string; defaultToNull?: boolean }) {
    if (opts?.onConflict) this.conflict = opts.onConflict.split(",");
    this.defaultToNull = opts?.defaultToNull ?? true;
    this.op = "upsert";
    this.payload = rows;
    return this;
  }
  update(patch: Row) {
    this.op = "update";
    this.payload = patch;
    return this;
  }
  eq(col: string, val: unknown) {
    this.filters.push([col, val]);
    return this;
  }
  gte(col: string, val: unknown) {
    this.ranges.push([col, val]);
    return this;
  }
  order(col: string, opts: { ascending: boolean } = { ascending: true }) {
    this.orderBy = { col, asc: opts.ascending };
    return this;
  }
  /** "en.%" 처럼 끝이 % 인 앞부분 맞추기만 흉내 낸다 */
  like(col: string, pattern: string) {
    this.prefixes.push([col, pattern.replace(/%$/, "")]);
    return this;
  }
  range(from: number, to: number) {
    this.window = [from, to];
    return this;
  }
  limit(n: number) {
    this.lim = n;
    return this;
  }
  maybeSingle() {
    this.single = true;
    return this;
  }

  private run(): Result {
    if (this.db.failOn === `${this.op}:${this.table}`) return { data: null, error: new Error("fail") };
    const rows = (this.db.tables[this.table] ??= []);
    const match = (r: Row) =>
      this.filters.every(([c, v]) => r[c] === v) && this.ranges.every(([c, v]) => String(r[c]) >= String(v)) && this.prefixes.every(([c, v]) => String(r[c]).startsWith(v));
    if (this.op === "insert") {
      this.db.insertRow(this.table, this.payload as Row);
      return { data: null, error: null };
    }
    if (this.op === "upsert") {
      const col = this.db.missingColumn;
      if (col && ([this.payload].flat() as Row[]).some((r) => col in r)) return { data: null, error: new Error(`Could not find the '${col}' column of 'node_progress'`) };
      let payload = [this.payload].flat() as Row[];
      // 실제 PostgREST 처럼: 여러 행 upsert 에서 어떤 행에 없는 열은 defaultToNull(기본 true)이면 null 로 채운다
      if (this.defaultToNull && payload.length > 1) {
        const keys = [...new Set(payload.flatMap((r) => Object.keys(r)))];
        payload = payload.map((r) => Object.fromEntries(keys.map((k) => [k, k in r ? r[k] : null])));
      }
      if (this.table === "node_progress" && payload.some((r) => "gifted_tier" in r && r.gifted_tier === null))
        return { data: null, error: new Error('null value in column "gifted_tier" of relation "node_progress" violates not-null constraint') };
      for (const row of payload) {
        const i = rows.findIndex((r) => this.conflict.every((c) => r[c] === row[c]));
        if (i >= 0) rows[i] = row;
        else rows.push(row);
      }
      return { data: null, error: null };
    }
    if (this.op === "update") {
      for (const r of rows.filter(match)) Object.assign(r, this.payload);
      return { data: null, error: null };
    }
    let out = rows.filter(match);
    if (this.orderBy) {
      const { col, asc } = this.orderBy;
      out = [...out].sort((a, b) => (String(a[col]) < String(b[col]) ? -1 : 1) * (asc ? 1 : -1));
    }
    if (this.lim !== null) out = out.slice(0, this.lim);
    if (this.window) out = out.slice(this.window[0], this.window[1] + 1);
    return { data: this.single ? (out[0] ?? null) : out, error: null };
  }

  then<A = Result, B = never>(ok?: ((v: Result) => A | PromiseLike<A>) | null, fail?: ((e: unknown) => B | PromiseLike<B>) | null) {
    return Promise.resolve(this.run()).then(ok, fail);
  }
}

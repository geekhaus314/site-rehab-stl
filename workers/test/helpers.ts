type LeadRow = Record<string, unknown>;

export class MemoryD1 {
  leads: LeadRow[] = [];
  limits = new Map<string, { count: number; window_start: number }>();

  prepare(sql: string) {
    const statement = sql.replace(/\s+/g, " ").trim();
    return {
      bind: (...args: unknown[]) => ({
        run: async () => this.run(statement, args),
        all: async () => this.all(statement, args),
        first: async () => this.first(statement, args),
      }),
    };
  }

  private async run(sql: string, args: unknown[]) {
    if (sql.startsWith("INSERT INTO leads")) {
      this.leads.unshift({
        id: args[0],
        name: args[1],
        email: args[2],
        website: args[3],
        notes: args[4],
        status: "new",
        client_findings: args[5],
        deep_findings: args[6],
        score: args[7],
        source: "hybrid-audit",
        ip_hash: args[8],
        created_at: new Date().toISOString(),
      });
      return { success: true, meta: { changes: 1 } };
    }
    if (sql.startsWith("INSERT INTO rate_limits")) {
      this.limits.set(String(args[0]), { count: 1, window_start: Number(args[1]) });
      return { success: true, meta: { changes: 1 } };
    }
    if (sql.startsWith("UPDATE rate_limits SET count = count + 1")) {
      const current = this.limits.get(String(args[0]));
      if (current) current.count += 1;
      return { success: true, meta: { changes: current ? 1 : 0 } };
    }
    if (sql.startsWith("UPDATE leads SET status")) {
      const lead = this.leads.find((row) => row.id === args[1]);
      if (!lead) return { success: true, meta: { changes: 0 } };
      lead.status = args[0];
      return { success: true, meta: { changes: 1 } };
    }
    throw new Error(`Unhandled run SQL: ${sql}`);
  }

  private async all(sql: string, args: unknown[]) {
    if (sql.startsWith("SELECT id, created_at")) {
      const limit = Number(args[0] ?? 100);
      return { results: this.leads.slice(0, limit) };
    }
    throw new Error(`Unhandled all SQL: ${sql}`);
  }

  private async first(sql: string, args: unknown[]) {
    if (sql.startsWith("SELECT count, window_start FROM rate_limits")) {
      return this.limits.get(String(args[0])) ?? null;
    }
    if (sql.startsWith("SELECT id, created_at") && sql.includes("WHERE id = ?")) {
      return this.leads.find((row) => row.id === args[0]) ?? null;
    }
    throw new Error(`Unhandled first SQL: ${sql}`);
  }
}

export function makeEnv(overrides: Record<string, unknown> = {}) {
  return {
    DB: new MemoryD1() as unknown as D1Database,
    ADMIN_API_SECRET: "test-admin-secret",
    PUBLIC_ORIGINS: "https://webrehabstl.com,https://webrehabstl.info,http://localhost:4321",
    ADMIN_ORIGINS: "https://admin.webrehabstl.com,http://localhost:4322",
    NOTIFY_EMAIL: "hello@webrehabstl.com",
    FROM_EMAIL: "Web Rehab STL <hello@webrehabstl.com>",
    RATE_LIMIT_MAX: "5",
    RATE_LIMIT_WINDOW_SEC: "3600",
    ...overrides,
  };
}

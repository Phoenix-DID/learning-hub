/**
 * IN-MEMORY MOCK DATABASE — no Postgres needed.
 * Swap lib/db/src/index.ts to point here for local demo use.
 */

// ── Types ────────────────────────────────────────────────────────────────────

export type User = {
  id: number; email: string; name: string; passwordHash: string;
  role: "admin" | "lecturer" | "student"; isActive: boolean; createdAt: Date;
};
export type Course = {
  id: number; title: string; code: string; description: string;
  lecturerId: number; createdAt: Date;
};
export type Enrollment = {
  id: number; studentId: number; courseId: number; enrolledAt: Date;
};
export type Material = {
  id: number; courseId: number; title: string; fileUrl: string;
  fileType: string; createdAt: Date;
};
export type Assignment = {
  id: number; courseId: number; title: string; description: string;
  dueDate: Date; createdAt: Date;
};
export type Submission = {
  id: number; assignmentId: number; studentId: number; fileUrl: string;
  submittedAt: Date; grade: string | null; feedback: string | null;
  gradedAt: Date | null;
};
export type Result = {
  id: number; courseId: number; studentId: number; score: string;
  grade: string; createdAt: Date;
};
export type Announcement = {
  id: number; title: string; content: string; courseId: number | null;
  createdBy: number; createdAt: Date;
};

// ── Seed data ────────────────────────────────────────────────────────────────

// Pre-hashed passwords (bcrypt, cost 10):
// admin123  -> $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy
// lecturer123 -> $2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
// student123  -> $2a$10$TwoDifferentHashesForDemo111111111111111111111111111111
const ADMIN_HASH = "$2b$10$T.cW.2UiHdrIkh1Hr2QfD.d4bTt6gRj4lSXW20tuqWAQKK5pP46Rm";
const LECTURER_HASH = "$2b$10$EgHE2wu7Rb7/A/hvIhDBh.MdDa2J00xudatjgdsTK9lVIbGU94YXy";
const STUDENT_HASH = "$2b$10$0F0t1NWsaLyh0LgkhwHX7OoIyP3kFUmaVA0T3u4hfDetiTuNWuywG";

const d = (offset = 0) => new Date(Date.now() - offset * 86_400_000);

export const users: User[] = [
  { id: 1, email: "admin@bhu.edu", name: "Admin User", passwordHash: ADMIN_HASH, role: "admin", isActive: true, createdAt: d(90) },
  { id: 2, email: "dr.smith@bhu.edu", name: "Dr. John Smith", passwordHash: LECTURER_HASH, role: "lecturer", isActive: true, createdAt: d(80) },
  { id: 3, email: "dr.jones@bhu.edu", name: "Dr. Sarah Jones", passwordHash: LECTURER_HASH, role: "lecturer", isActive: true, createdAt: d(75) },
  { id: 4, email: "alice@student.bhu.edu", name: "Alice Johnson", passwordHash: STUDENT_HASH, role: "student", isActive: true, createdAt: d(60) },
  { id: 5, email: "bob@student.bhu.edu", name: "Bob Williams", passwordHash: STUDENT_HASH, role: "student", isActive: true, createdAt: d(55) },
  { id: 6, email: "carol@student.bhu.edu", name: "Carol Davis", passwordHash: STUDENT_HASH, role: "student", isActive: true, createdAt: d(50) },
  { id: 7, email: "david@student.bhu.edu", name: "David Brown", passwordHash: STUDENT_HASH, role: "student", isActive: false, createdAt: d(45) },
];

export const courses: Course[] = [
  { id: 1, title: "Introduction to Computer Science", code: "CS101", description: "Fundamentals of computing, algorithms, and programming.", lecturerId: 2, createdAt: d(70) },
  { id: 2, title: "Data Structures & Algorithms", code: "CS201", description: "Arrays, linked lists, trees, graphs, and complexity analysis.", lecturerId: 2, createdAt: d(65) },
  { id: 3, title: "Calculus I", code: "MTH101", description: "Limits, derivatives, and integrals.", lecturerId: 3, createdAt: d(60) },
  { id: 4, title: "Linear Algebra", code: "MTH201", description: "Vectors, matrices, and linear transformations.", lecturerId: 3, createdAt: d(55) },
];

export const enrollments: Enrollment[] = [
  { id: 1, studentId: 4, courseId: 1, enrolledAt: d(58) },
  { id: 2, studentId: 4, courseId: 3, enrolledAt: d(57) },
  { id: 3, studentId: 5, courseId: 1, enrolledAt: d(56) },
  { id: 4, studentId: 5, courseId: 2, enrolledAt: d(55) },
  { id: 5, studentId: 6, courseId: 3, enrolledAt: d(54) },
  { id: 6, studentId: 6, courseId: 4, enrolledAt: d(53) },
  { id: 7, studentId: 7, courseId: 2, enrolledAt: d(52) },
];

export const materials: Material[] = [
  { id: 1, courseId: 1, title: "Week 1 Slides", fileUrl: "/demo/cs101-week1.pdf", fileType: "pdf", createdAt: d(60) },
  { id: 2, courseId: 1, title: "Week 2 Slides", fileUrl: "/demo/cs101-week2.pdf", fileType: "pdf", createdAt: d(53) },
  { id: 3, courseId: 2, title: "DSA Lecture Notes", fileUrl: "/demo/cs201-notes.pdf", fileType: "pdf", createdAt: d(50) },
  { id: 4, courseId: 3, title: "Calculus Cheat Sheet", fileUrl: "/demo/mth101-cheatsheet.pdf", fileType: "pdf", createdAt: d(45) },
];

export const assignments: Assignment[] = [
  { id: 1, courseId: 1, title: "Hello World Program", description: "Write a hello world in Python.", dueDate: d(-7), createdAt: d(50) },
  { id: 2, courseId: 1, title: "Sorting Algorithms", description: "Implement bubble sort and merge sort.", dueDate: d(-2), createdAt: d(40) },
  { id: 3, courseId: 2, title: "Linked List Implementation", description: "Build a singly linked list.", dueDate: d(5), createdAt: d(35) },
  { id: 4, courseId: 3, title: "Derivatives Worksheet", description: "Solve 20 derivative problems.", dueDate: d(3), createdAt: d(30) },
];

export const submissions: Submission[] = [
  { id: 1, assignmentId: 1, studentId: 4, fileUrl: "/demo/sub1.py", submittedAt: d(10), grade: "A", feedback: "Excellent work!", gradedAt: d(8) },
  { id: 2, assignmentId: 1, studentId: 5, fileUrl: "/demo/sub2.py", submittedAt: d(9), grade: "B+", feedback: "Good job.", gradedAt: d(7) },
  { id: 3, assignmentId: 2, studentId: 4, fileUrl: "/demo/sub3.py", submittedAt: d(3), grade: null, feedback: null, gradedAt: null },
  { id: 4, assignmentId: 4, studentId: 6, fileUrl: "/demo/sub4.pdf", submittedAt: d(2), grade: null, feedback: null, gradedAt: null },
];

export const results: Result[] = [
  { id: 1, courseId: 1, studentId: 4, score: "88.50", grade: "A", createdAt: d(20) },
  { id: 2, courseId: 3, studentId: 4, score: "75.00", grade: "B", createdAt: d(18) },
  { id: 3, courseId: 1, studentId: 5, score: "92.00", grade: "A+", createdAt: d(19) },
  { id: 4, courseId: 2, studentId: 5, score: "68.00", grade: "C+", createdAt: d(17) },
  { id: 5, courseId: 3, studentId: 6, score: "81.00", grade: "A-", createdAt: d(16) },
];

export const announcements: Announcement[] = [
  { id: 1, title: "Welcome to Semester 2!", content: "Welcome back students. Please check your course schedules.", courseId: null, createdBy: 1, createdAt: d(30) },
  { id: 2, title: "CS101 Lab Session", content: "Lab session moved to Room B12 this Friday.", courseId: 1, createdBy: 2, createdAt: d(10) },
  { id: 3, title: "MTH101 Quiz Next Week", content: "There will be a short quiz on derivatives next Monday.", courseId: 3, createdBy: 3, createdAt: d(5) },
];

// ── ID counters ───────────────────────────────────────────────────────────────

let nextId = {
  users: 8, courses: 5, enrollments: 8, materials: 5,
  assignments: 5, submissions: 5, results: 6, announcements: 4,
};

// ── Generic query helpers ─────────────────────────────────────────────────────

type Table = "users" | "courses" | "enrollments" | "materials" | "assignments" | "submissions" | "results" | "announcements";

const stores: Record<Table, any[]> = {
  users, courses, enrollments, materials, assignments, submissions, results, announcements,
};

function getStore<T>(table: any): T[] {
  const name = table?.[Symbol.for("drizzle:Name")] ?? table?._?.name ?? table?._.name;
  return stores[name as Table] as T[];
}

// ── Drizzle-compatible mock ───────────────────────────────────────────────────

class QueryBuilder<T> {
  private _store: T[];
  private _filters: ((row: T) => boolean)[] = [];
  private _updates: Partial<T> | null = null;
  private _insert: Partial<T> | null = null;
  private _isDelete = false;
  private _returning = false;
  private _table: any;

  constructor(store: T[], table: any) {
    this._store = store;
    this._table = table;
  }

  where(condition: any): this {
    if (condition?._filter) this._filters.push(condition._filter);
    return this;
  }

  set(updates: Partial<T>): this { this._updates = updates; return this; }
  values(data: Partial<T>): this { this._insert = data; return this; }
  returning(): this { this._returning = true; return this; }

  then(resolve: (v: T[]) => any, reject?: (e: any) => any): Promise<any> {
    return Promise.resolve(this._execute()).then(resolve, reject);
  }

  private _execute(): T[] {
    if (this._insert !== null) {
      const tableName = this._table?.[Symbol.for("drizzle:Name")] ?? this._table?._.name;
      const id = nextId[tableName as Table]++;
      const row = { id, createdAt: new Date(), enrolledAt: new Date(), submittedAt: new Date(), ...this._insert } as T;
      this._store.push(row);
      return [row];
    }
    const matched = this._filters.length
      ? this._store.filter(row => this._filters.every(f => f(row)))
      : [...this._store];
    if (this._isDelete) {
      const ids = new Set(matched.map((r: any) => r.id));
      const store = this._store as any[];
      for (let i = store.length - 1; i >= 0; i--) {
        if (ids.has(store[i].id)) store.splice(i, 1);
      }
      return [];
    }
    if (this._updates !== null) {
      matched.forEach(row => Object.assign(row as any, this._updates));
      return matched;
    }
    return matched;
  }

  // Support for .select().from().innerJoin()
  innerJoin(otherTable: any, condition: any): JoinBuilder<T> {
    return new JoinBuilder(this._store, otherTable, condition, this._filters);
  }
}

class JoinBuilder<T> {
  constructor(
    private _leftStore: T[],
    private _rightTable: any,
    private _condition: any,
    private _filters: ((row: any) => boolean)[],
  ) {}

  where(condition: any): this {
    if (condition?._filter) this._filters.push(condition._filter);
    return this;
  }

  then(resolve: (v: any[]) => any, reject?: (e: any) => any): Promise<any> {
    const tableName = this._rightTable?.[Symbol.for("drizzle:Name")] ?? this._rightTable?._.name;
    const rightStore: any[] = stores[tableName as Table] ?? [];
    const { leftCol, rightCol } = this._condition;
    const joined = this._leftStore.flatMap((left: any) => {
      return rightStore
        .filter(right => left[leftCol] === right[rightCol])
        .map(right => ({ ...left, ...right }));
    });
    const filtered = this._filters.length
      ? joined.filter(row => this._filters.every(f => f(row)))
      : joined;
    return Promise.resolve(filtered).then(resolve, reject);
  }
}

// ── eq / and / isNull helpers ─────────────────────────────────────────────────

export function eq(col: any, val: any) {
  const colName = col?.name ?? col;
  return { _filter: (row: any) => row[colName] === val };
}

export function and(...conditions: any[]) {
  return { _filter: (row: any) => conditions.every(c => c._filter(row)) };
}

export function isNull(col: any) {
  const colName = col?.name ?? col;
  return { _filter: (row: any) => row[colName] == null };
}

export function inArray(col: any, vals: any[]) {
  const colName = col?.name ?? col;
  return { _filter: (row: any) => vals.includes(row[colName]) };
}

export function count() { return "__count__"; }
export function avg(col: any) { return `__avg__:${col?.name ?? col}`; }
export function sql(strings: TemplateStringsArray, ...vals: any[]) { return `__sql__`; }

// ── innerJoin condition builder ───────────────────────────────────────────────

export function joinOn(leftCol: any, rightCol: any) {
  return { leftCol: leftCol?.name ?? leftCol, rightCol: rightCol?.name ?? rightCol };
}

// ── Main db object ────────────────────────────────────────────────────────────

function makeSelectProxy(store: any[], table: any) {
  return {
    from: (t: any) => {
      const s = getStore<any>(t);
      const qb = new QueryBuilder(s, t);
      return qb;
    },
  };
}

export const db = {
  select(_cols?: any) {
    return {
      from(table: any) {
        const store = getStore<any>(table);
        const qb = new QueryBuilder(store, table);
        return qb;
      },
    };
  },
  insert(table: any) {
    const store = getStore<any>(table);
    return { values: (data: any) => new QueryBuilder(store, table).values(data) };
  },
  update(table: any) {
    const store = getStore<any>(table);
    return { set: (updates: any) => new QueryBuilder(store, table).set(updates) };
  },
  delete(table: any) {
    const store = getStore<any>(table);
    const qb = new QueryBuilder(store, table);
    (qb as any)._isDelete = true;
    return qb;
  },
};

// ── Table proxies (drizzle column name access) ────────────────────────────────

function makeTable(name: string, cols: string[]) {
  const t: any = { [Symbol.for("drizzle:Name")]: name, _: { name } };
  cols.forEach(c => { t[c] = { name: c }; });
  return t;
}

export const usersTable = makeTable("users", ["id", "email", "name", "passwordHash", "role", "isActive", "createdAt"]);
export const coursesTable = makeTable("courses", ["id", "title", "code", "description", "lecturerId", "createdAt"]);
export const enrollmentsTable = makeTable("enrollments", ["id", "studentId", "courseId", "enrolledAt"]);
export const materialsTable = makeTable("materials", ["id", "courseId", "title", "fileUrl", "fileType", "createdAt"]);
export const assignmentsTable = makeTable("assignments", ["id", "courseId", "title", "description", "dueDate", "createdAt"]);
export const submissionsTable = makeTable("submissions", ["id", "assignmentId", "studentId", "fileUrl", "submittedAt", "grade", "feedback", "gradedAt"]);
export const resultsTable = makeTable("results", ["id", "courseId", "studentId", "score", "grade", "createdAt"]);
export const announcementsTable = makeTable("announcements", ["id", "title", "content", "courseId", "createdBy", "createdAt"]);

export const pool = { end: () => Promise.resolve() };

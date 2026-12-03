const BASE = "http://localhost:3000";

export async function apiFetch<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem("bhu_token");
  const res = await fetch(`${BASE}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => "");
    throw new Error(`${res.status} ${res.statusText} ${msg}`.trim());
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export interface GradeResult { score: number; letter: string; points: number; passed: boolean; }

export function nigerianGrade(percent: number): GradeResult {
  const p = Math.max(0, Math.min(100, percent));
  if (p >= 70) return { score: p, letter: "A", points: 5, passed: true };
  if (p >= 60) return { score: p, letter: "B", points: 4, passed: true };
  if (p >= 50) return { score: p, letter: "C", points: 3, passed: true };
  if (p >= 45) return { score: p, letter: "D", points: 2, passed: true };
  if (p >= 40) return { score: p, letter: "E", points: 1, passed: true };
  return { score: p, letter: "F", points: 0, passed: false };
}

export const NIGERIAN_GRADING = [
  { range: "70 - 100", letter: "A", points: 5 },
  { range: "60 - 69", letter: "B", points: 4 },
  { range: "50 - 59", letter: "C", points: 3 },
  { range: "45 - 49", letter: "D", points: 2 },
  { range: "40 - 44", letter: "E", points: 1 },
  { range: "0 - 39", letter: "F", points: 0 },
];

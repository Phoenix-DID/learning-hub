/**
 * Nigerian University Grading System (5-point scale).
 *
 * Marks -> Letter -> Grade Point (common Nigerian university standard):
 *   70 - 100 : A : 5
 *   60 - 69  : B : 4
 *   50 - 59  : C : 3
 *   45 - 49  : D : 2
 *   40 - 44  : E : 1
 *    0 - 39  : F : 0
 *
 * Pass mark = 40. CGPA = total quality points / total credit units (here we
 * use total score / total max as a course-weighted average when credits are
 * not tracked). Classification follows the standard Nigerian honours scale.
 */

export interface GradeResult {
  score: number;      // percentage 0-100
  letter: string;     // A/B/C/D/E/F
  points: number;     // 5/4/3/2/1/0
  passed: boolean;    // score >= 40
}

export function percentage(score: number, maxScore: number): number {
  if (!isFinite(score) || !isFinite(maxScore) || maxScore <= 0) return 0;
  return Math.max(0, Math.min(100, (score / maxScore) * 100));
}

export function nigerianGrade(percent: number): GradeResult {
  const p = Math.max(0, Math.min(100, percent));
  if (p >= 70) return { score: p, letter: "A", points: 5, passed: true };
  if (p >= 60) return { score: p, letter: "B", points: 4, passed: true };
  if (p >= 50) return { score: p, letter: "C", points: 3, passed: true };
  if (p >= 45) return { score: p, letter: "D", points: 2, passed: true };
  if (p >= 40) return { score: p, letter: "E", points: 1, passed: true };
  return { score: p, letter: "F", points: 0, passed: false };
}

export function gradeFor(score: number, maxScore: number): GradeResult {
  return nigerianGrade(percentage(score, maxScore));
}

export type Classification =
  | "First Class Honours"
  | "Second Class Upper"
  | "Second Class Lower"
  | "Third Class"
  | "Pass"
  | "Fail";

/** Nigerian honours classification from a CGPA on the 5-point scale. */
export function classifyCgpa(cgpa: number): Classification {
  if (cgpa >= 4.5) return "First Class Honours";
  if (cgpa >= 3.5) return "Second Class Upper";
  if (cgpa >= 2.5) return "Second Class Lower";
  if (cgpa >= 1.5) return "Third Class";
  if (cgpa >= 1.0) return "Pass";
  return "Fail";
}

export interface AssessmentScore {
  score: number;
  maxScore: number;
  weight?: number;   // relative weight; defaults to 1
}

/**
 * Cumulative progress across tests + assignments + exams.
 * Returns overall percentage, Nigerian letter grade, GPA (0-5), and counts.
 */
export function cumulativeProgress(items: AssessmentScore[]) {
  const valid = items.filter(i => isFinite(i.score) && isFinite(i.maxScore) && i.maxScore > 0);
  if (valid.length === 0) {
    return {
      count: 0,
      earned: 0,
      totalMax: 0,
      percent: 0,
      letter: "F" as string,
      points: 0,
      gpa: 0,
      passed: false,
      classification: classifyCgpa(0),
    };
  }

  // Weighted accumulation
  let weightedEarned = 0;
  let weightedMax = 0;
  let earned = 0;
  let totalMax = 0;
  for (const it of valid) {
    const w = it.weight && it.weight > 0 ? it.weight : 1;
    weightedEarned += it.score * w;
    weightedMax += it.maxScore * w;
    earned += it.score;
    totalMax += it.maxScore;
  }
  const percent = weightedMax > 0 ? Math.max(0, Math.min(100, (weightedEarned / weightedMax) * 100)) : 0;
  const g = nigerianGrade(percent);
  // GPA approximated per-item then averaged
  const perItemGpa = valid.reduce((sum, it) => sum + gradeFor(it.score, it.maxScore).points, 0) / valid.length;
  const cgpa = Math.round(perItemGpa * 100) / 100;

  return {
    count: valid.length,
    earned: Math.round(earned * 100) / 100,
    totalMax: Math.round(totalMax * 100) / 100,
    percent: Math.round(percent * 100) / 100,
    letter: g.letter,
    points: g.points,
    gpa: cgpa,
    passed: g.passed,
    classification: classifyCgpa(cgpa),
  };
}

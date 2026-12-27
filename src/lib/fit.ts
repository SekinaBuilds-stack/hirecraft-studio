export type Requirement = { rating: string; ratingAfter?: string };

const POINTS: Record<string, number> = { strong: 1, partial: 0.5 };

const points = (rating = "") => POINTS[rating.toLowerCase()] ?? 0;

export function fitScores(requirements: Requirement[]) {
  if (!requirements.length) return null;

  let now = 0;
  let potential = 0;
  for (const r of requirements) {
    now += points(r.rating);
    // Following the suggestions should never lower a score
    potential += Math.max(points(r.rating), points(r.ratingAfter ?? r.rating));
  }

  const percent = (total: number) => Math.round((total / requirements.length) * 100);
  return { now: percent(now), potential: percent(potential) };
}
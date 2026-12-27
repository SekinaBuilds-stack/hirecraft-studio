import type { Status } from "@/lib/types";

export const COLUMNS: Status[] = ["APPLIED", "INTERVIEW", "OFFER", "REJECTED"];

export const LABELS: Record<Status, string> = {
  WISHLIST: "Wishlist",
  APPLIED: "Applied",
  INTERVIEW: "Review in progress",
  OFFER: "Accepted",
  REJECTED: "Denied",
};

export const COLORS: Record<Status, string> = {
  WISHLIST: "border-slate-400",
  APPLIED: "border-indigo-500",
  INTERVIEW: "border-amber-400",
  OFFER: "border-emerald-500",
  REJECTED: "border-rose-500",
};
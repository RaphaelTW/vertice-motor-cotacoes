import type { Snapshot } from "../components/proposal";

export function proposalExpiresOn(snapshot: Snapshot) {
  const date = new Date(`${snapshot.input.data}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  date.setUTCDate(date.getUTCDate() + 7);
  return date.toISOString().slice(0, 10);
}

export function proposalExpired(snapshot: Snapshot, today: string) {
  const expiry = proposalExpiresOn(snapshot);
  return !expiry || expiry < today;
}

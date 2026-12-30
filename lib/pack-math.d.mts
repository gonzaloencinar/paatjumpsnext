export type RopeFamily = "segmentada" | "pvc";
type FamilyConfig = {
  collectionHandle: string;
  collectionId: string;
  tag: string;
  unitPrice: number;
  packs: Record<string, number>;
};
declare const config: {
  families: Record<RopeFamily, FamilyConfig>;
  mixPrice: number;
};
export default config;
export const MAX_TIER: number;
export const SAVINGS: Record<RopeFamily, number[]>;
export const MIX_SAVING: number;
export const MIX3_SAVING: number;
export function packSavingCents(s: number, p: number): number;

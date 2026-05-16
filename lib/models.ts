/** Single bowel movement log (local device only). */
export type PoopLog = {
  id: string;
  /** Unix timestamp (ms), device-local calendar used for streaks. */
  occurredAt: number;
  bristol: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  urgency: number | null;
  blood: boolean;
  mucus: boolean;
  flare: boolean;
  notes: string | null;
};

export type PoopLogInput = Omit<PoopLog, 'id'>;

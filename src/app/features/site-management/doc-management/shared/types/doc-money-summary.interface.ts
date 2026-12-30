/** Colour of one part of a money card: done (green), open (amber), info (blue), muted (grey). */
export enum EDocMoneyTone {
  DONE = 'done',
  OPEN = 'open',
  INFO = 'info',
  MUTED = 'muted',
}

/** One part of a money card's total, drawn as a slice of its bar. */
export interface IDocMoneyPart {
  label: string;
  value: number;
  tone: EDocMoneyTone;
  /** What the figure means, shown on hover. */
  hint?: string;
  /** How many documents are in this part, shown beside the amount. */
  count?: number;
}

/** A small figure under a money card's bar (e.g. GST in it, waiting approval). */
export interface IDocMoneyNote {
  label: string;
  value: number;
  /** A count instead of rupees. */
  isCount?: boolean;
}

/**
 * How much money a document tab holds and how far it has got: a total, a bar of its parts
 * (e.g. billed / still to bill) and a few notes.
 */
export interface IDocMoneyCard {
  id: string;
  title: string;
  icon: string;
  totalLabel: string;
  total: number;
  /** The slices of the bar, in order; their share is of their own sum. */
  parts: IDocMoneyPart[];
  notes?: IDocMoneyNote[];
}

/** A money card's part as drawn: its share of the bar in percent. */
export interface IDocMoneyPartView extends IDocMoneyPart {
  percent: number;
}

/** Label and colour classes of an offer status chip. */
export interface IOfferStatusMeta {
  label: string;
  tone: string;
}

/** "Joining date: 5 Jan 2027" */
export interface IOfferTermLine {
  label: string;
  value: string;
}

/** One salary row, per month and per year. */
export interface IOfferSalaryLine {
  label: string;
  monthly: string;
  annual: string;
}

/** What the candidate asked for. */
export interface IOfferCounterView {
  /** "Salary: ₹45,000 / month", "Joining date: 5 Jan 2027", "Notice period: 60 days" */
  asks: string[];
  message: string;
  at: string;
}

/** A step of the offer: "Counter-offer", the note, "by Asha · 10 Dec 2026, 3:00 pm". */
export interface IOfferEventLine {
  title: string;
  note: string | null;
  byLine: string;
  /** What HR changed, one line each: "Joining date: 18 Dec 2026 → 5 Jan 2027". */
  changes: string[];
}

/** One offer version, ready to show. */
export interface IOfferView {
  id: string;
  version: number;
  status: string;
  statusMeta: IOfferStatusMeta;
  isExpired: boolean;
  designation: string;
  terms: IOfferTermLine[];
  earnings: IOfferSalaryLine[];
  gross: IOfferSalaryLine;
  deductions: IOfferSalaryLine[];
  takeHome: IOfferSalaryLine;
  employer: IOfferSalaryLine[];
  ctc: IOfferSalaryLine;
  /** "₹5,40,000 a year" */
  ctcHeadline: string;
  otherTerms: string | null;
  counter: IOfferCounterView | null;
  /** "Sent by Asha Verma · 10 Dec 2026, 3:00 pm" */
  sentLine: string;
  joiningOn: string;
  validUntil: string;
  events: IOfferEventLine[];
}

/** The "ask for changes" popup on My applications. */
export interface ICareerOfferCounterForm {
  expectedGross: number | null;
  joiningDate: Date | null;
  noticePeriodDays: number | null;
  message: string | null;
  [key: string]: unknown;
}

/** The "decline" popup on My applications. */
export interface ICareerOfferDeclineForm {
  reason: string | null;
  [key: string]: unknown;
}

/** What the salary breakup drawer shows. */
export interface ICareerOfferBreakupDrawerData {
  offer: IOfferView;
}

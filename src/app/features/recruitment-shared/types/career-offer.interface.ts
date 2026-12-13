/** Label and colour classes of an offer status chip. */
export interface IOfferStatusMeta {
  label: string;
  tone: string;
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

/** One offer version, ready to show. */
export interface IOfferView {
  id: string;
  version: number;
  designation: string;
  earnings: IOfferSalaryLine[];
  gross: IOfferSalaryLine;
  deductions: IOfferSalaryLine[];
  takeHome: IOfferSalaryLine;
  employer: IOfferSalaryLine[];
  ctc: IOfferSalaryLine;
  /** "₹5,40,000 a year" */
  ctcHeadline: string;
  counter: IOfferCounterView | null;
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

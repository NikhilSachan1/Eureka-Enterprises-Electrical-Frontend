/** Option letters, as in the CSV and on screen. */
export enum EMcqOptionLetter {
  A = 'A',
  B = 'B',
  C = 'C',
  D = 'D',
}

/** One correct option, or several ("select all that apply"). Same values as the API. */
export enum EMcqAnswerType {
  SINGLE = 'SINGLE',
  MULTIPLE = 'MULTIPLE',
}

/** The active filter's values (query strings). */
export enum EMcqActiveFilter {
  ACTIVE = 'true',
  INACTIVE = 'false',
}

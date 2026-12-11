/** One step of the joining letter, in words. */
export interface IJoiningEventLine {
  title: string;
  note: string | null;
  byLine: string;
}

/** The joining letter card on the candidate's offer page. */
export interface ICareerJoiningView {
  statusLabel: string;
  /** Pill classes. */
  statusTone: string;
  refNumber: string;
  issuedOn: string;
  joiningOn: string;
  acceptedOn: string | null;
  employeeId: string | null;
  /** "This letter replaces the earlier one…" after a change of terms. */
  reissueNote: string | null;
  canAccept: boolean;
  events: IJoiningEventLine[];
}

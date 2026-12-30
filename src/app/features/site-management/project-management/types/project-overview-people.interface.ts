/** Who a project's people list holds. */
export type TProjectOverviewPeopleKind = 'contractors' | 'vendors' | 'team';

/** Whether an employee is on the site now or was allocated to it before. */
export type TProjectOverviewAllocation = 'current' | 'previous';

/** One contractor, vendor or employee of a project. */
export interface IProjectOverviewPerson {
  name: string;
  sub: string | null;
  avatar: string;
  /** Employees only: on the site now, or before. */
  allocation?: TProjectOverviewAllocation;
  /** Employees only: when they were on the site ("Since 2 Jan 2026", "2 Jan – 5 Mar 2026"). */
  period?: string | null;
  /** Extra lines: phone, email, GSTIN; a line with `href` is a link. */
  meta?: IProjectOverviewPersonMeta[];
}

/** One extra line of a person in the overview. */
export interface IProjectOverviewPersonMeta {
  icon: string;
  text: string;
  href?: string | null;
}

/** Contractor / vendor as the overview API sends it (the schema keeps only id and name). */
export interface IProjectOverviewParty {
  name?: string | null;
  city?: string | null;
  state?: string | null;
  email?: string | null;
  contactNumber?: string | null;
  gstNumber?: string | null;
}

/** A project's people list, as the overview shows it. */
export interface IProjectOverviewPeopleList {
  kind: TProjectOverviewPeopleKind;
  title: string;
  icon: string;
  tone: 'contractor' | 'vendor' | 'team';
  empty: string;
  items: IProjectOverviewPerson[];
}

/** Employee allocation as the overview API sends it (the schema keeps only the user id). */
export interface IProjectOverviewAllocatedEmployee {
  userId?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  employeeId?: string | null;
  role?: string | null;
  allocatedAt?: string | null;
  deallocatedAt?: string | null;
}

/** Where today falls in a project's schedule. */
export interface IProjectOverviewSchedule {
  percent: number;
  label: string;
  overdue: boolean;
}

/** One labelled fact of the project in the overview header (Company, Site manager, …). */
export interface IProjectOverviewFact {
  key: string;
  label: string;
  icon: string;
  value: string;
  hint?: string | null;
  /** Makes the value a link, e.g. `tel:` for the manager's number. */
  href?: string | null;
}

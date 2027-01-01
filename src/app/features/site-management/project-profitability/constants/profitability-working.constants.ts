import { TProfitabilityWorkingStatus } from '../types/project-profitability.interface';

/** Chip text for each row of a statement line's working. */
export const PROFITABILITY_WORKING_STATUS_LABEL: Record<
  TProfitabilityWorkingStatus,
  string
> = {
  in: 'Counted',
  out: 'Left out',
  info: 'For reference',
};

/** Rows listed per item (invoice, vendor, employee) before folding the rest into one row. */
export const PROFITABILITY_WORKING_LIST_MAX = 8;

/** Name of the statement's last line: the client's formula, every due counted. */
export const PROFITABILITY_DUES_LABEL = 'Position after all dues';

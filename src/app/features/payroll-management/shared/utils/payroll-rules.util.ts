import { IPayrollRules } from '@features/payroll-management/types/payroll.dto';
import { ISalarySplitSlabRow } from '@features/payroll-management/types/payroll.interface';

const rupees = (value: number): string => `₹${value.toLocaleString('en-IN')}`;

/** Gross range of each salary split slab ("Up to ₹30,000", "Above ₹30,000"). */
export function buildSplitSlabRows(
  slabs: IPayrollRules['salarySplit']['slabs']
): ISalarySplitSlabRow[] {
  return slabs.map((slab, i) => {
    const previous = i > 0 ? slabs[i - 1].upTo : null;
    let label: string;
    if (slab.upTo === null) {
      label = previous === null ? 'Any gross' : `Above ${rupees(previous)}`;
    } else {
      label =
        previous === null
          ? `Up to ${rupees(slab.upTo)}`
          : `${rupees(previous + 1)} – ${rupees(slab.upTo)}`;
    }
    return {
      label,
      basicPercent: slab.basicPercent,
      hraPercent: slab.hraPercent,
      specialAllowancePercent: slab.specialAllowancePercent,
    };
  });
}

/**
 * What the previous version said for each value this version changed, keyed by path
 * ("pf.employeeRate", "salarySplit"), so the page can show "was 12%".
 */
export function describeRuleChanges(
  previous: IPayrollRules | null,
  current: IPayrollRules
): Record<string, string> {
  if (!previous) {
    return {};
  }
  const changes: Record<string, string> = {};
  const compare = (
    path: string,
    before: number | boolean,
    after: number | boolean,
    format: (v: number) => string
  ): void => {
    if (before === after) {
      return;
    }
    if (typeof before === 'boolean') {
      changes[path] = before ? 'enabled' : 'disabled';
    } else {
      changes[path] = format(before);
    }
  };
  const percent = (v: number): string => `${v}%`;

  compare('pf.enabled', previous.pf.enabled, current.pf.enabled, percent);
  compare(
    'pf.employeeRate',
    previous.pf.employeeRate,
    current.pf.employeeRate,
    percent
  );
  compare(
    'pf.employerEpfRate',
    previous.pf.employerEpfRate,
    current.pf.employerEpfRate,
    percent
  );
  compare(
    'pf.employerEpsRate',
    previous.pf.employerEpsRate,
    current.pf.employerEpsRate,
    percent
  );
  compare(
    'pf.wageCeiling',
    previous.pf.wageCeiling,
    current.pf.wageCeiling,
    rupees
  );
  compare(
    'pf.epsWageCeiling',
    previous.pf.epsWageCeiling,
    current.pf.epsWageCeiling,
    rupees
  );
  compare('esic.enabled', previous.esic.enabled, current.esic.enabled, percent);
  compare(
    'esic.employeeRate',
    previous.esic.employeeRate,
    current.esic.employeeRate,
    percent
  );
  compare(
    'esic.employerRate',
    previous.esic.employerRate,
    current.esic.employerRate,
    percent
  );
  compare(
    'esic.grossThreshold',
    previous.esic.grossThreshold,
    current.esic.grossThreshold,
    rupees
  );

  const slabsOf = (rules: IPayrollRules): string =>
    JSON.stringify(
      rules.salarySplit.slabs.map(s => [
        s.upTo,
        s.basicPercent,
        s.hraPercent,
        s.specialAllowancePercent,
      ])
    );
  if (slabsOf(previous) !== slabsOf(current)) {
    changes['salarySplit'] = 'changed';
  }
  return changes;
}

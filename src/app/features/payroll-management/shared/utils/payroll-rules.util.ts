import {
  IPayrollRules,
  IPayrollRulesVersion,
} from '@features/payroll-management/types/payroll.dto';
import {
  IPayrollRulesPreview,
  IPayrollRulesUiFormDto,
  IPayrollRulesVersionRow,
  ISalarySplitSlabRow,
} from '@features/payroll-management/types/payroll.interface';
import {
  calculateEarningsFromGross,
  employerPfRate,
  estimateSalary,
} from './salary-calculation.util';

type SplitSlab = IPayrollRules['salarySplit']['slabs'][number];

const rupees = (value: number): string => `₹${value.toLocaleString('en-IN')}`;

/** Gross range of each salary split slab ("Up to ₹30,000", "Above ₹30,000"). */
export function buildSplitSlabRows(slabs: SplitSlab[]): ISalarySplitSlabRow[] {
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
  const percent = (v: number): string => `${v}%`;
  const fields: [
    string,
    number | boolean,
    number | boolean,
    (v: number) => string,
  ][] = [
    ['pf.enabled', previous.pf.enabled, current.pf.enabled, percent],
    [
      'pf.employeeRate',
      previous.pf.employeeRate,
      current.pf.employeeRate,
      percent,
    ],
    [
      'pf.employerPfRate',
      employerPfRate(previous.pf),
      employerPfRate(current.pf),
      percent,
    ],
    ['pf.wageCeiling', previous.pf.wageCeiling, current.pf.wageCeiling, rupees],
    ['esic.enabled', previous.esic.enabled, current.esic.enabled, percent],
    [
      'esic.employeeRate',
      previous.esic.employeeRate,
      current.esic.employeeRate,
      percent,
    ],
    [
      'esic.employerRate',
      previous.esic.employerRate,
      current.esic.employerRate,
      percent,
    ],
    [
      'esic.grossThreshold',
      previous.esic.grossThreshold,
      current.esic.grossThreshold,
      rupees,
    ],
  ];
  fields.forEach(([path, before, after, format]) => {
    if (before === after) {
      return;
    }
    if (typeof before === 'boolean') {
      changes[path] = before ? 'enabled' : 'disabled';
    } else {
      changes[path] = format(before);
    }
  });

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

/**
 * Slabs in gross order: those with an "up to" sorted by it, the one left empty (and above) last,
 * so they can be entered in any order.
 */
export function orderSplitSlabs<T extends SplitSlab>(slabs: T[]): T[] {
  const bounded = slabs
    .filter(slab => slab.upTo !== null)
    .sort((a, b) => (a.upTo as number) - (b.upTo as number));
  const open = slabs.filter(slab => slab.upTo === null);
  return [...bounded, ...open];
}

/** Problems the server would reject, for slabs already in gross order. */
export function describeSplitSlabProblems(slabs: SplitSlab[]): string[] {
  const problems: string[] = [];
  if (slabs.filter(slab => slab.upTo === null).length !== 1) {
    problems.push(
      'Leave "Gross up to" empty on exactly one slab: the top one that covers everything above.'
    );
  }
  slabs.forEach((slab, i) => {
    const before = i > 0 ? slabs[i - 1].upTo : null;
    if (slab.upTo !== null && before !== null && slab.upTo === before) {
      problems.push(
        `Two slabs both go up to ${rupees(before)}; use different amounts.`
      );
    }
    const total =
      (slab.basicPercent ?? 0) +
      (slab.hraPercent ?? 0) +
      (slab.specialAllowancePercent ?? 0);
    if (Math.abs(total - 100) > 0.001) {
      const range =
        slab.upTo === null
          ? 'the top slab'
          : `the slab up to ${rupees(slab.upTo)}`;
      problems.push(
        `Basic + HRA + Special is ${total}% for ${range}; it must be 100%.`
      );
    }
  });
  return problems;
}

/** A rules version as the flat form holds it. */
export function rulesToFormValues(
  rules: IPayrollRules,
  effectiveFrom: Date
): IPayrollRulesUiFormDto {
  return {
    effectiveFrom,
    pfEnabled: rules.pf.enabled,
    pfEmployeeRate: rules.pf.employeeRate,
    // An older version split into EPF + EPS opens as one Employer PF rate.
    pfEmployerEpfRate: employerPfRate(rules.pf),
    pfWageCeiling: rules.pf.wageCeiling,
    esicEnabled: rules.esic.enabled,
    esicEmployeeRate: rules.esic.employeeRate,
    esicEmployerRate: rules.esic.employerRate,
    esicGrossThreshold: rules.esic.grossThreshold,
    slabs: rules.salarySplit.slabs.map(slab => ({
      upTo: slab.upTo,
      basicPercent: slab.basicPercent,
      hraPercent: slab.hraPercent,
      specialAllowancePercent: slab.specialAllowancePercent,
    })),
  };
}

/** The form back as rules (slabs in gross order), keeping any section it does not edit. */
export function formValuesToRules(
  values: IPayrollRulesUiFormDto,
  base: IPayrollRules | null
): IPayrollRules {
  const toNumberOrNull = (value: unknown): number | null =>
    value === null || value === undefined || value === ''
      ? null
      : Number(value);

  return {
    ...(base ?? {}),
    pf: {
      ...(base?.pf ?? {}),
      enabled: Boolean(values.pfEnabled),
      employeeRate: Number(values.pfEmployeeRate),
      employerEpfRate: Number(values.pfEmployerEpfRate),
      // The whole employer share goes to PF: nothing to pension (EPS).
      employerEpsRate: 0,
      wageCeiling: Number(values.pfWageCeiling),
      epsWageCeiling: 0,
    },
    esic: {
      ...(base?.esic ?? {}),
      enabled: Boolean(values.esicEnabled),
      employeeRate: Number(values.esicEmployeeRate),
      employerRate: Number(values.esicEmployerRate),
      grossThreshold: Number(values.esicGrossThreshold),
    },
    salarySplit: {
      slabs: orderSplitSlabs(
        (values.slabs ?? []).map(slab => ({
          upTo: toNumberOrNull(slab.upTo),
          basicPercent: Number(slab.basicPercent),
          hraPercent: Number(slab.hraPercent),
          specialAllowancePercent: Number(slab.specialAllowancePercent),
        }))
      ),
    },
  };
}

/** A full month for a sample gross (PF applicable) under these rules, as payroll would work it out. */
export function buildRulesPreview(
  gross: number,
  rules: IPayrollRules
): IPayrollRulesPreview {
  const { basicSalary, hra, specialAllowance } = calculateEarningsFromGross(
    gross,
    rules
  );
  const estimate = estimateSalary(
    { basic: basicSalary, hra, specialAllowance, pfApplicable: true },
    rules
  );
  return {
    gross: estimate.gross,
    basic: basicSalary,
    hra,
    specialAllowance,
    employeePf: estimate.employeePf,
    employeeEsic: estimate.esic,
    totalDeductions: estimate.totalDeductions,
    takeHome: estimate.inHand,
    employerPf: estimate.employerPf,
    employerEsic: estimate.employerEsic,
    ctc: estimate.ctc,
    esicCovered:
      rules.esic.enabled && gross > 0 && gross <= rules.esic.grossThreshold,
  };
}

/** A version as a row of the versions table. */
export function toPayrollRulesVersionRow(
  version: IPayrollRulesVersion
): IPayrollRulesVersionRow {
  return { ...version, addedBy: version.createdByName ?? '—' };
}

/** A "yyyy-MM-dd" date at local midnight. */
function localDate(value: string): Date {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day);
}

/**
 * Dates on which a version's rules can be applied: from today (or its start, when ahead)
 * to its last day; null when it is no longer in force.
 */
export function applyRulesDateRange(
  version: Pick<IPayrollRulesVersion, 'effectiveFrom' | 'effectiveTo'>,
  today: Date
): { min: Date; max: Date | null } | null {
  const start = version.effectiveFrom ? localDate(version.effectiveFrom) : null;
  const end = version.effectiveTo ? localDate(version.effectiveTo) : null;
  const min = start && start > today ? start : today;
  return end && end < min ? null : { min, max: end };
}

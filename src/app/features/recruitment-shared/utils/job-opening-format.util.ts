const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** "0–2 yrs", "3+ yrs" or "Fresher". */
export const formatExperienceRange = (
  min: number,
  max: number | null
): string => {
  if (max === null) {
    return min > 0 ? `${min}+ yrs` : 'Fresher';
  }
  return `${min}–${max} yrs`;
};

/** "₹25,000 – ₹40,000", one side only, or "—". Hidden salaries get "(hidden)". */
export const formatSalaryRange = (
  min: number | null,
  max: number | null,
  showSalary: boolean
): string => {
  if (min === null && max === null) {
    return '—';
  }
  const range =
    min !== null && max !== null
      ? `${inr.format(min)} – ${inr.format(max)}`
      : min !== null
        ? `From ${inr.format(min)}`
        : `Up to ${inr.format(max as number)}`;
  return showSalary ? range : `${range} (hidden)`;
};

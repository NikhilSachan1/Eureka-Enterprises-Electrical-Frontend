/** localStorage key for the FY picked in the page-header switcher. */
export const SELECTED_FINANCIAL_YEAR_STORAGE_KEY = 'selected_financial_year';

/** A short FY value, e.g. "2026-27" (the form FINANCIAL_YEAR_DATA uses). */
export const SHORT_FINANCIAL_YEAR_PATTERN = /^(\d{4})-(\d{2})$/;

/** First FY that can be picked (FY 2024-25); older ones are not offered. */
export const FIRST_FINANCIAL_YEAR_START = 2024;

/** Switcher value for "All": no FY, so lists show records of every date. */
export const ALL_FINANCIAL_YEARS = 'ALL';

/** How the switcher shows ALL_FINANCIAL_YEARS. */
export const ALL_FINANCIAL_YEARS_LABEL = 'All years';

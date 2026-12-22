import { CONFIGURATION_KEYS, MODULE_NAMES } from '@shared/constants';
import { defineConfigurationValue } from '@shared/services/app-configuration/configuration-value.parsers';
import { NoticePolicySchema } from '../schemas/job-application-offer.schema';
import { INoticePolicy } from '../types/job-application-offer.interface';

/**
 * `notice_and_probation` (backend Configurations, json): what a new offer starts with.
 * Missing or invalid → null, and HR fills the fields.
 */
export const NOTICE_POLICY_CONFIG_VALUE =
  defineConfigurationValue<INoticePolicy | null>({
    moduleName: MODULE_NAMES.EMPLOYEE,
    key: CONFIGURATION_KEYS.EMPLOYEE.NOTICE_AND_PROBATION,
    fallback: null,
    parse: raw => NoticePolicySchema.safeParse(raw).data ?? null,
  });

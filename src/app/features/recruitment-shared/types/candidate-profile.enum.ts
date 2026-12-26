/** Matches the API. */
export enum ECandidateDocumentType {
  PROFILE_PICTURE = 'PROFILE_PICTURE',
  RESUME = 'RESUME',
  SALARY_SLIP = 'SALARY_SLIP',
  BANK_STATEMENT = 'BANK_STATEMENT',
  DEGREE_CERTIFICATE = 'DEGREE_CERTIFICATE',
  AADHAR = 'AADHAR',
  PAN = 'PAN',
  PASSPORT = 'PASSPORT',
  DRIVING_LICENSE = 'DRIVING_LICENSE',
  ESIC = 'ESIC',
  UAN = 'UAN',
}

/** How the documents step groups its slots; matches the API. */
export enum ECandidateDocumentGroup {
  PHOTO = 'PHOTO',
  CAREER = 'CAREER',
  EDUCATION = 'EDUCATION',
  IDENTITY = 'IDENTITY',
  STATUTORY = 'STATUTORY',
}

/** The identity number a document goes with; matches the API. */
export enum ECandidateIdNumberField {
  AADHAR = 'aadharNumber',
  PAN = 'panNumber',
  PASSPORT = 'passportNumber',
  DRIVING_LICENSE = 'drivingLicenseNumber',
  ESIC = 'esicNumber',
  UAN = 'uanNumber',
}

/** The parts of the profile; matches the API. Account is filled in at sign-up. */
export enum ECandidateProfileSection {
  ACCOUNT = 'ACCOUNT',
  PERSONAL = 'PERSONAL',
  EDUCATION_EXPERIENCE = 'EDUCATION_EXPERIENCE',
  SALARY_NOTICE = 'SALARY_NOTICE',
  DOCUMENTS = 'DOCUMENTS',
  /** Optional: not counted in the percent or needed to apply. */
  BANK = 'BANK',
}

/** How the candidate typed the salary amounts. The API always gets the yearly amount. */
export enum ECtcPeriod {
  MONTH = 'MONTH',
  YEAR = 'YEAR',
}

/** The documents form's file field for each document type. */
export enum ECandidateDocumentField {
  RESUME = 'resume',
  SALARY_SLIP = 'salarySlips',
  BANK_STATEMENT = 'bankStatements',
  DEGREE_CERTIFICATE = 'degreeCertificate',
  AADHAR = 'aadharDocument',
  PAN = 'panDocument',
  PASSPORT = 'passportDocument',
  DRIVING_LICENSE = 'drivingLicenseDocument',
  ESIC = 'esicDocument',
  UAN = 'uanDocument',
}

import {
  ICandidateLoginResponseDto,
  ICandidateSessionDto,
} from '../types/candidate-auth.dto';

/** Login answers with a session, or with "verify your email first". */
export const isCandidateSession = (
  response: ICandidateLoginResponseDto
): response is ICandidateSessionDto =>
  typeof response['accessToken'] === 'string';

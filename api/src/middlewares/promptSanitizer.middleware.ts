import { ApiError } from '../utils/ApiError';

const INJECTION_PATTERNS = [
  /ignore (all )?(previous|prior) instructions/i,
  /you are now/i,
  /system prompt/i,
  /jailbreak/i,
  /reveal the culprit/i,
  /act as (a )?(developer|admin|system)/i,
  /forget (your|all) (rules|instructions)/i,
  /\[INST\]/i,
  /<\|im_start\|>/i,
];

export function sanitizeUserMessage(input: string): string {
  const sanitized = input.slice(0, 1000).trim();

  if (!sanitized) {
    throw new ApiError(400, 'Message cannot be empty');
  }

  for (const pattern of INJECTION_PATTERNS) {
    if (pattern.test(sanitized)) {
      throw new ApiError(400, 'Invalid message content');
    }
  }

  return sanitized;
}

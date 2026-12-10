import { z } from 'zod';

export const prUrlSchema = z
  .string()
  .trim()
  .regex(
    /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+\/?$/,
    'Use a link like https://github.com/owner/repo/pull/123',
  );
  
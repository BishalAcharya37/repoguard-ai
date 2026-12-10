import { useMutation } from '@tanstack/react-query';
import { createApiKey } from '../api/api-keys.api';

export function useCreateApiKey() {
  return useMutation({ mutationFn: createApiKey });
}
import type { CancelReason } from '@/types';

export const CANCEL_REASONS: { value: CancelReason; label: string }[] = [
  { value: 'changed_mind', label: 'Changed my mind' },
  { value: 'got_help_elsewhere', label: 'Got help elsewhere' },
  { value: 'wrong_request', label: 'Wrong request' },
  { value: 'other', label: 'Other' },
];

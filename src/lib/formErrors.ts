import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from '@/lib/api';

/** Puts server errors under their own field, and anything else above the button. */
export function showServerError<T extends FieldValues>(error: unknown, fields: Path<T>[], setError: UseFormSetError<T>) {
  const fieldErrors = error instanceof ApiError ? error.fieldErrors : {};
  const known = fields.filter((field) => fieldErrors[field]);
  known.forEach((field, index) => setError(field, { message: fieldErrors[field] }, { shouldFocus: index === 0 }));
  if (known.length === 0) {
    setError('root', { message: error instanceof Error ? error.message : 'Something went wrong. Please try again.' });
  }
}

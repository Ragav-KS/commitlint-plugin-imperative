import type { SyncRule } from '@commitlint/types';
import { isImperative } from './utils/isImperative.js';

export const imperativeSubjectRule: SyncRule<{
  debug?: boolean;
}> = ({ subject }, when = 'always', condition) => {
  const debug = condition?.debug ?? false;

  if (!subject) {
    return [false, 'subject may not be empty'];
  }

  const result = isImperative(subject, debug);

  if (when === 'never') {
    return [
      !result.isImperative,
      result.isImperative ? 'The subject must not be imperative.' : undefined,
    ];
  }
  return [result.isImperative, result.isImperative ? undefined : result.reason];
};

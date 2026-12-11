import type { Plugin } from '@commitlint/types';
import { imperativeSubjectRule } from './rules.js';
export { isImperative } from './utils/isImperative.js';

const plugin = {
  rules: {
    'imperative-subject': imperativeSubjectRule,
  },
} satisfies Plugin;

export default plugin;

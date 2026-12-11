import { describe, expect, test } from 'vitest';
import { imperativeSubjectRule } from './rules.js';

const parsed = (subject: string | null) => ({
  type: null,
  scope: null,
  subject,
  header: subject,
  body: null,
  footer: null,
  merge: null,
  revert: null,
  notes: [],
  references: [],
  mentions: [],
});

describe('imperative-subject rule', () => {
  test('accepts a parsed imperative subject', () => {
    expect(imperativeSubjectRule(parsed('update lockfiles'), 'always')).toEqual(
      [true, undefined],
    );
  });

  test('rejects a description in the subject', () => {
    expect(imperativeSubjectRule(parsed('build failed'), 'always')).toEqual([
      false,
      expect.any(String),
    ]);
  });

  test('honours the never option', () => {
    expect(imperativeSubjectRule(parsed('update lockfiles'), 'never')).toEqual([
      false,
      expect.any(String),
    ]);
    expect(imperativeSubjectRule(parsed('build failed'), 'never')).toEqual([
      true,
      undefined,
    ]);
  });

  test('rejects a missing subject', () => {
    expect(imperativeSubjectRule(parsed(null), 'always')).toEqual([
      false,
      'subject may not be empty',
    ]);
  });
});

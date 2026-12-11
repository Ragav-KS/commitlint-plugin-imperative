import { afterEach, describe, expect, test, vi } from 'vitest';
import { isImperative } from './isImperative.js';

const commands = [
  // Ordinary, capitalised, short, coordinated and domain-specific commands.
  'add new feature to dashboard',
  'do the minimum validation',
  'have it ready for review',
  'build can templates',
  'patch can opener',
  'FIX broken imports.',
  '  update dependency versions  ',
  'implement user authentication',
  'patch security vulnerability',
  'ship it',
  'run it',
  'replace stale data with fresh data',
  'bump version to v1.2.0',
  'refactor database query logic',
  'create migration script for users table',
  'improve error handling in services',
  'delete unused configuration files',
  'remove deprecated API endpoints',
  'merge pull request from feature branch',
  'stop background service',
  'run database migrations',
  'revert breaking changes in payment module',
  'optimize performance for large datasets',
  'build production bundles',
  'deploy to staging environment',
  'release version 2.0.0',
  'refactor',
  'build',
  'stop',
  'read docs',
  'set up test fixtures',
  'set the timeout',
  'type-check examples',
  're-enable CI',
  'sync lockfiles',
  'lint docs',
  'cache build outputs',
  'unpin the dependency',
  'rebase the release branch',
  'vendor the schema',
  'document the API',
  'close issue',
  'be consistent',
  'have tests pass',
  'let tests run',
  'configure CI and run tests',
  'check whether the build fails',
  'revert "feat: add parser"',
  "handle the '?' operator",
  // These contain participles or noun/verb pairs but are commands.
  'fix broken imports',
  'fix failed builds',
  'remove added files',
  'run builds',
  'build completed packages',
  'update failed tests',
  'apply the fix',
  'pass the flag',
  // Leading politeness, adverbs and negative commands.
  'please fix parser',
  'Please, fix parser',
  'do not publish secrets',
  "don't pin the patch",
  'don’t publish snapshots',
  'never skip validation',
  'safely retry the job',
  'only update lockfiles',
  'always run tests',
];

const nonCommands = [
  '',
  '   ',
  '🎉',
  '123',
  'added dependency',
  'adding dependencies',
  'adds dependency',
  'added a dependency',
  'fixed parser',
  'fixing parser',
  'fixes parser',
  'ran tests',
  'running tests',
  'runs tests',
  'logging improvements',
  'updated docs',
  'updates docs',
  'deploying to staging',
  'deployed to staging',
  'to fix parser',
  'to update dependencies',
  'the service was updated',
  'a new feature has been added',
  'bugs are being fixed',
  'dependencies updated successfully',
  'the branch was merged',
  'this commit fixes it',
  'I fixed the parser',
  'we will update deps',
  'you should update deps',
  'user can sign in',
  'tests should pass',
  'tests pass',
  'build fails',
  'build must pass',
  'build can fail',
  'release should be delayed',
  'need to fix parser',
  'want to update parser',
  'build fails on Windows',
  'update failed',
  'update failed in CI',
  'fix applied',
  'build completed',
  'merge finished',
  'work begins',
  'test passed',
  'release was cancelled',
  'fix was reverted',
  'build is broken',
  'upgrade is needed',
  'port has changed',
  'merge is ready',
  'docs update',
  'parser cleanup',
  'dependency bump',
  'notes about parser',
  'report: fix parser',
  'TODO: update deps',
  'can you fix it',
  'do you need the parser',
  'have we fixed the parser',
  'do they need an update',
  'should we update deps',
  'fix parser?',
  'update the dependency?',
  'the parser crashes, fix it',
  'please',
  "don't",
  'do not',
  'never',
  'only',
];

describe('isImperative', () => {
  afterEach(() => vi.restoreAllMocks());

  test.each(commands)('accepts %j', (subject) => {
    expect(isImperative(subject)).toEqual({ isImperative: true });
  });

  test.each(nonCommands)('rejects %j with actionable feedback', (subject) => {
    expect(isImperative(subject)).toEqual({
      isImperative: false,
      reason: expect.any(String),
    });
  });

  test('debugging does not change the decision or duplicate the commit subject', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const subject = 'fix build with internal deployment details';
    const before = isImperative(subject);
    expect(log).not.toHaveBeenCalled();
    expect(isImperative(subject, true)).toEqual(before);
    expect(log).toHaveBeenCalledOnce();
    expect(JSON.stringify(log.mock.calls)).not.toContain(subject);
  });
});

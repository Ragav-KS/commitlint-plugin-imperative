import nlp from 'compromise';

type IsImperativeResult =
  | { isImperative: true }
  | { isImperative: false; reason: string };

const leadingWord = /^([a-z]+(?:-[a-z]+)*)(?=$|[\s,.!?])/i;
const politePrefix = /^please(?:\s*,\s*|\s+)/i;
const negativePrefix = /^(?:do\s+not|don['’]t)(?:\s+|$)/i;
const commonAdverbs = /^(?:always|never|only|just|then)\s+/i;

// A few base verbs common in commit subjects that Compromise may tag only as nouns or adjectives.
const technicalVerbs = new Set([
  'cache',
  'close',
  'debug',
  'lint',
  'mock',
  'pin',
  'rebase',
  'render',
  'retry',
  'sanitize',
  'skip',
  'stub',
  'sync',
  'type-check',
  'uncache',
  'unpin',
  'unzip',
  'vendor',
]);

// These words can describe a thing as well as instructing someone to do it.
const ambiguousSubjects = new Set([
  'build',
  'check',
  'deploy',
  'download',
  'export',
  'fix',
  'import',
  'merge',
  'patch',
  'process',
  'release',
  'request',
  'run',
  'test',
  'update',
  'upgrade',
  'upload',
  'work',
]);
const statusPredicate =
  /^(?:fails?|failed|pass(?:es|ed)?|succeed(?:s|ed)?|starts?|started|stops?|stopped|ends?|ended|begins?|began|finish(?:es|ed)?|completes?|completed|crash(?:es|ed)?|breaks?|broke|works?|worked|regress(?:es|ed)?|remains?|remained|applied|cancelled|canceled|merged|reverted)(?:[.!]*$|\s+(?:again|already|today|yesterday|successfully|now|on|in|after|before|during|with|without)(?:\b|$))/i;

function removeCommandModifiers(text: string): string {
  let rest = text.replace(politePrefix, '');
  // Only remove modifiers before the command; don't look for a verb elsewhere in the subject.
  for (;;) {
    const next = rest.replace(negativePrefix, '').replace(commonAdverbs, '');
    if (next !== rest) {
      rest = next;
      continue;
    }
    const word = leadingWord.exec(rest)?.[1];
    if (word && /ly$/i.test(word) && nlp(word).has('#Adverb')) {
      const tail = rest.slice(word.length).trimStart();
      if (tail && tail !== rest) {
        rest = tail;
        continue;
      }
    }
    return rest;
  }
}

export function isImperative(
  sentence: string,
  debug: boolean = false,
): IsImperativeResult {
  const text = sentence.trim();
  const command = removeCommandModifiers(text);
  const first = leadingWord.exec(command)?.[1]?.toLowerCase();
  const fail = (reason: string): IsImperativeResult => {
    if (debug) console.log('[imperative-subject]', reason);
    return { isImperative: false, reason };
  };

  if (!text) return fail('The subject may not be empty.');
  if (text.endsWith('?')) return fail('Use a command rather than a question.');
  if (!first) return fail('Start the subject with a base-form verb.');
  if (/^(?:do|have)\s+(?:you|we|they)\b/i.test(command)) {
    return fail('Use a command rather than a question.');
  }
  if (/^(?:need|want)\s+to\s/i.test(command)) {
    return fail('Use the command itself rather than describing an intention.');
  }

  const phrase = nlp(command);
  const firstTerm = phrase.terms().first();
  const secondTerm = phrase.terms().eq(1);
  const rest = command.slice(first.length).trimStart();

  if (
    ((firstTerm.has('#Noun') || ambiguousSubjects.has(first)) &&
      (secondTerm.has('#Copula') ||
        secondTerm.has('#Auxiliary') ||
        (secondTerm.has('#Modal') && phrase.terms().eq(2).has('#Verb')))) ||
    (ambiguousSubjects.has(first) && statusPredicate.test(rest))
  ) {
    return fail('Use a command rather than a statement about what happened.');
  }

  // Tag the verb in isolation as well as in context. Context alone can tag "tests"
  // as a present-tense verb or "implement" as a noun in "implement user auth".
  const word = nlp(first);
  const isolatedVerb = word.verbs();
  const baseVerb =
    isolatedVerb.found &&
    !word.has('#Modal') &&
    isolatedVerb.toInfinitive().text('normal') === first;

  const contextualBase =
    firstTerm.text('normal') === first &&
    !firstTerm.has('#Modal') &&
    !firstTerm.has('#Gerund') &&
    !firstTerm.has('#PastTense') &&
    (firstTerm.has('#Infinitive') || firstTerm.has('#Imperative'));

  if (baseVerb || contextualBase || technicalVerbs.has(first)) {
    if (debug) console.log('[imperative-subject] Base-form command:', first);
    return { isImperative: true };
  }

  return fail(
    'Start the subject with a base-form verb, such as "add" instead of "added".',
  );
}

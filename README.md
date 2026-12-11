# commitlint-plugin-imperative

commitlint plugin to ensure that commits are made using imperative mood using NLP model

# About

This plugin is based off of [ngx-devs/commitlint-plugin-imperative](https://github.com/ngx-devs/commitlint-plugin-imperative), which has been unmaintained for quite a long time and [produces false positives very frequently · (Issue #2)](https://github.com/ngx-devs/commitlint-plugin-imperative/issues/2).

This plugin uses NLP tools instead of relying on simple checks to achieve greater accuracy.

# Installation

```bash
#install
npm install -D @ragav-ks/commitlint-plugin-imperative
```

Use the installed package in your `commitlint.config.ts` (or omit the type import and `satisfies` in a `.mjs` config):

```ts
import type { UserConfig } from '@commitlint/types';
import imperative from '@ragav-ks/commitlint-plugin-imperative';

export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [imperative],
  rules: { 'imperative-subject': [2, 'always'] },
} satisfies UserConfig;
```

# Usage

The rule checks the subject after the Conventional Commit prefix. Lead with a base-form verb: `fix parser`, not `fixed parser`, `fixes parser`, or `fixing parser`. Negative commands such as `do not skip validation` also pass. A description such as `build failed` or a question such as `can you fix the parser?` does not.

This is a heuristic for short English commit subjects, not a full grammar checker. Some two-word phrases are ambiguous: prefer a more explicit verb and object if a subject is hard to read as a command.

Sample commit messages that has a valid subject:

```
chore(README): add the description about the extension
feat(extension): implement the core logic for the extension
feat(ci): change the pipeline name to better suit it's purpose
fix(ci): revert "feat(ci): change pipeline name to better suit its purpose"
chore(something): merge the pull request #123 from someuser/somebranch
```

Examples of invalid commit messages:

```bash
$ git commit -m "chore(README): adding description about the extension"

⧗   input: chore(README): adding description about the extension
✖   The subject is not in imperative form. [imperative-subject]

✖   found 1 problems, 0 warnings
```

```bash
$ git commit -m "chore(README): added description about the extension"

⧗   input: chore(README): added description about the extension
✖   The subject is not in imperative form. [imperative-subject]

✖   found 1 problems, 0 warnings
```

# License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for more details.

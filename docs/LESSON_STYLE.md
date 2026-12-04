# Lesson content style

The goal is simple: every lesson should **teach** the topic, not just list it.
The reader has never seen this corner of Go before, and they are reading on a
split screen with an editor next to them.

`src/data/modules/02-operators.ts` is the reference file. Match its voice and
shape.

## The shape of a lesson

1. `# Title` in Title Case.
2. **Hook**: 2 to 4 sentences naming a real problem this feature solves. Never
   open with "In this lesson we will cover". Open with the situation.
3. **The reference**: a table or a short code block, early. The reader should
   see the shape of the feature before reading about it.
4. **2 to 4 `##` sections.** Section names must be statements or questions, not
   labels. Good: "Division depends on the type", "Booleans are already
   booleans", "What % is actually for". Bad: "Overview", "Syntax", "Examples",
   "Summary".
5. **At least one callout** in most lessons, as a blockquote:
   `> **Why it matters:** ...`, `> **Gotcha:** ...`, `> **Rule of thumb:** ...`
6. **Close with the practical rule**, not a recap of what was just said.

Aim for 350 to 600 words of explanation. Long enough to teach, short enough to
finish before the reader's attention goes.

## The exercise

- Written as a scenario from real work, not "write a program that".
- 2 to 5 numbered rules or steps.
- Always ends with an `Expected output:` fenced block.
- Must line up **exactly** with the existing `starterCode`, `solutionCode`, and
  `tests`. Do not invent an exercise the tests cannot check.

## Hints

Exactly 3, and they must escalate:

1. The concept or the thing to look up.
2. The syntax or the function to use.
3. The exact line or value that makes it work.

Never write "try harder" or "read the docs".

## Key takeaway

One or two sentences. The single thing they should still remember in a year.
Not a summary of the lesson. The rule, stated plainly.

## Voice

- Second person. "You need to check" not "one needs to check".
- Short sentences. One idea each.
- Plain words. No "leverage", "robust", "seamless", "utilize", "facilitate".
- No em dashes. Use a period, a colon, or a hyphen.
- Explain the reason before the syntax. "Go does X because Y" beats "X is
  supported".
- Say what breaks when it is done wrong. That is what makes a lesson stick.
- Be honest about tradeoffs. "This is slower but clearer" is useful.

## Machine constraints (these will break the build)

Every content field is a TypeScript template literal. That means:

1. **Every backtick must be escaped**: write `` \` `` for the inline code marks
   and `` \`\`\` `` for fenced code blocks.
2. **Every backslash must be doubled** when you want a literal backslash in the
   output. Go's newline escape must be written `\\n`, not `\n`. Same for `\\t`
   and `\\"`.
3. **Never write `${`** in content. Escape it as `\${` if it must appear.
4. Inside a Markdown table, a literal pipe must be written `\\|` in the source
   (two backslashes). A single `\|` collapses to `|` inside the template literal
   and splits the table into broken columns.
5. Run `npx tsc --noEmit` after editing and fix anything it reports.

## Fields you may change

- `title`
- `explanationMarkdown`
- `exercise`
- `hints`
- `keyTakeaway`

## Fields you must not change

- `id`, `moduleId`, `slug`
- `starterCode`, `solutionCode`, `tests`

The tests are tied to exact output. If the prose promises a different output
than the tests check, the prose is wrong.

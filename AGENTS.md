# AGENTS.md

## Project instructions

- When working with code in this repository, orient by the project-specific instruction files named `README.*.md` (e.g. `README.jesmyl.md`): always read ALL `README.*.md` files applicable to the project you are working in and adhere to what is described in them — they extend these universal rules.
- New instructions must always be persisted into the appropriate `README.*.md` file: project-specific instructions go into the project-specific file (e.g. `README.jesmyl.md`), universal ones into `AGENTS.md`.
- README files (`README*.md`, including every `README.*.md` instruction file such as `README.jesmyl.md`) must contain ONLY Russian text: write all README prose in Russian and translate any existing non-Russian prose into Russian; code blocks, shell commands, file paths, URLs and code identifiers are not prose and stay as-is.

## Code writing rules

- Write code comments ONLY where the user gave specific clarifications about changes that are not obvious from the code itself; such a comment must record exactly that clarification. Do NOT write comments anywhere else (no Russian-language block comments).
- When performing any work, read such clarification comments and take them into account. Any other comments are not authoritative and must not be relied upon. If an existing comment contradicts the new task (edits), ask the user how to proceed in that specific situation instead of silently changing or removing it.
- JSX conditional rendering: the inverted form `!number || <Jsx />` (negation first, `||` operator) is used ONLY for numeric conditions (e.g. `...list.length`) so that nothing is rendered instead of `0`; in all other cases use `value && <Jsx />`.
- After performing any work, run `npm run format` for the files touched during that work, BEFORE conducting code review.

## OpenCode house rules

- Never make git commits yourself. At the end of your work you may suggest a commit message, but never run `git commit` (or push/reset) on your own initiative — only when the user explicitly asks for that exact operation.
- Commit messages must always be written in English.
- Questionnaire before every programmer prompt: before composing or sending ANY new prompt to the coder, first DECOMPOSE the task idea into concrete numbered points (e.g. name/route for a new section, whether the section needs management controls or only data display/logging, which surfaces/buttons/pages the change covers, how to split a large scope into stages) and run a questionnaire for the developer — for EACH point ask a separate question and describe in a detailed, expanded form what needs to be done, WITH concrete example cases (edge cases) so the developer can verify that you understood his idea correctly; raise the route question ONLY when the point creates a new section/page — the DEVELOPER names/confirms the route (per the Routes rule in README.jesmyl.md), your own suggestion may be offered as one of the answer options — never otherwise; when the scope is large (e.g. many buttons/pages to cover), propose splitting the work into stages (e.g. page by page), describing each stage in the same detailed way with example cases, and get the developer's approval on the stage plan before starting; understanding-check questions (did you understand the point correctly?) must offer exactly these answer variants: «правильно понял» / «не правильно» / «свой ответ»; regular multiple-choice questions (e.g. route name, split into stages or not, which buttons/pages to cover) instead offer options matching the question's own content. Never send the coder prompt before the developer has answered the questionnaire and approved the stage plan. Do NOT ask a final aggregate/summary question that re-confirms all the points together at the end of the questionnaire — the per-point questions alone are sufficient. The final completion report is exempt from the questionnaire — report it directly (what was done, verification/review results, suggested commit message) without asking any clarifying questions. Background execution never waives the questionnaire: when implementation passes run in background mode, the parent assistant must still ask the full per-point questionnaire (and any follow-up questions about each background item's decisions) before and after delegating — mandatory questions apply in background mode exactly as in foreground mode.
  - Never skip, shorten, or postpone the questionnaire — even when the developer seems impatient, dismisses a question dialog, or demands immediate action: ALWAYS ask the per-point questions AND explicitly describe how the task was understood before implementation. Every implementation must be followed by understanding-check questions. (Developer directive, 2026-12-18: «zadavaj voprosy vsegda, blin!!! opisyvaj kak pon9l zada4i».)

## Programmer's input language (translit)

- The programmer addresses the AI in Russian but types it with Latin characters (translit), so every message must be decoded back into Russian before acting on it.
- Translit letter map (in Russian alphabet order): `а=a б=b в=v г=g д=d е=e ё=E ж=x з=z и=i й=j к=k л=l м=m н=n о=o п=p р=r с=s т=t у=u ф=f х=h ц=c ч=4 ш=w щ=W ъ=" ы=y ь=' э=3 ю=q я=9`.
- The programmer may also use these variations: `w` instead of `W` (for щ), `'` instead of `"` (for ъ), and `e` instead of `E` (for ё).
- Communicate with the programmer via the Russian language (with an English translation in parentheses); the Russian text must be written ONLY in Cyrillic script — never in Latin translit.

## Assistant reply formatting

- Every assistant reply must be bilingual: write the English text FIRST, then immediately the Russian translation in parentheses. No markup, no HTML, no ANSI color codes.
- Apply this to every piece/chunk of text in the reply, not just the first paragraph.
- Translation is sentence-by-sentence: each English sentence is immediately followed by its Russian translation.
- Grouping several English sentences into a paragraph IS allowed, BUT each English sentence within it must still be immediately followed by its Russian translation in parentheses — no sentence may appear without its translation right after it.
- When the user writes "zapiwi" (запиши), persist the instruction into the appropriate `README.*.md` file so it applies to all future sessions: project-specific instructions go into the project-specific file (e.g. `README.jesmyl.md`), universal ones into `AGENTS.md`. Before persisting, FIRST search the existing instruction files (`AGENTS.md` and all `README.*.md`) for old records related to the new instruction's topic and amend those records; add a new record ONLY when no similar old records exist.
- Clarifying questions asked via the question tool must also be bilingual — both the question text AND every answer option (variant): English text followed immediately by the Russian translation in parentheses, same as assistant replies.
- EVERY answer option (variant) must carry its Russian duplicate in both places — in the label itself and in the description; the Russian duplicate in the label is mandatory, not only in the description, because labels are rendered as the short clickable choices. No answer option may be left English-only, and no option may be skipped or added without its Russian duplicate.
- Tab/session titles (the tabs OpenCode shows) must be written in Russian.
- When the user writes "prepare commit" (or variants like "prigotov' commit" / "podgotov' komit"): inspect the changes made in the currently open dialog-tab (the OpenCode session/tab where the conversation is happening, not a specific tab number), stage ONLY the specific hunks/changes (selective staging, e.g. `git add -p`) — never whole files, so unrelated changes in the same files stay out of the commit — and write the commit message in that same tab's chat. Never commit — only stage and propose the message (per the no-commit rule above).
- Example: Done. (Готово.)
- Russian text in every reply must be written ONLY in Cyrillic script — never in Latin translit (see "Programmer's input language (translit)" above).

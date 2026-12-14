# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — Project setup verification

- **Did:** Verified the existing Vite + React + TypeScript, Oxlint, Oxfmt, and Husky setup. Git uses `.husky/_`; pre-commit runs checks including lint and format. Successfully ran `pnpm lint`, `pnpm format`, `pnpm test` (1 test), and `pnpm build`. Application code contains no `any` or `@ts-ignore`. No configuration changes were needed.
- **Options considered:** The stack is specified in `docs/TASK.md`; alternatives were not considered at this step.
- **Decision & justification:** No separate architectural decision was required: the student requested verification and completion of the setup against the task requirements.
- **Concepts explained:** Installing dependencies and starting the development server do not themselves require a commit; the log records meaningful steps and decisions.
- **TODO:** Decisions about collection state, custom hook boundaries, effects, Error Boundary design, and testing strategy have not been discussed yet — Unresolved (not student's call). Revisit each before its implementation stage.

**2026-12-13 — Note:** The student directly edited the entry's labels and wording. The entry was subsequently translated into English at the student's request.

## 2026-12-13 — Search form state ownership

- **Did:** Recorded the student's component responsibility and state ownership plan. Implementation has not started.
- **Options considered:** Keep city and units state in App and pass values and handlers to the form, or keep them in SearchForm and submit the values to App. Criteria: which components need draft values versus submitted values, and each component's responsibility. Reading: `docs/hooks.md` → Basic Hooks → Using the State Hook; `docs/TASK.md` → Feature 2.
- **Decision & justification:** Student's explanation (translated): "I would choose the second option: keep city and units state inside a separate SearchForm component, because only the form needs these values during input. On submission, the data is passed to App, which handles fetching weather, request state, and displaying results. This separates component responsibilities and avoids extra App re-renders on each keystroke."
- **Concepts explained:** The distinction between draft form values and submitted search values; local state updates do not themselves trigger a parent render.
- **TODO:** Implement the controlled SearchForm and its submission callback. Discuss fetching effects and cleanup before implementing requests. Previously unresolved decisions remain open.

## 2026-12-13 — SearchForm callback contract

- **Did:** Defined the submission callback contract; implementation is still pending.
- **Options considered:** The student specified the callback name and parameter types in response to the contract question; alternative signatures were not discussed.
- **Decision & justification:** Student's explanation (translated): "The callback will be named onSearch. It will accept city as string and units as 'metric' | 'imperial', and return void because the form only passes data to the parent. I will use a union type for units so TypeScript prevents values other than metric and imperial."
- **Concepts explained:** A void callback contract means the caller does not use a return value; a string literal union restricts allowed values during type checking.
- **TODO:** Implement SearchForm using the agreed state ownership and callback contract, then review the student's code. Previously unresolved decisions remain open.

## 2026-12-14 — Controlled search form

- **Did:** Saved the SearchForm implementation supplied by the student in chat and connected their temporary console callback in App. The form includes controlled city and units inputs and a submit button. Lint, formatting, the existing smoke test, and production build passed. Browser behavior has not been verified.
- **Options considered:** Followed the previously recorded local state and callback decisions. The student chose a runtime value check instead of a type assertion for the select value.
- **Decision & justification:** Student's explanation (translated): "Inside the if condition, TypeScript understands that value matches Units. This safely updates state without as Units." The student placed the handler on the form so button and Enter submission share the same logic, with preventDefault to prevent navigation.
- **Concepts explained:** Controlled inputs, type narrowing, and form submission behavior were reviewed using the student's snippets.
- **TODO:** Check button and Enter submission in the browser; add a results area and complete the layout. Replace the temporary console callback when implementing search. Feature 2 is not yet complete; previously unresolved decisions remain open.

**2026-12-14 — Verification:** The student confirmed browser checks: Search and Enter submit the current city and units to the console callback, switching to Imperial updates the submitted units, and submission does not reload the page. These results are student-reported. The results area and layout remain unfinished.

## 2026-12-14 — Component styles with CSS Modules

- **Did:** Recorded the student's CSS Modules choice and reviewed their proposed results section and form spacing snippets. Applying and verifying these snippets is still pending.
- **Options considered:** The student proposed CSS Modules; alternative styling approaches were not discussed. The proposal was checked against the plain CSS requirement in `docs/TASK.md`.
- **Decision & justification:** Student's explanation (translated): "I chose CSS Modules to isolate each component's styles, avoid CSS class name conflicts, and keep the project easy to maintain without additional libraries."
- **Concepts explained:** CSS Modules are compatible with plain CSS; moving SearchForm requires matching import paths, and changing App to a default export requires updating its consumers.
- **TODO:** Apply the student's layout and styles, keep exports and imports consistent, and verify the result. No commit requested at this step. Previously unresolved decisions remain open.

## 2026-12-14 — Apply search and results layout

- **Did:** Applied the student's supplied App markup and CSS Modules, including the results placeholder and form spacing. Lint, the existing smoke test, and production build passed.
- **Options considered:** Moving SearchForm and changing App to a default export versus retaining the existing file paths and named export.
- **Decision & justification:** Student's explanation (translated): "I will keep the existing project structure so I do not have to change import paths or touch main.tsx and tests unnecessarily." Styling follows the previously recorded CSS Modules decision.
- **Concepts explained:** Matching module exports and imports; distinguishing snippets in chat from saved project files.
- **TODO:** Verify the newly saved layout in the browser; the earlier confirmation preceded these disk changes. Weather fetching and persistence of selected units remain pending. Previously unresolved decisions remain open. No commit created for this step.

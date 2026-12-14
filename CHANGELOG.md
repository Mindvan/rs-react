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

**2026-12-14 — Verification:** After the layout files were saved, the student confirmed that the styles and results section appeared in the browser.

## 2026-12-14 — Open-Meteo data source

- **Did:** Recorded the student's API choice and planned sequence of geocoding followed by current weather retrieval. No fetching code implemented yet.
- **Options considered:** Open-Meteo, another key-free public API, or a small local mock. Criteria: city lookup, weather data, units support, and simulation of loading and errors. Reading: `docs/TASK.md`, Features 3 and 6; `docs/hooks.md`, Basic Hooks, useEffect.
- **Decision & justification:** Student's explanation (translated): "I choose Open-Meteo because it provides real weather data without an API key or my own backend, supports city search and configurable units. I plan to use Geocoding API for coordinates and Weather Forecast API for current weather, learning sequential asynchronous requests, loading, errors, and cancellation through AbortController in useEffect."
- **Concepts explained:** Open-Meteo uses temperature_unit=celsius or fahrenheit rather than the application's metric/imperial labels.
- **TODO:** Define request state and effect cleanup behavior, including stale responses and cancellation. Implement and verify the requests in small steps. Previously unresolved decisions remain open.

## 2026-12-14 — Search effect cancellation

- **Did:** Recorded the student's effect lifecycle plan; fetching implementation remains pending.
- **Options considered:** AbortController, ignoring stale responses, or combining cancellation with guards. Criteria: network cancellation, stale state updates, new searches, and unmounting. Reading: `docs/hooks.md`, Basic Hooks, useEffect.
- **Decision & justification:** Student's explanation (translated): "I choose AbortController together with signal.aborted checks to cancel unnecessary requests and prevent stale state updates. Each effect run creates a new controller and passes the same signal to both sequential requests. Cleanup aborts it. Catch, data updates, and loading reset check the signal. A separate ignore flag is unnecessary here. The effect depends on the submitted search request rather than live form values, so requests run only after Search."
- **Concepts explained:** Cancellation does not undo completed work or state updates; guards protect subsequent updates belonging to an obsolete effect run. An aborted signal cannot be reused for a new search.
- **TODO:** Define the submitted request state and ensure submitting identical city and units can trigger a new search. Implement the fetch sequence and verify cleanup, loading, and error behavior. Previously unresolved decisions remain open.

## 2026-12-14 — Submitted search request state

- **Did:** Reviewed the student's SearchRequest type and handleSearch snippets. Applying them to project files remains pending.
- **Options considered:** A nullable request object as the effect dependency versus separate city and units dependencies. Criteria: no request before submission and a new search when identical values are submitted again.
- **Decision & justification:** Student's explanation (translated): "Use SearchRequest or null, creating a new object on every submission. React compares dependencies with Object.is, so [searchRequest] triggers the effect even for identical values, whereas separate city and units dependencies would not. Move Units into types.ts to avoid duplication between App and SearchForm."
- **Concepts explained:** Object identity versus primitive dependency comparison; null represents the absence of a submitted request.
- **TODO:** Apply the submitted request state and shared Units type, then implement fetching using the recorded effect lifecycle. Previously unresolved decisions remain open.

## 2026-12-14 — Display the submitted search

- **Did:** Applied the student's supplied types.ts, SearchForm type import, and App request state snippets. Replaced the console callback with handleSearch and rendered the submitted city and units. Lint, formatting, the existing smoke test, and build passed.
- **Options considered:** Followed the previously logged nullable request object and shared types decisions.
- **Decision & justification:** The student chose to display the submitted request temporarily to verify data flow and use searchRequest before introducing useEffect. SearchRequest also lives in types.ts for potential reuse.
- **Concepts explained:** The console-only behavior came from the old callback still being present on disk; the supplied snippets had not yet been applied.
- **TODO:** Verify the updated display and submission behavior in the browser. Network fetching remains unimplemented. Previously unresolved decisions remain open.

**2026-12-14 — Verification:** The student confirmed that the submitted request now displays correctly in the browser.

## 2026-12-14 — Geocoding function contract

- **Did:** Reviewed the student's proposed GeocodingResult and GeocodingResponse interfaces and searchCity(city, signal) contract. Implementation remains pending.
- **Options considered:** Return a result or null for no matches, distinguishing an empty search from a technical failure; select the first match rather than introduce a city selection list.
- **Decision & justification:** Student's explanation (translated): "No matches is a normal search result, not a technical server error. I want to separate these situations to show appropriate messages. For now, choose the first match without complicating the interface with another list." The proposed function returns Promise<GeocodingResult | null>, throws on server errors, and propagates cancellation to the caller.
- **Concepts explained:** TypeScript interfaces describe expected data but do not validate JSON at runtime; first-match selection can resolve an ambiguous name to a different city.
- **TODO:** Implement and verify the geocoding function, including HTTP status checking, empty results, and cancellation. Previously unresolved decisions remain open.

## 2026-12-14 — Save geocoding API function

- **Did:** Saved the student's GeocodingResult and GeocodingResponse interfaces in types.ts and their searchCity implementation in api/geocoding.ts. Only formatting was adjusted. Lint, formatting, the existing smoke test (1 test), and build passed. No network request was executed.
- **Options considered:** Followed the agreed geocoding contract. The student placed API code in a separate module and left error handling to the calling effect instead of catching errors locally.
- **Decision & justification:** Student's explanation (translated): "Separate API work from React component logic. Error handling, cancellation, and loading state belong to the calling useEffect." The student explicitly limited this step to saving the types and function and running project checks.
- **Concepts explained:** Successful project checks confirm type and import compatibility but do not verify the API function's runtime behavior; existing tests do not exercise geocoding.
- **TODO:** Connect geocoding in a later step and verify success, no matches, HTTP errors, and cancellation. Runtime JSON validation remains absent as acknowledged by the student. Forecast fetching and previously unresolved decisions remain pending.

## 2026-12-14 — Connect geocoding effect

- **Did:** Applied the student's App state, effect, and result rendering. Replaced the loading paragraph with semantic output as required by the accessibility linter. The existing smoke test and build passed; lint reported an App function length warning. Runtime scenarios have not been verified.
- **Options considered:** Followed the recorded cancellation and submitted request decisions. The student chose to clear the previous location on each new search and keep messages in English.
- **Decision & justification:** Student's explanation (translated): "Checks of signal.aborted protect data, error, and loading updates. finally executes even after return in try. Each submission is a new search, so repeating geocoding when only units change is acceptable for now."
- **Concepts explained:** void discards a Promise; try/catch handles its asynchronous errors. The configured accessibility rule prefers output for status messages.
- **TODO:** Resolve the function length warning after choosing a decomposition, and verify success, no matches, network failures, and cancellation. Forecast fetching and previously unresolved decisions remain pending.

## 2026-12-14 — Extract useGeocoding

- **Did:** Recorded the student's decision to extract the existing state and effect into useGeocoding with a SearchRequest | null input and location, isLoading, and error output.
- **Options considered:** A custom hook versus a component owning search state and rendering. Criteria: responsibility, reuse, testing, and independence from JSX. Reading: `docs/hooks.md`, Custom Hooks.
- **Decision & justification:** Student's explanation (translated): "I choose a custom hook not only for the 50-line limit, but to separate data fetching from rendering and make testing easier." App keeps the submitted request and composition; SearchForm owns draft fields; searchCity handles the API call. Existing cancellation and error behavior must remain unchanged.
- **Concepts explained:** Custom hooks reuse stateful logic, not shared state; each call has its own state and effect lifecycle.
- **TODO:** Verify extraction and lint limits. Runtime geocoding scenarios, forecast fetching, and previously unresolved decisions remain pending.

**2026-12-14 — Verification:** Extracted the existing logic into useGeocoding and used the student's return contract in App. Cleanup uses an equivalent concise arrow function. Lint is now free of warnings; formatting, the existing smoke test, and build passed. Browser and network scenarios remain unverified. No commit created.

## 2026-12-14 — Current weather API helper

- **Did:** Saved the student's CurrentWeatherResponse and CurrentWeather types and fetchCurrentWeather function. Lint, formatting, the existing smoke test, and build passed. No live weather request was executed.
- **Options considered:** API response fields versus a normalized application model; local error handling versus propagating failures to the calling hook.
- **Decision & justification:** Student's explanation (translated): "Components should not depend on the external API's original field names. Errors should propagate to the caller." The student explicitly deferred hook integration, weather descriptions, and runtime JSON validation.
- **Concepts explained:** The function maps application units to Celsius or Fahrenheit request parameters and returns the temperature unit from the API response.
- **TODO:** Connect the sequential weather request using the same AbortSignal and verify both unit systems, errors, and cancellation. The UI still shows coordinates. Previously unresolved decisions remain open.

## 2026-12-14 — Connect current weather to the interface

- **Did:** Applied the student's attached useWeather and App implementation, replacing useGeocoding. Retained semantic output for loading to satisfy the accessibility rule. The existing test and build passed; lint reports function length warnings for useWeather (65 lines) and its effect (56 lines).
- **Options considered:** Followed the student's sequential request design and renamed the hook to reflect its expanded responsibility.
- **Decision & justification:** The student chose to publish location only after weather succeeds, preventing partial results after a forecast failure. Both calls share an AbortSignal; cancellation guards protect updates after each request. Weather codes remain numeric for now.
- **Concepts explained:** Successful compilation does not verify network behavior. The expanded hook exceeds the configured 50-line function limit.
- **TODO:** Resolve function length warnings through decomposition. Verify both unit systems, errors, repeat searches, and cancellation in the running app. Runtime JSON validation, weather descriptions, and previously unresolved decisions remain pending. No commit created.

## 2026-12-14 — Separate weather request orchestration

- **Did:** Recorded the student's fetchWeatherByCity contract before refactoring.
- **Options considered:** Extract the sequential requests versus extract loading together with state setters. Criteria: React independence, reuse, and separate network and hook tests.
- **Decision & justification:** The student chose fetchWeatherByCity to retrieve and combine data independently of React, returning WeatherResult or null and propagating errors. useWeather retains state, cleanup, and cancellation guards. No state setters are passed to the API helper, and lint rules remain unchanged.
- **Concepts explained:** Extracting requests does not remove the need to guard hook updates after cancellation.
- **TODO:** Verify lint limits and regression checks after extraction. Network scenarios and previously unresolved decisions remain pending.

**2026-12-14 — Verification:** Extracted fetchWeatherByCity with signal.throwIfAborted between requests. The hook retains its cancellation guards. Equivalent concise cleanup and null-request return keep the hook within the line limit. Lint and formatting now pass without warnings; the existing test and build passed after extraction. Live network scenarios remain unverified. No commit created.

**2026-12-14 — Browser verification:** The student reported that the requested checks work: weather display in Metric and Imperial, an unknown city, and a network error. These are student-reported results; rapid-search cancellation and unmount behavior have not been independently verified.

## 2026-12-14 — Saved locations state management

- **Did:** Recorded the student's useReducer choice before implementing the saved collection.
- **Options considered:** useState with pure update functions versus useReducer with a discriminated action union. Criteria: add/remove/refetch operations, independent item lifecycles, immutable updates, and isolated testing. Reading offered: docs/hooks.md (useState/useReducer) and docs/TASK.md; the student reported these local files were inaccessible to them.
- **Decision & justification:** Student's explanation (translated): "I choose useReducer because of the number of operations, independent item statuses, and centralized testing of state transitions." Side effects remain outside the reducer. Cached temperatures use Celsius; Fahrenheit search results will be converted, and saved-item refreshes will request metric data while retaining each item's chosen display units.
- **Concepts explained:** The SavedLocation model is fixed by the task; reducer purity requires time generation and network work to occur outside it.
- **TODO:** Supply the exact model, define action payloads and duplicate identity behavior, and implement the student's pure reducer. Saved-item effects, persistence, tests, and previously unresolved decisions remain pending.

## 2026-12-14 — Saved locations reducer

- **Did:** Saved the student's SavedLocation model, SavedWeather alias, action union, and pure reducer. Lint, formatting, the existing smoke test, and build passed. No reducer behavior tests have been added or run yet.
- **Options considered:** Ignore duplicate additions, replace existing records, or allow separate unit-specific records. The student chose identity based on geocoding ID plus units.
- **Decision & justification:** Student's explanation (translated): "Ignore repeat additions of the same city with the same units, but allow the city with different units. Updating has its own operation. Preserve previous weather during refresh and on failure so the user does not lose the latest successful data." IDs, Celsius conversion, and timestamps are computed outside the reducer.
- **Concepts explained:** A loading status check alone does not identify a request; cancellation and stale response guards remain necessary, including deletion followed by re-addition of the same ID.
- **TODO:** Implement the student's proposed reducer behavior tests and connect useReducer, add/remove UI, temperature conversion, and per-item refresh effects. Persistence and previously unresolved decisions remain pending. No commit created.

## 2026-12-14 — Save and remove locations UI

- **Did:** Recorded the student's component and conversion plan before applying their supplied code.
- **Options considered:** Extract SavedLocations and WeatherResult components and a pure createSavedLocation helper to separate rendering and conversion from App. Bind saved units to the completed request rather than live form values.
- **Decision & justification:** The student chose component extraction to keep App compact, Celsius storage without intermediate rounding, and timestamps passed into the pure helper. completedRequest identity prevents saving stale results under a new request's units; fetchedAt records receipt time rather than Save time. Duplicate protection remains in the reducer and disables the Save button.
- **Concepts explained:** Display rounding does not change stored temperature; completed request identity associates the result with its original units.
- **TODO:** Apply and check the supplied implementation, including function length limits. Per-item refresh, persistence, and behavior tests remain pending.

**2026-12-14 — Verification:** Applied the student's helper, SavedLocations and WeatherResult components, App wiring, and completed-request metadata. Kept semantic output for loading. The existing smoke test and build pass. Lint reports function length warnings: App 53 lines and useWeather 57 lines, against a limit of 50. Save/remove and unit conversion behavior have not been verified in the browser. No commit created.

## 2026-12-14 — Atomic completed weather result

- **Did:** Recorded the student's CompletedWeatherResult model before refactoring.
- **Options considered:** Combine related success data into one state versus extracting another hook while retaining separate states. Criteria: atomic updates, model consistency, and architectural complexity.
- **Decision & justification:** The student chose one result containing location, weather, request, and fetchedAt because these values describe the same completed request and should never change independently. Loading and error remain separate. Request identity and AbortSignal guards remain unchanged.
- **Concepts explained:** Automatic batching does not itself enforce domain invariants; a combined typed object keeps related success data together.
- **TODO:** Refactor and verify lint, formatting, tests, and build. Browser Save/Remove scenarios remain pending.

**2026-12-14 — Verification:** Combined success data into CompletedWeatherResult and updated App to use currentResult. The API response local variable was renamed to avoid shadowing; single-expression search/remove callbacks use equivalent concise syntax. Both function length warnings are resolved. Lint, formatting, the existing smoke test, and build pass. Save/Remove browser scenarios remain unverified. No commit created.

**2026-12-14 — Browser verification:** The student confirmed Save/Remove behavior, disabled duplicate saving, re-adding after removal, separate Celsius/Fahrenheit entries, and preservation of result units when the form units change without submission. These results are student-reported. Per-item refresh and persistence are not implemented yet.

## 2026-12-14 — Per-location weather refresh

- **Did:** Started the next feature block, individual refresh for each saved location.
- **Options considered:** Each location's refresh effect uses its coordinates and requests Celsius for the task's cached tempC field, while the saved units remain the display preference.
- **Decision & justification:** The student previously chose useReducer with REFRESH_START/SUCCESS/ERROR actions, keeping network effects outside the reducer and preserving cached weather on failure.
- **Concepts explained:** Per-ID effects and cancellation must handle removal during a request and stale results.
- **TODO:** Add refresh UI, request lifecycle, cancellation, and validation. Persistence and meaningful behavior tests remain pending.

## 2026-12-14 — Isolate saved location refresh lifecycle

- **Did:** Added useSavedLocations with per-ID AbortControllers. Refreshes run independently, repeated refresh and removal abort the matching request, and unmount aborts all active requests. Added per-location refresh UI and loading/error feedback. Extracted weather search results to its own component to bring App within the lint limit.
- **Options considered:** The student selected per-ID controllers in a custom hook to protect against stale responses while keeping the reducer pure.
- **Decision & justification:** Controllers are held in a ref because they do not affect rendering. Refresh requests always use metric units because cached weather is stored in Celsius.
- **Concepts explained:** Controller identity guards stale replies after a same-ID location is removed and added again.
- **TODO:** Verify refresh behavior in the browser, including parallel cities, repeat refresh, removal during a request, and re-adding. Persistence and behavior tests remain pending.

## 2026-12-14 — Persist saved locations

- **Did:** Recorded the student's persistence strategy before implementation.
- **Options considered:** Lazy initialization from localStorage versus loading through an effect. Criteria: when saved cities appear, extra renders, and risk of writing an empty list before loading completes.
- **Decision & justification:** Student chose the useReducer initializer to read saved data on the first render, followed by effect synchronization. The reducer remains the only source of collection state. Read/write and JSON errors are to be handled, and persisted loading entries restored as idle.
- **Concepts explained:** The initializer must remain free of writes; storage synchronization belongs in an effect.
- **TODO:** Implement and validate the storage hook behavior, including malformed data and unavailable storage. Tests, Error Boundary, and deployment remain pending.

## 2026-12-14 — Error Boundary recovery behavior

- **Did:** Recorded the student's Error Boundary recovery choice before implementation.
- **Options considered:** Reset the boundary with a Try again control or require a full page reload. Criteria: recovery from transient failures, repeated failures, and state preservation outside the boundary. Reading: React Error Boundaries linked from docs/README.md.
- **Decision & justification:** Student chose a reset button. A repeated failure will be caught and logged again. The boundary will wrap App in main.tsx; persisted locations should reload from localStorage after remount.
- **Concepts explained:** Error boundaries catch render errors, not event-handler errors; the trigger must cause a later render to throw.
- **TODO:** Implement the boundary and render-trigger button, then verify fallback, logging, reset, and repeat failure. Persistence and tests remain to be verified.

## 2026-12-15 — Error Boundary tests

- **Did:** Added RTL tests for fallback rendering and logging, successful retry, and repeated failure followed by recovery. Full coverage run passes task thresholds: statements 94.55%, branches 83.67%, functions 93.18%, lines 94.11%.
- **Options considered:** The tests use a child component that throws during render and userEvent to exercise the Try again control.
- **Decision & justification:** The student verified that a persistent render error is caught again after retry, while disabling the error allows the child UI to return.
- **Concepts explained:** Error Boundary state resets on retry and React remounts/render attempts children again.
- **TODO:** Extract storage synchronization into a reusable useLocalStorage hook, then finish deployment and PR. Some individual components have partial coverage, while aggregate thresholds are met.

## 2026-12-15 — Extract useLocalStorage

- **Did:** Extracted reusable localStorage reading and synchronization into `useLocalStorage.ts`. `useSavedLocations` still owns the reducer as the single collection state and uses lazy initialization to restore data and reset loading entries to idle.
- **Options considered:** Followed the student's choice of lazy initialization plus effect synchronization, without duplicating collection state.
- **Decision & justification:** The custom hook handles storage read/write failures and avoids rewriting an identical serialized value.
- **Concepts explained:** Generic storage helpers can be reused while the reducer remains the owner of collection state.
- **TODO:** Verify tests, coverage, lint, and build. Error Boundary and persistence behavior tests are present; deployment and PR remain.

## 2026-12-15 — Centered dashboard card

- **Did:** Recorded the student's choice to give the dashboard a centered card layout with responsive side spacing.
- **Options considered:** A centered card with a border and contained width, or a minimal page with more open spacing. Criteria: visual grouping, readability, and mobile width. Reading: `docs/TASK.md` → Feature 2.
- **Decision & justification:** Student chose the centered card because it groups the form, weather results, and saved cities, improves readability, and stays simple; on mobile it should use the available width with small margins.
- **Concepts explained:** Responsive width and spacing can be handled with CSS without adding a component library.
- **TODO:** Apply the CSS Modules styles and check formatting, lint, and build; inspect the result at desktop and narrow screen widths.

## 2026-12-15 — Per-city refresh effects

- **Did:** Recorded the student's choice to move each saved city's refresh request into that city's component effect.
- **Options considered:** A per-city component effect versus coordinating refresh jobs in a shared list. Criteria: request independence, repeated refresh, and cleanup on removal/unmount. Reading: `docs/hooks.md` → `useEffect`; `docs/TASK.md` → Feature 6.
- **Decision & justification:** Student chose a separate component per saved city because its own effect and `AbortController` isolate refreshes, allow one city to refresh without interrupting others, and clean up when the row unmounts.
- **Concepts explained:** Each keyed row has its own effect lifecycle; abort checks guard state updates after cleanup.
- **TODO:** Move request execution into the row effect, preserve reducer transitions and stale-response protection, then run tests, lint, formatting, and build.

**2026-12-15 — Verification:** Added the student-provided `SavedLocationItem` and made `SavedLocations` render one keyed item component per city. Refresh behavior is unchanged in this decomposition step. Formatting, lint, all 48 tests, and the production build pass. Next, move each row's refresh request into its own `useEffect`.

**2026-12-15 — Note:** Student asked the assistant to write the implementation for them; declined and continued coaching.

**2026-12-15 — Verification:** Added the student's supplied `useLocationRefresh` hook to `src/hooks/useLocationRefresh.ts`. Formatting, lint, and production build pass. The hook is not yet connected to `SavedLocationItem` or `useSavedLocations`, and its behavior tests have not been moved or run.

**2026-12-15 — Note:** Student asked the assistant to complete the remaining feature wiring; declined to author the multi-file implementation and continued coaching with the next small code step.

**2026-12-15 — Note:** Student again asked the assistant to implement the saved-location hook wiring; declined and continued coaching.

**2026-12-15 — Note:** Student asked the assistant to complete all remaining Feature 6 wiring; declined to author the implementation and continued with incremental coaching.

## 2026-12-15 — Split save-result logic and saved weather display

- **Did:** Recorded the student's plan to extract save-result derivation into `useSaveWeatherResult` and saved weather rendering into `SavedLocationWeather` to meet function-length limits.
- **Options considered:** In `App`, extract derived save state into a hook or move the results/list JSX into a child component. In `SavedLocationItem`, extract weather display or extract actions/status. Criteria: clear responsibilities and preserving existing component props. Reading: `docs/TASK.md` → component decomposition; existing `WeatherResult`, `WeatherSearchResults`, and `SavedLocations` components.
- **Decision & justification:** Student chose `useSaveWeatherResult` because App should compose components and hooks without owning result conversion/save details, and `SavedLocationWeather` because weather presentation is a separate responsibility like `WeatherResult`. Existing props, Feature 5, and Feature 6 behavior will remain unchanged.
- **Concepts explained:** Derived view data can be isolated from presentation while preserving component contracts.
- **TODO:** Implement the two extractions, then verify formatting, lint, tests, and build.

## 2026-12-15 — Extract per-city refresh effect

- **Did:** Recorded the student's choice to extract refresh request lifecycle into `useLocationRefresh`; implementation has not started.
- **Options considered:** Keep the effect in `SavedLocationItem` or extract it into a custom hook. Criteria: component size, separation of network logic, and independent testing. Reading: `docs/hooks.md` → Custom Hooks; `docs/TASK.md` → Feature 6.
- **Decision & justification:** Student chose a dedicated `useLocationRefresh` hook instead of embedding the effect directly in `SavedLocationItem` to keep UI components compact, isolate network logic, and simplify independent testing.
- **Concepts explained:** Each hook call has independent state and effect lifecycle; it reuses logic rather than sharing state.
- **TODO:** Implement the hook, pass reducer callbacks through the item and list components, move network behavior tests to the hook tests, and run the full checks.

**2026-12-15 — Verification:** Consolidated duplicate `App` copies, added the selected `useSaveWeatherResult` hook, and connected `SavedLocationWeather` to the item component. The per-city refresh callbacks and storage hook remain connected. Lint, formatting, 54 tests, production build, and coverage all pass. Coverage: statements 95%, branches 82.97%, functions 96.22%, lines 95.23%.

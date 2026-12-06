
# RESTy

## Code 401 — Lab 29: Advanced State with Reducers

RESTy is a React tool for testing REST APIs. Submit a request, inspect its response headers and JSON results, or select a completed request from History to see its saved response.

App uses `useReducer` to manage submitted request parameters, loading, response data, and History. A `useEffect` calls `fetch` when the submitted request changes. MSW intercepts requests during automated tests.

## Features

- Displays an input field for an API URL.
- Supports GET, POST, PUT, PATCH, and DELETE requests.
- Uses a GO button to submit request parameters.
- Accepts JSON request bodies for POST, PUT, and PATCH.
- Displays the request method and URL.
- Displays loading feedback while a request is in progress.
- Displays response headers available to the browser and color-coded JSON results using `react-json-view-lite@2.5.0`.
- Handles HTTP 204 No Content without parsing an empty body; results are displayed as `null`.
- Saves completed requests and their responses in memory for the current page session. Refreshing the page clears History.

## Request lifecycle and History

Form manages the URL, HTTP method, and optional request body with `useState`. On submission, App generates a UUID before dispatching the request. The new ID gives each submission its own identity, including repeated submissions with identical parameters.

- `SUBMIT_REQUEST` stores the submitted parameters and ID, sets loading, and clears the previous result and History selection. The change to the submitted request triggers the fetch effect.
- `COMPLETE_REQUEST` saves the request parameters and response data, including errors, to History. Only a completion whose ID matches the latest submission updates the live result and clears its loading state. Older responses remain available in History regardless of when they finish.
- `SELECT_HISTORY` stores the selected entry ID. App uses the saved entry to display its method, URL, response headers, and results. The submitted request stays the same, so selecting an entry does not trigger another fetch.

History lists completed requests in completion order. Each entry is a native button with a label that includes the HTTP method, URL, and entry number. Native buttons support keyboard activation, and `aria-pressed` communicates which saved response is selected to assistive technology.

## Technologies

- React (`useState`, `useReducer`, and `useEffect`)
- JavaScript (JSX)
- Vite
- Sass (SCSS)
- ESLint
- react-json-view-lite
- uuid for unique request IDs
- Vitest, React Testing Library, and jest-dom
- MSW v2

## Component Structure

- `App.jsx` — Manages submitted requests, responses, loading, and History with `useReducer`. Its fetch effect dispatches a completion with the original request ID. App passes the live or saved response to Results.
- `Header` — Function component that displays the application title.
- `Footer` — Function component that displays the footer.
- `Form` — Functional component using `useState` to manage the URL, HTTP method, and request body, then passes submitted parameters to App through a callback.
- `History` — Renders completed requests as buttons and reports the selected entry ID to App.
- `Results` — Functional component driven entirely by response data and loading props. Displays response headers and results separately with color-coded JSON viewers, including `null` results for HTTP 204 responses.

Component styles use SCSS.

## Getting Started

Clone the repository:

```bash
git clone git@github.com:AGiv-lab/resty.git
cd resty
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed by Vite.

## Verification

Run ESLint:

```bash
npm run lint
```

Run automated tests:

```bash
npm test
```

Automated integration tests use Vitest, React Testing Library, and MSW v2 to submit requests through the React form. MSW intercepts HTTP requests and returns controlled responses.

- Supported HTTP methods: GET, POST, PUT, PATCH, and DELETE.
- Automated integration coverage: GET, POST, PATCH, and DELETE; PUT is not covered.
- POST and PATCH tests verify the actual method, URL, and parsed JSON body echoed by MSW, along with displayed response values.
- DELETE verifies the actual method and URL, an HTTP 204 response, and displayed `null` results without a JSON parsing error.
- History tests verify saved response retrieval without refetching and confirm that a saved HTTP 204 response still displays `null`.
- Concurrency tests submit identical requests and control their completion order. They verify that an older completion preserves loading while the newest request is pending, preserves the newest result after it completes, and remains available in History.

The developer verified Lab 29 with **8/8 automated tests passing**, a passing ESLint check, and a successful production build. Manual browser testing confirmed that selecting a History entry displays its saved response.


### Continuous Integration

GitHub Actions is configured to run automated tests on every push and pull request.

The workflow is defined in `.github/workflows/tests.yml` and runs `npm ci` followed by `npm test` using Node.js 24.


Create a production build:

```bash
npm run build
```

## UML Diagram

[View RESTy UML Diagram](./assets/resty-uml.md)

## Repository

https://github.com/AGiv-lab/resty


## AI Assistance

Earlier AI assistance included React state explanations, code review, troubleshooting, tests, and Lab 27 documentation. Exact prompts for that work, the initial effect-driven request implementation, and initial MSW/GET setup are not available in this conversation; they are summarized rather than quoted.

For Lab 28, Codex reviewed the project and implemented approved PATCH support, MSW handlers and integration tests, HTTP 204 handling, the JSON viewer, and assertion fixes. The developer approved changes, installed the viewer, ran tests, and reported results. Codex did not run tests or perform Git writes in this conversation. Documentation was updated with approval.

For Lab 29, the developer manually implemented the initial state and the `SUBMIT_REQUEST`, `COMPLETE_REQUEST`, and `SELECT_HISTORY` reducer actions with ChatGPT guidance. Codex reviewed that code and implemented the approved reducer and fetch integration, the History component, and the additional tests. The developer verified the tests, lint, build, and History selection in the browser.

### Lab 29 prompts

<details>
<summary>Read-only reducer review and implementation plan</summary>

```text
Resume Lab 29 in the RESTy repository on the reducer-hook branch.



I have manually implemented initialState and the reducer actions SUBMIT_REQUEST, COMPLETE_REQUEST, and SELECT_HISTORY in src/App.jsx.



Perform a read-only review of my current implementation.



Prepare an implementation plan to:

- Replace App's existing useState declarations with useReducer.
- Generate unique request IDs outside the reducer.
- Connect API submission and completion to dispatch.
- Preserve existing HTTP methods, headers, request bodies, error handling, and HTTP 204 behavior.
- Create an accessible History component.
- Display saved request results without triggering another API call.
- Prevent outdated responses from overwriting newer results.
- Preserve existing tests and add appropriate history and concurrency tests.

Keep the scope limited to Lab 29 requirements. Exclude localStorage and other stretch goals.



Preserve my manually written reducer wherever possible. Explain any necessary corrections.



Do not edit files, install dependencies, run tests, or perform Git operations yet. Present your proposed changes and wait for my explicit approval.
```

</details>

<details>
<summary>Approved implementation</summary>

```text
I approve the proposed Lab 29 implementation with the following constraints:

- Preserve my manually written initialState and all three reducer actions.
- Retain useEffect for API fetching to preserve the Lab 28 architecture. Generate unique request IDs so repeated submissions trigger the effect correctly.
- Ensure history selection does not trigger another fetch.
- Preserve all existing functionality and HTTP 204 behavior.
- Implement the accessible History component using native buttons and aria-pressed.
- Preserve all four existing tests and add history, concurrency, and saved HTTP 204 response tests.
- Verify that uuid is already installed before using it.

Authorized file changes only:

- src/App.jsx
- src/Components/History/index.jsx (new file)
- src/App.test.jsx

Do not install or update dependencies, modify configuration files, change existing unrelated components, implement stretch goals, or perform Git operations.



Do not modify the README or UML yet.



After implementation, stop and summarize all changes, including any concerns or deviations from the approved plan. Wait for my approval before running tests.
```

</details>

<details>
<summary>README update</summary>

```text
Review and update README.md for Code 401 — Lab 29: Advanced State with Reducers.



Authorized file: README.md only.



Requirements:

- Update the project description to reflect Lab 29.
- Explain the useReducer and useEffect integration.
- Document SUBMIT_REQUEST, COMPLETE_REQUEST, and SELECT_HISTORY.
- Document the History component, unique request IDs, saved response retrieval, and concurrent request handling.
- Explain the accessible History buttons and aria-pressed attribute.
- Explain that History is stored in memory and clears on refresh.
- Update the component structure and technologies.
- Document the verified results: 8/8 automated tests passed, ESLint passed, production build passed, and manual browser testing confirmed History selection.
- Preserve installation instructions, repository links, CI documentation, and previous AI assistance documentation.
- Document that the developer manually implemented the initial state and reducer actions with ChatGPT guidance, and Codex implemented the approved integration, History component, and additional tests.
- Include exact Lab 29 prompts where available. Do not invent missing prompts.
- Do not claim that PUT has automated test coverage.
- Do not implement the localStorage stretch goal.

Do not modify any other files, run terminal commands, install dependencies, or perform Git operations.



After editing, summarize the changes and stop for review.
```

</details>

### Previous lab prompts

The following prompts are copied verbatim from this conversation.

<details>
<summary>PATCH implementation prompt</summary>

```text
Approved. Implement the three proposed PATCH changes in:

- `src/Components/Form/index.jsx`
- `src/App.jsx`

Preserve existing GET, POST, PUT, and DELETE behavior.

Do not modify any other files. Do not run terminal commands, tests, or Git operations without separate approval.

After editing, summarize the exact changes and stop for review.
```

</details>

<details>
<summary>JSON viewer implementation prompt</summary>

```text
Approved. Implement the proposed JSON viewer integration.

Authorized files only:

- `src/Components/Results/index.jsx`
- `src/Components/Results/Results.scss`
- `src/App.test.jsx`

Requirements:

1. Use `react-json-view-lite@2.5.0`.
2. Display response headers and results separately.
3. Preserve loading behavior and HTTP 204 null responses.
4. Keep Results driven entirely by props for future Lab 29 reuse.
5. Preserve all four HTTP-method tests and their existing request verification.
6. Adjust assertions only as necessary for the viewer's markup.
7. Do not modify App, Form, MSW handlers, or other files.
8. Do not implement Lab 29 features.

You may edit the three authorized files.

Do not run terminal commands, tests, installations, or Git operations without separate approval.

After editing, summarize the changes and stop for review.
```

</details>

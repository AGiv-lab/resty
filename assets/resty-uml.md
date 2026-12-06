
# RESTy — Lab 29: Advanced State with Reducers

```mermaid
flowchart TD
    subgraph App
        Submit["Submit handler generates a UUID"]
        Reducer["useReducer manages request parameters, loading,<br/>live response, History, and selected ID"]
        Effect["useEffect fetches when requestParams changes"]
        Match{"Completion ID matches<br/>latest submission?"}
        Live["Update live response and clear loading"]
        Saved["Append completion to in-memory History"]
        Display["Use the selected saved response or the live response"]

        Submit -->|SUBMIT_REQUEST| Reducer
        Reducer -->|Changed requestParams| Effect
        Effect -->|COMPLETE_REQUEST with original ID and response data| Reducer
        Reducer -->|On completion| Match
        Reducer -->|Every completion| Saved
        Match -->|Yes| Live
        Match -->|No, keep live response and loading| Display
        Live --> Display
        Saved -->|Saved response for selected ID| Display
        Reducer -->|Selected ID and loading state| Display
    end

    Form["Form: local useState for URL, method, and body"]
    API["API endpoint"]
    History["History: native selection buttons with aria-pressed"]
    Results["Results: response headers and color-coded JSON"]

    App -->|Renders| Header["Header"]
    App -->|Renders| Footer["Footer"]
    Form -->|handleApiCall| Submit
    Effect -->|HTTP request| API
    API -->|HTTP response| Effect
    Saved -->|Entries| History
    Reducer -->|Selected ID| History
    History -->|SELECT_HISTORY| Reducer
    Display -->|data and loading props| Results
```

Form supports GET, POST, PUT, PATCH, and DELETE. POST, PUT, and PATCH support JSON request bodies. App preserves the response headers and skips JSON parsing for HTTP 204 No Content. Results receives live or saved response data through props and displays HTTP 204 results as `null`.

Every completion is saved to History, including late responses. Only the latest submitted request can update the live result or clear its loading state. Selecting a History entry changes the selected ID and displayed response. The submitted request parameters stay the same, so selection does not trigger a fetch. Refreshing the page clears the in-memory History.

All eight automated tests passed. MSW v2 intercepts HTTP requests in the integration tests. The four HTTP method tests cover GET, POST, PATCH, and DELETE, including HTTP 204 handling. The four Lab 29 cases cover History selection without refetching, both completion orders for concurrent identical requests, and retrieval of a saved HTTP 204 response. PUT is supported by the application and has no automated test coverage.

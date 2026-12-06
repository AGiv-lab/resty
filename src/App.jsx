import React, { useEffect, useReducer } from 'react';
import { v4 as uuidv4 } from 'uuid';

import './App.scss';

// Let's talk about using index.js and some other name in the component folder.
// There's pros and cons for each way of doing this...
// OFFICIALLY, we have chosen to use the Airbnb style guide naming convention. 
// Why is this source of truth beneficial when spread across a global organization?
import Header from './Components/Header';
import Footer from './Components/Footer';
import Form from './Components/Form';
import History from './Components/History';
import Results from './Components/Results';

const initialState = {
  data: null,
  requestParams: {},
  loading: false,
  history: [],
  selectedId: null,

};
function reducer(state, action) {
  switch (action.type) {
    case 'SUBMIT_REQUEST':
      return {
        ...state,
        requestParams: action.payload,
        loading: true,
        data: null,
        selectedId: null,
      };
    case 'COMPLETE_REQUEST':
      return {
        ...state,
        data: state.requestParams.id === action.payload.id
          ? action.payload.data
          : state.data,
        loading: state.requestParams.id === action.payload.id
          ? false
          : state.loading,
        history: [...state.history, action.payload],
      };
    case 'SELECT_HISTORY':
      return {
        ...state,
        selectedId: action.payload,
      };
    default:
      return state;
  }
}

function App() {

  const [{ data, requestParams, loading, history, selectedId }, dispatch] =
    useReducer(reducer, initialState);

  const callApi = (params) => {
    if (!params.url) return;

    dispatch({ type: 'SUBMIT_REQUEST', payload: { ...params, id: uuidv4() } });
  };

  useEffect(() => {
    if (!requestParams.url) return;

    const fetchData = async () => {
      let responseData;

      try {
        const response = await fetch(requestParams.url, {
          method: requestParams.method,
          headers: {
            'Content-Type': 'application/json',
          },
          ...(requestParams.body &&
            ['POST', 'PUT', 'PATCH'].includes(requestParams.method)
            ? { body: requestParams.body }
            : {}),
        });

        const results = response.status === 204 ? null : await response.json();

        responseData = {
          headers: Object.fromEntries(response.headers.entries()),
          results,
        };
      } catch (error) {
        responseData = {
          headers: {},
          results: { error: error.message },
        };
      }

      dispatch({
        type: 'COMPLETE_REQUEST',
        payload: { ...requestParams, data: responseData },
      });
    };

    fetchData();
  }, [requestParams]);

  const selectedEntry = history.find((entry) => entry.id === selectedId);
  const displayedRequest = selectedEntry ?? requestParams;

  return (
    <React.Fragment>
      <Header />
      <div>Request Method: {displayedRequest.method}</div>
      <div>URL: {displayedRequest.url}</div>
      <Form handleApiCall={callApi} />
      <History
        entries={history}
        selectedId={selectedId}
        onSelect={(id) => dispatch({ type: 'SELECT_HISTORY', payload: id })}
      />
      <Results data={selectedEntry?.data ?? data} loading={loading && !selectedEntry} />
      <Footer />
    </React.Fragment>
  );
}

export default App;

function History({ entries, selectedId, onSelect }) {
  return (
    <section aria-labelledby="request-history-heading">
      <h2 id="request-history-heading">History</h2>
      <ol>
        {entries.map(({ id, method, url }, index) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={id === selectedId}
              onClick={() => onSelect(id)}
            >
              {method} {url} (entry {index + 1})
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default History;

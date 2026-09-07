export default function SearchBar({ value, onChange, onSearch }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Search for a service..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />

      <button type="submit">Search</button>
    </form>
  );
}

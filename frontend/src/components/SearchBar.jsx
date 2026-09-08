export default function SearchBar({ value, onChange, onSearch }) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <form
      className="mx-auto flex w-full max-w-2xl gap-3"
      onSubmit={handleSubmit}
    >
      <input
        type="text"
        placeholder="Search for a service..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-900 focus:ring-2 focus:ring-gray-200"
      />

      <button
        type="submit"
        className="rounded-lg bg-gray-900 px-6 py-3 font-medium text-white transition hover:bg-gray-700"
      >
        Search
      </button>
    </form>
  );
}

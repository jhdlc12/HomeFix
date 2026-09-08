export default function ServiceCard({
  title,
  description,
  category,
  location,
  price,
}) {
  return (
    <article className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex h-full flex-col">
        <span
          className="mb-3 w-fit rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700"
          data-testid="service-category"
        >
          {category}
        </span>

        <h3 className="text-xl font-semibold text-gray-900">{title}</h3>

        <p className="mt-3 text-sm leading-6 text-gray-600">{description}</p>

        <p className="mt-4 text-sm text-gray-500">📍 {location}</p>

        <div className="mt-auto flex items-center justify-between pt-6">
          <strong className="text-xl font-bold text-gray-900">₱{price}</strong>

          <button
            type="button"
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            View Service
          </button>
        </div>
      </div>
    </article>
  );
}

export default function ServiceCard({
  title,
  description,
  category,
  location,
  price,
}) {
  return (
    <article className="service-card">
      <div className="service-card-content">
        <span className="service-category" data-testid="service-category">
          {category}
        </span>

        <h3>{title}</h3>

        <p className="service-description">{description}</p>

        <p className="service-location">📍 {location}</p>

        <div className="service-card-footer">
          <strong>₱{price}</strong>

          <button type="button">View Service</button>
        </div>
      </div>
    </article>
  );
}

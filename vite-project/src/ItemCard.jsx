function ItemCard({ item, onSelectItem }) {
  const isAvailable = item.status === 'Available';

  return (
    <div className="item-card">
      <div className="item-card-image-wrapper">
        {item.image && (
          <a
            href={item.image}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={item.image} alt={item.title} />
          </a>
        )}

        {item.status && (
          <span
            className={`item-card-status ${
              isAvailable ? 'status-badge--available' : 'status-badge--pending'
            }`}
          >
            {item.status}
          </span>
        )}
      </div>

      <div className="item-card-header">
        <h3 className="item-card-title">{item.title}</h3>
        {item.date && <span className="item-card-date">{item.date}</span>}
      </div>

      <p className="item-card-description">{item.description}</p>

      <div className="item-card-footer">
        <p className="item-card-footer-location">{item.location}</p>
        <button
          type="button"
          className="item-card-footer-contact"
          onClick={(e) => {
            e.stopPropagation();
            if (onSelectItem) {
              onSelectItem(item);
            }
          }}
        >
          {isAvailable ? 'This looks like mine' : 'View Details'}
        </button>
      </div>
    </div>
  );
}

export default ItemCard;

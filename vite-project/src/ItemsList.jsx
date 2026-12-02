import ItemCard from './ItemCard.jsx';

function ItemsList({ items, onItemClick }) {
  return (
    <div className="items-row">
      {items.map((item) => (
        <div
          className="items-row-individual-item"
          onClick={() => onItemClick && onItemClick(item)}
          key={item.id}
        >
          <ItemCard item={item} onSelectItem={onItemClick} />
        </div>
      ))}
    </div>
  );
}

export default ItemsList;

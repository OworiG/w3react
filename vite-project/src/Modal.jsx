import './css/Modal.css';

function Modal({ item, onClose }) {
  if (!item) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>✖</button>
        {item.image && <img src={item.image} alt={item.title} />}
        <h2>{item.title}</h2>
        <p>{item.description}</p>
        <p>{item.location}</p>
      </div>
    </div>
  );
}
export default Modal;
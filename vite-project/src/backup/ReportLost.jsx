import './css/ReportLost.css';
import { useState, useRef } from 'react';
import Header from './header';
import Footer from './footer';

const initialFormState = {
  title: '',
  description: '',
  location: '',
  dateLost: '',
  type: '',
  timeLost: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
};

function ReportLost({ onBack, onAddItem }) {
  const [formData, setFormData] = useState(initialFormState);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const changeHandler = (e) => {
    const { name, value } = e.target;
    setFormData((f) => ({
      ...f,
      [name]: value,
    }));
  };

  const handleReset = () => {
    setFormData(initialFormState);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setUploading(true);
      const submitPayload = {
        id: Date.now(),
        title: formData.title,
        description: formData.description,
        location: formData.location,
        image: null,
      };
      if (onAddItem) {
        await onAddItem(submitPayload);
      }
      setUploading(false);
      alert('Item submitted successfully!');
      if (onBack) onBack();
    } catch (err) {
      setUploading(false);
      alert(err.message || 'Submission error');
    }
  };

  return (
    <div className="report-area">
      <Header />
      <div className="report-form">
        <h2>Report Lost Item</h2>
        <br />
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div>
              <label>What was Lost *</label>
              <input
                type="text"
                name="title"
                placeholder="Headphones, Water Bottle, etc."
                value={formData.title}
                onChange={changeHandler}
                required
              />
            </div>
            <br />
            <div>
              <label>Date Lost *</label>
              <input
                type="date"
                name="dateLost"
                value={formData.dateLost}
                onChange={changeHandler}
              />
            </div>
            <br />
            <div>
              <label>Time Lost *</label>
              <input
                type="time"
                name="timeLost"
                value={formData.timeLost}
                onChange={changeHandler}
              />
            </div>
            <br />
            <div>
              <label>Type *</label>
              <select
                name="type"
                value={formData.type}
                onChange={changeHandler}
              >
                <option value="">Select type...</option>
                <option value="Bag">Bag</option>
                <option value="Binder/Notebook">Binder/Notebook</option>
                <option value="Book">Book</option>
                <option value="Cable">Cable</option>
                <option value="Camera">Camera</option>
                <option value="Cash/Check">Cash/Check</option>
                <option value="Clothing">Clothing</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Driver's License/Government or State-issued ID">
                  Driver's License/Government or State-issued ID
                </option>
                <option value="Student ID">Student ID</option>
                <option value="Glasses">Glasses</option>
                <option value="Jewelry">Jewelry</option>
                <option value="Keys">Keys</option>
                <option value="Laptop">Laptop</option>
                <option value="Mobile Phone">Mobile Phone</option>
                <option value="Other">Other</option>
                <option value="Other Electronic Items">
                  Other Electronic Items
                </option>
                <option value="Passport">Passport</option>
                <option value="Shoes">Shoes</option>
                <option value="Skateboard">Skateboard</option>
                <option value="USB">USB</option>
                <option value="Umbrella">Umbrella</option>
                <option value="Wallet">Wallet</option>
              </select>
            </div>
            <br />
            <div>
              <label>Upload Image</label>
              <input type="file" ref={fileInputRef} />
            </div>
            <br />
            <div className="add-info full-width">
              <label>Additional Information</label>
              <textarea
                name="description"
                placeholder="Any details, or information to help identify the item."
                value={formData.description}
                onChange={changeHandler}
              />
            </div>
            <br />
            <div className="full-width">
              <label>Where was it lost? *</label>
              <input
                type="text"
                name="location"
                placeholder="Building, room, etc..."
                value={formData.location}
                onChange={changeHandler}
                required
              />
            </div>
          </div>

          <h2>Your Details</h2>
          <div className="form-grid">
            <div>
              <label>First Name *</label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={changeHandler}
              />
            </div>
            <br />
            <div>
              <label>Last Name *</label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={changeHandler}
              />
            </div>
            <br />
            <div>
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={changeHandler}
              />
            </div>
            <br />
            <div>
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={changeHandler}
              />
            </div>
          </div>

          <button type="submit" className="submit-button" disabled={uploading}>
            {uploading ? 'Submitting...' : 'Submit Lost Item'}
          </button>
         
          <button
            type="button"
            className="back-button"
            onClick={() => onBack && onBack()}
          >
            ← Back to Home
          </button>
           <button
            type="button"
            className="reset-button"
            onClick={handleReset}
            disabled={uploading}
          >
            Reset Form
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
}

export default ReportLost;

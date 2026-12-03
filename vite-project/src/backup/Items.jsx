import React, { useState, useEffect, useRef } from 'react';
import ItemsList from './ItemsList.jsx';
import './css/Items.css';
import Header from './header.jsx';
import Footer from './footer.jsx';

import img1200 from './assets/lostItems/1200.jpeg';
import imgCharger from './assets/lostItems/charger.jpeg';
import imgGlasses from './assets/lostItems/glasses.jpeg';

export const SAMPLE_ITEMS = [
  {
    id: 1,
    title: 'Phone Charger',
    description: 'Black laptop power adapter found near the library desks.',
    location: 'Main Library',
    date: '2026-11-24',
    status: 'Available',
    claimedBy: null,
    image: imgCharger,
  },
  {
    id: 2,
    title: 'Reading Glasses',
    description: 'Pair of dark-framed prescription glasses.',
    location: 'Chapel',
    date: '2026-11-25',
    status: 'Available',
    claimedBy: null,
    image: imgGlasses,
  },
  {
    id: 3,
    title: 'Shoe Boots',
    description: 'Pair of hiking boots left near the bleachers.',
    location: 'Agape Field',
    date: '2026-11-26',
    status: 'Available',
    claimedBy: null,
    image: img1200,
  },
];

function Items({ externalItems, user, onLogout }) {
  // Store items in state so students can claim items or report new ones dynamically
  const [items, setItems] = useState(
    externalItems?.length ? externalItems : SAMPLE_ITEMS
  );

  // Dashboard Tabs: 'browse' | 'my-claims'
  const [activeTab, setActiveTab] = useState('browse');

  // Filter & Search States
  const [inputValue, setInputValue] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedDate, setSelectedDate] = useState('');
  const [searched, setSearched] = useState(false);

  // Modals & Notifications
  const [selectedItem, setSelectedItem] = useState(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [claimNote, setClaimNote] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // Report Lost Item Form State
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [newItemLocation, setNewItemLocation] = useState('Main Library');
  const [newItemDate, setNewItemDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [newItemImagePreview, setNewItemImagePreview] = useState(null);
  const [newItemImageName, setNewItemImageName] = useState('');
  const [imageError, setImageError] = useState('');
  const fileInputRef = useRef(null);

  const studentId = user?.identifier || 'Student';

  const triggerToast = (message) => {
    setToastMsg(message);
    setTimeout(() => setToastMsg(''), 4000);
  };

  // Logout handler with fallback if onLogout prop is not passed
  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    } else {
      window.location.reload();
    }
  };

  // Close modals and autocomplete on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
        closeReportModal();
        setSearched(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Dashboard Summary Metrics
  const availableCount = items.filter((i) => i.status === 'Available').length;
  const myClaimsCount = items.filter((i) => i.claimedBy === studentId).length;

  // Automatically extract unique locations
  const locations = ['All', ...new Set(items.map((item) => item.location))];

  // Combine tab view, text search, location filter, and date filter
  const filteredItems = items.filter((item) => {
    if (activeTab === 'my-claims' && item.claimedBy !== studentId) {
      return false;
    }

    const query = inputValue.trim().toLowerCase();
    const matchesSearch =
      item.title?.toLowerCase().includes(query) ||
      item.description?.toLowerCase().includes(query);
    const matchesLocation =
      selectedLocation === 'All' || item.location === selectedLocation;
    const matchesDate = selectedDate === '' || item.date === selectedDate;

    return matchesSearch && matchesLocation && matchesDate;
  });

  const handleInput = ({ target: { value } }) => {
    setInputValue(value);
    setSearched(false);
  };

  const handleResetFilters = () => {
    setInputValue('');
    setSelectedLocation('All');
    setSelectedDate('');
    setSearched(false);
  };

  // Handle Image Upload & Preview
  const handleImageChange = (e) => {
    setImageError('');
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setImageError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }

    const maxSizeBytes = 5 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setImageError('Image is too large. Please upload a file smaller than 5MB.');
      return;
    }

    setNewItemImageName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewItemImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setNewItemImagePreview(null);
    setNewItemImageName('');
    setImageError('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const closeReportModal = () => {
    setShowReportModal(false);
    setNewItemTitle('');
    setNewItemDesc('');
    setNewItemLocation('Main Library');
    setNewItemDate(new Date().toISOString().split('T')[0]);
    handleRemoveImage();
  };

  // Student submits a claim on a found item
  const handleClaimItem = (itemId) => {
    if (!claimNote.trim()) {
      alert(
        'Please provide a brief proof of ownership (e.g., unique mark, wallpaper, serial number).'
      );
      return;
    }

    setItems((prevItems) =>
      prevItems.map((item) =>
        item.id === itemId
          ? {
              ...item,
              status: 'Claim Pending',
              claimedBy: studentId,
              claimProof: claimNote.trim(),
            }
          : item
      )
    );

    setClaimNote('');
    setSelectedItem(null);
    triggerToast(
      'Claim submitted! Visit the Student Affairs / Security desk with your UCU ID for verification.'
    );
  };

  // Student reports a newly lost item
  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!newItemTitle.trim() || !newItemDesc.trim()) return;

    const reportedItem = {
      id: Date.now(),
      title: `${newItemTitle.trim()} (Lost Report)`,
      description: `${newItemDesc.trim()} — Reported by ${studentId}`,
      location: newItemLocation,
      date: newItemDate,
      status: 'Lost Report',
      claimedBy: studentId,
      image: newItemImagePreview || imgCharger,
    };

    setItems([reportedItem, ...items]);
    closeReportModal();
    triggerToast('Your lost item report has been posted to the dashboard.');
  };

  return (
    <div className="dashboard-wrapper">

      {/* Student Dashboard Welcome Banner */}
      <section
        className="dashboard-banner"
        style={{
          padding: '20px',
          background: '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <div
          style={{
            maxWidth: '1200px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '15px',
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem' }}>
              Student Lost & Found Dashboard
            </h1>
            <p style={{ margin: '4px 0 0', color: '#475569' }}>
              Logged in as <strong>{studentId}</strong>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <button
              type="button"
              className="report-btn"
              onClick={() => setShowReportModal(true)}
              style={{
                padding: '10px 16px',
                background: '#0f172a',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              + Report Lost Item
            </button>

            <button
              type="button"
              className="logout-btn"
              onClick={handleLogoutClick}
              style={{
                padding: '10px 16px',
                background: '#dc2626',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: '600',
              }}
            >
              Logout
            </button>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div
          style={{
            maxWidth: '1200px',
            margin: '20px auto 0',
            display: 'flex',
            gap: '15px',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              background: '#fff',
              padding: '12px 20px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              flex: '1',
              minWidth: '150px',
            }}
          >
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Total Logged Items
            </span>
            <h3 style={{ margin: '4px 0 0', fontSize: '1.4rem' }}>
              {items.length}
            </h3>
          </div>
          <div
            style={{
              background: '#fff',
              padding: '12px 20px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              flex: '1',
              minWidth: '150px',
            }}
          >
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
              Available to Claim
            </span>
            <h3
              style={{
                margin: '4px 0 0',
                fontSize: '1.4rem',
                color: '#16a34a',
              }}
            >
              {availableCount}
            </h3>
          </div>
          <div
            style={{
              background: '#fff',
              padding: '12px 20px',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
              flex: '1',
              minWidth: '150px',
            }}
          >
            <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
              My Claims & Reports
            </span>
            <h3
              style={{
                margin: '4px 0 0',
                fontSize: '1.4rem',
                color: '#2563eb',
              }}
            >
              {myClaimsCount}
            </h3>
          </div>
        </div>
      </section>

      {/* Toast Notification */}
      {toastMsg && (
        <div
          style={{
            maxWidth: '1200px',
            margin: '15px auto 0',
            padding: '12px 16px',
            background: '#dcfce7',
            color: '#166534',
            borderRadius: '6px',
          }}
        >
          {toastMsg}
        </div>
      )}

      {/* Dashboard Navigation Tabs */}
      <div
        style={{
          maxWidth: '1200px',
          margin: '20px auto 0',
          padding: '0 20px',
          display: 'flex',
          gap: '10px',
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab('browse')}
          style={{
            padding: '8px 16px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            background: activeTab === 'browse' ? '#2563eb' : '#fff',
            color: activeTab === 'browse' ? '#fff' : '#1e293b',
            cursor: 'pointer',
          }}
        >
          All Campus Items ({items.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('my-claims')}
          style={{
            padding: '8px 16px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            background: activeTab === 'my-claims' ? '#2563eb' : '#fff',
            color: activeTab === 'my-claims' ? '#fff' : '#1e293b',
            cursor: 'pointer',
          }}
        >
          My Claims & Reports ({myClaimsCount})
        </button>
      </div>

      {/* Controls Container (Search + Filters) */}
      <div className="controls-container">
        <div className="search-div">
          <input
            className="search-bar"
            placeholder="Type to quickly find lost items..."
            value={inputValue}
            onChange={handleInput}
          />
          {filteredItems.length > 0 && inputValue.trim() !== '' && !searched && (
            <ul className="search-result">
              {filteredItems.map((i) => (
                <li
                  className="search-individual-result"
                  tabIndex="0"
                  key={i.id}
                  onKeyDown={({ key }) => {
                    if (key === 'Enter') {
                      setInputValue(i.title);
                      setSearched(true);
                    }
                  }}
                  onClick={() => {
                    setInputValue(i.title);
                    setSearched(true);
                  }}
                >
                  {i.title}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="filter-div">
          <select
            className="location-select"
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc === 'All' ? 'All Locations' : loc}
              </option>
            ))}
          </select>

          <input
            type="date"
            className="date-input"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />

          {(inputValue || selectedLocation !== 'All' || selectedDate) && (
            <button
              type="button"
              className="reset-btn"
              onClick={handleResetFilters}
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Results or Empty State */}
      {filteredItems.length > 0 ? (
        <ItemsList
          items={filteredItems}
          onItemClick={(item) => setSelectedItem(item)}
        />
      ) : (
        <p className="no-results">
          {activeTab === 'my-claims'
            ? 'You have not claimed or reported any items yet.'
            : 'No lost items match your filters.'}
        </p>
      )}

      {/* Item Details & Claim Modal */}
      {selectedItem && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxHeight: '88vh',
              overflowY: 'auto',
            }}
          >
            <h2>{selectedItem.title}</h2>
            <img
              src={selectedItem.image}
              alt={selectedItem.title}
              style={{ maxHeight: '220px', objectFit: 'contain' }}
            />
            <p>{selectedItem.description}</p>
            <p>
              <strong>Location:</strong> {selectedItem.location}
            </p>
            <p>
              <strong>Date:</strong> {selectedItem.date}
            </p>
            <p>
              <strong>Status:</strong>{' '}
              <span
                style={{
                  fontWeight: 'bold',
                  color:
                    selectedItem.status === 'Available' ? '#16a34a' : '#d97706',
                }}
              >
                {selectedItem.status}
              </span>
            </p>

            {/* Claim Action for Available Items */}
            {selectedItem.status === 'Available' ? (
              <div
                style={{
                  marginTop: '15px',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '12px',
                }}
              >
                <label
                  style={{
                    display: 'block',
                    marginBottom: '6px',
                    fontWeight: '600',
                  }}
                >
                  Claim This Item (Enter Proof of Ownership):
                </label>
                <textarea
                  rows="3"
                  placeholder="Describe a unique detail (e.g., sticker on back, lock screen, initials inside)..."
                  value={claimNote}
                  onChange={(e) => setClaimNote(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    marginBottom: '10px',
                    boxSizing: 'border-box',
                  }}
                />
                <button
                  type="button"
                  onClick={() => handleClaimItem(selectedItem.id)}
                  style={{
                    width: '100%',
                    padding: '10px',
                    background: '#16a34a',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    marginBottom: '8px',
                  }}
                >
                  Submit Ownership Claim
                </button>
              </div>
            ) : (
              <p
                style={{
                  background: '#fef3c7',
                  color: '#92400e',
                  padding: '10px',
                  borderRadius: '6px',
                  marginTop: '10px',
                }}
              >
                {selectedItem.claimedBy === studentId
                  ? 'You have already submitted a claim/report for this item.'
                  : 'This item is currently pending verification by another student.'}
              </p>
            )}

            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              style={{ marginTop: '8px' }}
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Report Lost Item Modal (Scrollable Body + Pinned Footer) */}
      {showReportModal && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={closeReportModal}
          style={{
            padding: '16px',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '480px',
              width: '100%',
              maxHeight: '88vh',
              display: 'flex',
              flexDirection: 'column',
              padding: 0,
              overflow: 'hidden',
              textAlign: 'left',
            }}
          >
            {/* Fixed Modal Header */}
            <div
              style={{
                padding: '16px 20px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexShrink: 0,
              }}
            >
              <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
                Report a Lost Item
              </h2>
              <button
                type="button"
                onClick={closeReportModal}
                aria-label="Close modal"
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '1.25rem',
                  cursor: 'pointer',
                  color: '#64748b',
                }}
              >
                ×
              </button>
            </div>

            {/* Form Wrapping Scrollable Content & Fixed Footer */}
            <form
              onSubmit={handleReportSubmit}
              style={{
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: 0,
              }}
            >
              {/* Scrollable Form Fields */}
              <div
                style={{
                  padding: '16px 20px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  flex: 1,
                }}
              >
                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    Item Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., HP Laptop Bag, Student ID Card"
                    value={newItemTitle}
                    onChange={(e) => setNewItemTitle(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                      Last Seen Location
                    </label>
                    <select
                      value={newItemLocation}
                      onChange={(e) => setNewItemLocation(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px',
                        marginTop: '4px',
                        boxSizing: 'border-box',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                      }}
                    >
                      <option value="Main Library">Main Library</option>
                      <option value="Chapel">Chapel</option>
                      <option value="Agape Field">Agape Field</option>
                      <option value="Dining Hall">Mungati Hostels</option>
                      <option value="Technology Park">LectureRm</option>
                    </select>
                  </div>

                  <div style={{ flex: 1 }}>
                    <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                      Date Lost
                    </label>
                    <input
                      type="date"
                      value={newItemDate}
                      onChange={(e) => setNewItemDate(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px',
                        marginTop: '4px',
                        boxSizing: 'border-box',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    Description & Contact Info
                  </label>
                  <textarea
                    rows="2"
                    required
                    placeholder="Color, brand, and your phone number so finders can reach you..."
                    value={newItemDesc}
                    onChange={(e) => setNewItemDesc(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px',
                      marginTop: '4px',
                      boxSizing: 'border-box',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                    }}
                  />
                </div>

                {/* Compact Image Upload Section */}
                <div>
                  <label style={{ fontWeight: '600', fontSize: '0.9rem' }}>
                    Upload Item Photo (Optional)
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    style={{
                      width: '100%',
                      marginTop: '4px',
                      fontSize: '0.85rem',
                    }}
                  />
                  {imageError && (
                    <p
                      style={{
                        color: '#dc2626',
                        fontSize: '0.8rem',
                        margin: '4px 0 0',
                      }}
                    >
                      {imageError}
                    </p>
                  )}

                  {newItemImagePreview && (
                    <div
                      style={{
                        marginTop: '8px',
                        padding: '8px 10px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          minWidth: 0,
                        }}
                      >
                        <img
                          src={newItemImagePreview}
                          alt="Uploaded preview"
                          style={{
                            width: '56px',
                            height: '56px',
                            objectFit: 'cover',
                            borderRadius: '4px',
                            border: '1px solid #e2e8f0',
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <p
                            style={{
                              margin: 0,
                              fontSize: '0.82rem',
                              fontWeight: '600',
                              color: '#1e293b',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {newItemImageName || 'Selected Image'}
                          </p>
                          <span
                            style={{ fontSize: '0.75rem', color: '#16a34a' }}
                          >
                            Ready to attach
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        style={{
                          padding: '5px 10px',
                          fontSize: '0.78rem',
                          background: '#fee2e2',
                          color: '#991b1b',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          flexShrink: 0,
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Pinned Modal Footer - Always Visible */}
              <div
                style={{
                  padding: '12px 20px',
                  borderTop: '1px solid #e2e8f0',
                  background: '#f8fafc',
                  display: 'flex',
                  gap: '10px',
                  flexShrink: 0,
                }}
              >
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: '#2563eb',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  Post Report
                </button>
                <button
                  type="button"
                  onClick={closeReportModal}
                  style={{
                    flex: 1,
                    padding: '10px',
                    background: '#e2e8f0',
                    color: '#1e293b',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontWeight: '600',
                  }}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default Items;

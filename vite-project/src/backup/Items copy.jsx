import React, { useState } from 'react';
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
    date: '2026-11-24', // Use YYYY-MM-DD format to match <input type="date" />
    image: imgCharger,
  },
  {
    id: 2,
    title: 'Reading Glasses',
    description: 'Pair of dark-framed prescription glasses.',
    location: 'Chapel',
    date: '2026-11-25',
    image: imgGlasses,
  },
  {
    id: 3,
    title: 'Shoe Boots',
    description: 'Pair of hiking boots left near the bleachers.',
    location: 'Agape Field',
    date: '2026-11-26',
    image: img1200,
  },

];

function Items({ externalItems }) {
  const [inputValue, setInputValue] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedDate, setSelectedDate] = useState('');
  const [searched, setSearched] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  const activeItems = externalItems || SAMPLE_ITEMS;

  // Automatically extract unique locations for the dropdown menu
  const locations = ['All', ...new Set(activeItems.map((item) => item.location))];

  // Combine text search, location filter, and date filter
  const filteredItems = activeItems.filter((item) => {
    const query = inputValue.toLowerCase();
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query);

    const matchesLocation =
      selectedLocation === 'All' || item.location === selectedLocation;

    const matchesDate = 
      selectedDate === '' || item.date === selectedDate;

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

  return (
    <div>
      <Header />
      
      <div className="controls-container">
            {/* Search Bar */}
          <div className="search-div">
              <input
                className="search-bar"
                placeholder="Type to quickly find lost Items..."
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

            {/* Location and Date Filters */}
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
                <button className="reset-btn" onClick={handleResetFilters}>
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
        <p className="no-results">No lost items match your filters.</p>
      )}

      {/* Item Details Modal */}
      {selectedItem && (
        <div className="modal-backdrop" onClick={() => setSelectedItem(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{selectedItem.title}</h2>
            <img src={selectedItem.image} alt={selectedItem.title} />
            <p>{selectedItem.description}</p>
            <p><strong>Location:</strong> {selectedItem.location}</p>
            <p><strong>Date Found:</strong> {selectedItem.date}</p>
            <button onClick={() => setSelectedItem(null)}>Close</button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default Items;

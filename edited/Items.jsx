import React, { useState } from 'react';
import ItemsList from './ItemsList.jsx';
import ModalManager from './ModalManager.jsx';
import './css/Items.css';

import img1200 from './assets/lostItems/1200.jpeg';
import imgCharger from './assets/lostItems/charger.jpeg';
import imgGlasses from './assets/lostItems/glasses.jpeg';

const SAMPLE_ITEMS = [
  {
    id: 1,
    title: 'Laptop Charger',
    description: 'Black laptop power adapter found near the library desks.',
    location: 'Main Library',
    image: imgCharger,
  },
  {
    id: 2,
    title: 'Reading Glasses',
    description: 'Pair of dark-framed prescription glasses.',
    location: 'Dining Hall',
    image: imgGlasses,
  },
  {
    id: 3,
    title: 'Backpack',
    description: 'Student bag left near the lecture block.',
    location: 'Nkoyoyo Hall',
    image: img1200,
  },
];

export default function Items({ externalItems, onAddItem }) {
  const [items, setItems] = useState(SAMPLE_ITEMS);
  const [inputValue, setInputValue] = useState('');
  const [searched, setSearched] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);

  const activeItems = externalItems || items;

  const filteredItems = activeItems.filter(
    (item) =>
      item.title.toLowerCase().includes(inputValue.toLowerCase()) ||
      item.description.toLowerCase().includes(inputValue.toLowerCase())
  );

  const handleInput = ({ target: { value } }) => {
    setInputValue(value);
    if (filteredItems.length > 1) {
      setSearched(false);
    }
  };

  const handlePostSubmit = (newItem) => {
    if (onAddItem) {
      onAddItem(newItem);
    } else {
      setItems((prev) => [newItem, ...prev]);
    }
  };

  return (
    <div>
      <div className="search-div">
        <input
          className="search-bar"
          placeholder="Search Lost Items"
          value={inputValue}
          onChange={handleInput}
        />
        {filteredItems.length > 1 && inputValue !== '' && !searched && (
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

      <ItemsList
        items={filteredItems}
        onItemClick={(item) => setSelectedItem(item)}
      />

      <ModalManager
        selectedItem={selectedItem}
        onCloseItem={() => setSelectedItem(null)}
        showPostModal={showPostModal}
        onClosePost={() => setShowPostModal(false)}
        onSubmitPost={handlePostSubmit}
      />
    </div>
  );
}

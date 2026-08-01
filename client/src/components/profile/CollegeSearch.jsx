import React, { useState, useRef, useEffect } from 'react';
import { Search, MapPin, Check, ChevronDown } from 'lucide-react';
import { MAHARASHTRA_COLLEGES } from '../../data/maharashtraColleges';
import './CollegeSearch.css';

export default function CollegeSearch({ value, onChange, placeholder = 'Search and select your college...' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const containerRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter colleges based on search query
  const getFilteredColleges = () => {
    const results = {};
    const query = search.toLowerCase().trim();

    Object.keys(MAHARASHTRA_COLLEGES).forEach(city => {
      const matchedColleges = MAHARASHTRA_COLLEGES[city].filter(college =>
        college.toLowerCase().includes(query) || city.toLowerCase().includes(query)
      );

      if (matchedColleges.length > 0) {
        results[city] = matchedColleges;
      }
    });

    return results;
  };

  const filtered = getFilteredColleges();
  const hasResults = Object.keys(filtered).length > 0;

  const handleSelect = (college) => {
    onChange(college);
    setSearch('');
    setIsOpen(false);
  };

  return (
    <div className="college-search-container" ref={containerRef}>
      <div 
        className={`college-search-trigger ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="selected-value">
          {value ? value : <span className="placeholder-text">{placeholder}</span>}
        </span>
        <ChevronDown size={16} className={`arrow-icon ${isOpen ? 'open' : ''}`} />
      </div>

      {isOpen && (
        <div className="college-search-dropdown animate-fade-in">
          <div className="dropdown-search-wrapper">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="dropdown-search-input"
              placeholder="Search by college name or city..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>

          <div className="dropdown-results">
            {hasResults ? (
              Object.keys(filtered).map(city => (
                <div className="city-group" key={city}>
                  <div className="city-group-title">
                    <MapPin size={12} />
                    <span>{city}</span>
                  </div>
                  <div className="city-group-list">
                    {filtered[city].map(college => (
                      <div
                        key={college}
                        className={`college-option-item ${value === college ? 'selected' : ''}`}
                        onClick={() => handleSelect(college)}
                      >
                        <span className="option-label">{college}</span>
                        {value === college && <Check size={14} className="check-icon" />}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <div className="no-results-msg">No engineering colleges found matching "{search}"</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

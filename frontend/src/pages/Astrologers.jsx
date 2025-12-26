import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, X, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import AstrologerCard from '../components/astrologers/AstrologerCard';
import FilterPanel from '../components/astrologers/FilterPanel';
import { astrologersAPI } from '../utils/api';

const Astrologers = () => {
  const [astrologers, setAstrologers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    specialization: [],
    expertise: [],
    language: [],
    isOnline: null
  });

  const [sortBy, setSortBy] = useState('rating');

  /* ================= FETCH FROM BACKEND ================= */
  useEffect(() => {
    fetchAstrologers();
  }, [filters, sortBy, searchQuery]);

  const fetchAstrologers = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();

      if (filters.specialization.length)
        params.append('specializations', filters.specialization.join(','));

      if (filters.expertise.length)
        params.append('expertise', filters.expertise.join(','));

      if (filters.language.length)
        params.append('languages', filters.language.join(','));

      if (filters.isOnline !== null)
        params.append('isOnline', filters.isOnline);

      if (sortBy)
        params.append('sortBy', sortBy);

      if (searchQuery)
        params.append('search', searchQuery);

      const response = await astrologersAPI.getAll(params);
      setAstrologers(response.data);
    } catch (error) {
      console.error('Error fetching astrologers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /* ================= FILTER HANDLERS ================= */
  const handleFilterChange = (filterName, value) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
  };

  const clearAllFilters = () => {
    setFilters({
      specialization: [],
      expertise: [],
      language: [],
      isOnline: null
    });
    setSearchQuery('');
    setSortBy('rating');
  };

  const hasActiveFilters =
    filters.specialization.length > 0 ||
    filters.expertise.length > 0 ||
    filters.language.length > 0 ||
    filters.isOnline !== null ||
    searchQuery ||
    sortBy !== 'rating';

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl mt-20 font-bold text-gray-800 mb-2">
            Our Expert Astrologers
          </h1>
          <p className="text-gray-600">
            Connect with verified astrologers specializing in various fields
          </p>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 justify-between">

            {/* Search */}
            <div className="flex-1 max-w-xl relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search astrologers..."
                className="w-full pl-12 pr-10 py-3 border rounded-lg focus:ring-2 focus:ring-yellow-200"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              )}
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-5 py-3 bg-yellow-500 text-white rounded-lg"
              >
                <Filter className="w-5 h-5" />
                Filters
                {hasActiveFilters && (
                  <span className="bg-white text-yellow-600 px-2 rounded-full text-xs">
                    {filters.specialization.length +
                      filters.expertise.length +
                      filters.language.length +
                      (filters.isOnline !== null ? 1 : 0)}
                  </span>
                )}
                {showFilters ? <ChevronUp /> : <ChevronDown />}
              </button>

              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  className="px-5 py-3 bg-gray-100 rounded-lg"
                >
                  Clear All
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-6 overflow-hidden"
            >
              <FilterPanel
                filters={filters}
                onFilterChange={handleFilterChange}
                onSortChange={setSortBy}
                sortBy={sortBy}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Content */}
        {isLoading ? (
          <div className="flex flex-col items-center py-20 bg-white rounded-xl shadow">
            <Loader2 className="w-10 h-10 animate-spin text-yellow-500" />
            <p className="mt-4 text-gray-600">Loading astrologers...</p>
          </div>
        ) : astrologers.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl shadow">
            <h3 className="text-xl font-bold">No astrologers found</h3>
            <p className="text-gray-600 mt-2">Try changing filters</p>
          </div>
        ) : (
          <>
            <h2 className="text-xl font-bold mb-4">
              {astrologers.length} Astrologers Found
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              <AnimatePresence>
                {astrologers.map((astrologer, i) => (
                  <motion.div
                    key={astrologer._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                  >
                    <AstrologerCard astrologer={astrologer} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Astrologers;

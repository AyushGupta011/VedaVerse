import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import AstrologerCard from '../components/astrologers/AstrologerCard';
import FilterPanel from '../components/astrologers/FilterPanel';
import {
  HairlineDraw,
  RevealText,
  StaggerGroup,
  StaggerItem,
} from '../components/common/MotionPrimitives';
import { astrologersAPI } from '../utils/api';

const Astrologers = () => {
  const [astrologers, setAstrologers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSlowLoad, setIsSlowLoad] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    specialization: [],
    expertise: [],
    language: [],
    isOnline: null,
  });

  const [sortBy, setSortBy] = useState('rating');

  useEffect(() => {
    fetchAstrologers();
  }, [filters, sortBy, searchQuery]);

  const fetchAstrologers = async () => {
    setIsLoading(true);
    setFetchError('');
    setIsSlowLoad(false);
    const slowTimer = setTimeout(() => setIsSlowLoad(true), 4000);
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
      setAstrologers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error fetching astrologers:', error);
      setFetchError('Could not load astrologers right now. The server may still be waking up.');
    } finally {
      clearTimeout(slowTimer);
      setIsSlowLoad(false);
      setIsLoading(false);
    }
  };

  const handleFilterChange = (filterName, value) => {
    setFilters((prev) => ({ ...prev, [filterName]: value }));
  };

  const clearAllFilters = () => {
    setFilters({
      specialization: [],
      expertise: [],
      language: [],
      isOnline: null,
    });
    setSearchQuery('');
    setSortBy('rating');
  };

  const activeFilterCount =
    filters.specialization.length +
    filters.expertise.length +
    filters.language.length +
    (filters.isOnline !== null ? 1 : 0);

  const hasActiveFilters = activeFilterCount > 0 || Boolean(searchQuery) || sortBy !== 'rating';

  return (
    <div className="vv-page min-h-screen pt-16 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="pb-8 mb-8">
          <RevealText className="vv-mono text-[11px] uppercase tracking-[0.16em] text-[#c8a25f] mb-2">
            Directory
          </RevealText>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h1 className="vv-serif text-4xl sm:text-5xl font-normal text-[#f5efe6]">
                <RevealText delay={0.08}>Astrologers</RevealText>
              </h1>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.18 }}
                className="text-sm text-[#b7aea0] mt-1.5"
              >
                Filter Vedic specialists by discipline, language, experience, and live availability.
              </motion.p>
            </div>
            {!isLoading && (
              <p className="vv-mono text-xs text-[#7d7468]">
                {astrologers.length} {astrologers.length === 1 ? 'SPECIALIST' : 'SPECIALISTS'}
              </p>
            )}
          </div>
          <HairlineDraw delay={0.22} className="mt-8" />
        </div>

        {/* Search & Filter Toolbar */}
        <div className="vv-panel rounded-xl p-3 mb-6">
          <div className="flex flex-col md:flex-row gap-2.5 justify-between">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7d7468]" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, expertise, or focus area..."
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#1b1916] border border-[rgba(237,227,206,0.09)] rounded-lg text-[#f5efe6] placeholder:text-[#7d7468] focus:outline-none focus:border-[rgba(200,162,95,0.45)] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7d7468] hover:text-[#f5efe6] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowFilters((prev) => !prev)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                  showFilters || activeFilterCount > 0
                    ? 'bg-[rgba(200,162,95,0.14)] text-[#d9b878] border-[rgba(200,162,95,0.4)]'
                    : 'bg-[#1b1916] text-[#f5efe6] border-[rgba(237,227,206,0.1)] hover:border-[rgba(237,227,206,0.22)]'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="vv-mono px-1.5 py-0.5 rounded bg-[rgba(200,162,95,0.22)] text-[10px] font-medium">
                    {activeFilterCount}
                  </span>
                )}
                {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-3.5 py-2.5 rounded-lg text-sm font-medium text-[#b7aea0] hover:text-[#f5efe6] hover:bg-[#1b1916] transition-colors cursor-pointer"
                >
                  Reset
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
              transition={{ duration: 0.2 }}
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

        {/* Grid */}
        {isLoading ? (
          <div className="space-y-4">
            {isSlowLoad && (
              <p className="vv-mono text-[11px] uppercase tracking-wider text-[#d4b06c] text-center">
                Waking up server — this can take up to 30–50 seconds on free hosting...
              </p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="vv-card rounded-xl p-5 animate-pulse space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#1b1916]" />
                    <div className="space-y-2 flex-1">
                      <div className="h-4 w-32 bg-[#1b1916] rounded" />
                      <div className="h-3 w-20 bg-[#1b1916] rounded" />
                    </div>
                  </div>
                  <div className="h-10 bg-[#1b1916] rounded" />
                  <div className="h-9 bg-[#1b1916] rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        ) : fetchError ? (
          <div className="vv-card rounded-xl py-14 px-4 text-center">
            <h3 className="vv-serif text-2xl text-[#f5efe6]">Unable to load specialists</h3>
            <p className="text-sm text-[#7d7468] mt-1 mb-5">{fetchError}</p>
            <button
              type="button"
              onClick={fetchAstrologers}
              className="vv-btn-gold px-5 py-2.5 rounded-lg text-sm cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : astrologers.length === 0 ? (
          <div className="vv-card rounded-xl py-16 px-4 text-center">
            <h3 className="vv-serif text-2xl text-[#f5efe6]">No matching astrologers</h3>
            <p className="text-sm text-[#7d7468] mt-1 mb-5">
              Try adjusting your search query or clearing active filters.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="vv-btn-ghost px-4 py-2 rounded-lg text-sm font-medium cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <StaggerGroup className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" stagger={0.055}>
            {astrologers.map((astrologer) => (
              <StaggerItem key={astrologer._id} className="h-full">
                <AstrologerCard astrologer={astrologer} />
              </StaggerItem>
            ))}
          </StaggerGroup>
        )}
      </div>
    </div>
  );
};

export default Astrologers;

import React from 'react';
import { X, Star, Clock, IndianRupee } from 'lucide-react';

const FilterPanel = ({ filters, onFilterChange, onSortChange, sortBy = 'rating' }) => {
  const specializations = [
    { value: 'love', label: 'Love & Relationships' },
    { value: 'career', label: 'Career' },
    { value: 'health', label: 'Health' },
    { value: 'marriage', label: 'Marriage' },
    { value: 'finance', label: 'Finance' },
    { value: 'education', label: 'Education' },
    { value: 'family', label: 'Family' },
    { value: 'business', label: 'Business' },
  ];

  const expertiseOptions = [
    'Vedic Astrology',
    'Numerology',
    'Tarot Reading',
    'KP Astrology',
    'Western Astrology',
    'Lal Kitab',
    'Palmistry',
    'Gemology',
  ];

  const languageOptions = [
    'Hindi',
    'English',
    'Bengali',
    'Tamil',
    'Telugu',
    'Marathi',
    'Gujarati',
    'Punjabi',
  ];

  const sortOptions = [
    { value: 'rating', label: 'Highest rated', icon: Star },
    { value: 'experience', label: 'Most experienced', icon: Clock },
    { value: 'price_low', label: 'Rate: low to high', icon: IndianRupee },
    { value: 'price_high', label: 'Rate: high to low', icon: IndianRupee },
  ];

  const toggleItem = (key, value) => {
    const current = filters[key] || [];
    const next = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    onFilterChange(key, next);
  };

  const clearFilters = () => {
    onFilterChange('specialization', []);
    onFilterChange('expertise', []);
    onFilterChange('language', []);
    onFilterChange('isOnline', null);
    onSortChange('rating');
  };

  const hasActiveFilters =
    (filters.specialization?.length || 0) > 0 ||
    (filters.expertise?.length || 0) > 0 ||
    (filters.language?.length || 0) > 0 ||
    filters.isOnline !== null;

  return (
    <div className="vv-panel rounded-xl p-5">
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-[rgba(237,227,206,0.08)]">
        <div>
          <h3 className="text-sm font-medium text-[#f5efe6]">Refine directory</h3>
          <p className="text-xs text-[#7d7468] mt-0.5">
            Combine focus area, methodology, language, and status
          </p>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-medium text-[#d4b06c] hover:text-[#e2c68c] underline underline-offset-4 cursor-pointer"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Sort */}
        <div>
          <h4 className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#7d7468] mb-2.5">
            Sort by
          </h4>
          <div className="space-y-1.5">
            {sortOptions.map((option) => {
              const Icon = option.icon;
              const isActive = sortBy === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onSortChange(option.value)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[rgba(200,162,95,0.14)] text-[#d9b878] border-[rgba(200,162,95,0.4)]'
                      : 'bg-[#1b1916] text-[#b7aea0] border-[rgba(237,227,206,0.08)] hover:text-[#f5efe6] hover:border-[rgba(237,227,206,0.18)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Specializations */}
        <div>
          <h4 className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#7d7468] mb-2.5">
            Focus area
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {specializations.map((spec) => {
              const isActive = filters.specialization?.includes(spec.value);
              return (
                <button
                  key={spec.value}
                  type="button"
                  onClick={() => toggleItem('specialization', spec.value)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[rgba(200,162,95,0.16)] text-[#d9b878] border-[rgba(200,162,95,0.42)]'
                      : 'bg-[#1b1916] text-[#b7aea0] border-[rgba(237,227,206,0.08)] hover:text-[#f5efe6]'
                  }`}
                >
                  {spec.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Expertise */}
        <div>
          <h4 className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#7d7468] mb-2.5">
            Methodology
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {expertiseOptions.map((exp) => {
              const isActive = filters.expertise?.includes(exp);
              return (
                <button
                  key={exp}
                  type="button"
                  onClick={() => toggleItem('expertise', exp)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[rgba(200,162,95,0.16)] text-[#d9b878] border-[rgba(200,162,95,0.42)]'
                      : 'bg-[#1b1916] text-[#b7aea0] border-[rgba(237,227,206,0.08)] hover:text-[#f5efe6]'
                  }`}
                >
                  {exp}
                </button>
              );
            })}
          </div>
        </div>

        {/* Languages & Availability */}
        <div className="space-y-5">
          <div>
            <h4 className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#7d7468] mb-2.5">
              Languages
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {languageOptions.map((lang) => {
                const isActive = filters.language?.includes(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleItem('language', lang)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#f5efe6] text-[#120f0a] border-[#f5efe6]'
                        : 'bg-[#1b1916] text-[#b7aea0] border-[rgba(237,227,206,0.08)] hover:text-[#f5efe6]'
                    }`}
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="vv-mono text-[10px] uppercase tracking-[0.14em] text-[#7d7468] mb-2.5">
              Availability
            </h4>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { value: true, label: 'Online only' },
                { value: null, label: 'All' },
              ].map((option) => {
                const isActive = filters.isOnline === option.value;
                return (
                  <button
                    key={option.label}
                    type="button"
                    onClick={() => onFilterChange('isOnline', option.value)}
                    className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#f5efe6] text-[#120f0a] border-[#f5efe6]'
                        : 'bg-[#1b1916] text-[#b7aea0] border-[rgba(237,227,206,0.08)] hover:text-[#f5efe6]'
                    }`}
                  >
                    {option.value === true && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isActive ? 'bg-emerald-600' : 'bg-emerald-400'
                        }`}
                      />
                    )}
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Active filter chips */}
      {hasActiveFilters && (
        <div className="mt-5 pt-4 border-t border-[rgba(237,227,206,0.08)] flex flex-wrap items-center gap-1.5">
          <span className="vv-mono text-[10px] uppercase tracking-wider text-[#7d7468] mr-1">
            Active
          </span>
          {filters.specialization?.map((spec) => (
            <button
              key={spec}
              type="button"
              onClick={() => toggleItem('specialization', spec)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#1b1916] text-[#f5efe6] border border-[rgba(237,227,206,0.12)] text-[11px] cursor-pointer"
            >
              {specializations.find((s) => s.value === spec)?.label || spec}
              <X className="w-3 h-3 text-[#7d7468]" />
            </button>
          ))}
          {filters.expertise?.map((exp) => (
            <button
              key={exp}
              type="button"
              onClick={() => toggleItem('expertise', exp)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#1b1916] text-[#f5efe6] border border-[rgba(237,227,206,0.12)] text-[11px] cursor-pointer"
            >
              {exp}
              <X className="w-3 h-3 text-[#7d7468]" />
            </button>
          ))}
          {filters.language?.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => toggleItem('language', lang)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#1b1916] text-[#f5efe6] border border-[rgba(237,227,206,0.12)] text-[11px] cursor-pointer"
            >
              {lang}
              <X className="w-3 h-3 text-[#7d7468]" />
            </button>
          ))}
          {filters.isOnline !== null && (
            <button
              type="button"
              onClick={() => onFilterChange('isOnline', null)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-[#1b1916] text-[#f5efe6] border border-[rgba(237,227,206,0.12)] text-[11px] cursor-pointer"
            >
              {filters.isOnline ? 'Online only' : 'Offline included'}
              <X className="w-3 h-3 text-[#7d7468]" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default FilterPanel;

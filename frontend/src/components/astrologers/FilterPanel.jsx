import React, { useState } from 'react';
import { Filter, X, Star, Clock, DollarSign, Globe } from 'lucide-react';

const FilterPanel = ({ filters, onFilterChange, onSortChange }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const specializations = [
    { value: 'love', label: 'Love & Relationships' },
    { value: 'career', label: 'Career' },
    { value: 'health', label: 'Health' },
    { value: 'marriage', label: 'Marriage' },
    { value: 'finance', label: 'Finance' },
    { value: 'education', label: 'Education' },
    { value: 'family', label: 'Family' },
    { value: 'business', label: 'Business' }
  ];

  const expertiseOptions = [
    'Vedic Astrology', 'Numerology', 'Tarot Reading', 'KP Astrology',
    'Western Astrology', 'Lal Kitab', 'Palmistry', 'Gemology'
  ];

  const languageOptions = ['Hindi', 'English', 'Bengali', 'Tamil', 'Telugu', 'Marathi', 'Gujarati', 'Punjabi'];

  const sortOptions = [
    { value: 'rating', label: 'Highest Rating', icon: Star },
    { value: 'experience', label: 'Most Experienced', icon: Clock },
    { value: 'price_low', label: 'Price: Low to High', icon: DollarSign },
    { value: 'price_high', label: 'Price: High to Low', icon: DollarSign }
  ];

  const handleSpecializationChange = (value) => {
    const newSpecializations = filters.specialization?.includes(value)
      ? filters.specialization.filter(s => s !== value)
      : [...(filters.specialization || []), value];
    
    onFilterChange('specialization', newSpecializations);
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
    <div className="bg-white rounded-xl shadow-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
        <div className="flex items-center space-x-3">
          <Filter className="w-6 h-6 text-yellow-600" />
          <div>
            <h3 className="text-xl font-bold text-gray-800">Filters & Sorting</h3>
            {hasActiveFilters && (
              <p className="text-sm text-gray-500 mt-1">
                {filters.specialization?.length + filters.expertise?.length + filters.language?.length + (filters.isOnline !== null ? 1 : 0)} active filters
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-3">
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              <X className="w-4 h-4" />
              <span>Clear All</span>
            </button>
          )}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="md:hidden text-gray-600 hover:text-gray-800"
          >
            {isExpanded ? <X className="w-6 h-6" /> : <Filter className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Layout */}
      <div className={`md:hidden ${isExpanded ? 'block' : 'hidden'} space-y-8`}>
        {/* Sorting */}
        <div className="space-y-4">
          <h4 className="font-bold text-gray-800 text-lg">Sort By</h4>
          <div className="grid grid-cols-2 gap-3">
            {sortOptions.map((option) => {
              const Icon = option.icon;
              const isActive = filters.sortBy === option.value;
              
              return (
                <button
                  key={option.value}
                  onClick={() => onSortChange(option.value)}
                  className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg border transition-all ${
                    isActive
                      ? 'border-yellow-500 bg-yellow-50 text-yellow-700 shadow-sm'
                      : 'border-gray-200 hover:border-yellow-300 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm font-medium">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Online Status */}
        <div className="space-y-4">
          <h4 className="font-bold text-gray-800 text-lg">Availability</h4>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: true, label: 'Online Now', color: 'bg-green-500' },
              { value: false, label: 'All Astrologers', color: 'bg-gray-400' }
            ].map((option) => (
              <button
                key={option.label}
                onClick={() => onFilterChange('isOnline', option.value)}
                className={`flex items-center justify-center space-x-2 px-4 py-3 rounded-lg border transition-all ${
                  filters.isOnline === option.value
                    ? 'border-green-500 bg-green-50 text-green-700 shadow-sm'
                    : 'border-gray-200 hover:border-green-300 hover:bg-gray-50'
                }`}
              >
                <div className={`w-3 h-3 rounded-full ${option.color}`} />
                <span className="text-sm font-medium">{option.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Specializations */}
        <div className="space-y-4">
          <h4 className="font-bold text-gray-800 text-lg">Specializations</h4>
          <div className="grid grid-cols-2 gap-2">
            {specializations.map((spec) => {
              const isActive = filters.specialization?.includes(spec.value);
              
              return (
                <button
                  key={spec.value}
                  onClick={() => handleSpecializationChange(spec.value)}
                  className={`flex items-center justify-between px-4 py-3 rounded-lg border transition-all ${
                    isActive
                      ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                      : 'border-gray-200 hover:border-yellow-300 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-sm text-left">{spec.label}</span>
                  {isActive && (
                    <div className="w-2 h-2 rounded-full bg-yellow-500 ml-2" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Expertise */}
        <div className="space-y-4">
          <h4 className="font-bold text-gray-800 text-lg">Expertise</h4>
          <div className="grid grid-cols-2 gap-2">
            {expertiseOptions.map((expertise) => {
              const isActive = filters.expertise?.includes(expertise);
              
              return (
                <button
                  key={expertise}
                  onClick={() => {
                    const newExpertise = isActive
                      ? filters.expertise.filter(e => e !== expertise)
                      : [...(filters.expertise || []), expertise];
                    onFilterChange('expertise', newExpertise);
                  }}
                  className={`text-left px-4 py-3 rounded-lg border transition-all ${
                    isActive
                      ? 'border-yellow-500 bg-yellow-50 text-yellow-700'
                      : 'border-gray-200 hover:border-yellow-300 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-sm">{expertise}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Languages */}
        <div className="space-y-4">
          <h4 className="font-bold text-gray-800 text-lg flex items-center">
            <Globe className="w-5 h-5 mr-2" />
            Languages
          </h4>
          <div className="flex flex-wrap gap-2">
            {languageOptions.map((language) => {
              const isActive = filters.language?.includes(language);
              
              return (
                <button
                  key={language}
                  onClick={() => {
                    const newLanguages = isActive
                      ? filters.language.filter(l => l !== language)
                      : [...(filters.language || []), language];
                    onFilterChange('language', newLanguages);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-yellow-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {language}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Desktop Layout */}
      <div className="hidden md:grid md:grid-cols-3 lg:grid-cols-4 gap-6">
        {/* Sorting */}
        <div className="space-y-4">
          <h4 className="font-bold text-gray-800 text-lg">Sort By</h4>
          <div className="space-y-3">
            {sortOptions.map((option) => {
              const Icon = option.icon;
              const isActive = filters.sortBy === option.value;
              
              return (
                <button
                  key={option.value}
                  onClick={() => onSortChange(option.value)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg border transition-all ${
                    isActive
                      ? 'border-yellow-500 bg-yellow-50 text-yellow-700 shadow-sm'
                      : 'border-gray-200 hover:border-yellow-300 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm font-medium text-left">{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Specializations */}
        <div className="space-y-4">
          <h4 className="font-bold text-gray-800 text-lg">Specializations</h4>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
            {specializations.map((spec) => {
              const isActive = filters.specialization?.includes(spec.value);
              
              return (
                <button
                  key={spec.value}
                  onClick={() => handleSpecializationChange(spec.value)}
                  className={`w-full flex items-center justify-between px-4 py-2 rounded-lg transition-all ${
                    isActive
                      ? 'bg-yellow-50 text-yellow-700'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <span className="text-sm text-left">{spec.label}</span>
                  {isActive && (
                    <div className="w-2 h-2 rounded-full bg-yellow-500 ml-2 flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Expertise */}
        <div className="space-y-4">
          <h4 className="font-bold text-gray-800 text-lg">Expertise</h4>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
            {expertiseOptions.map((expertise) => {
              const isActive = filters.expertise?.includes(expertise);
              
              return (
                <button
                  key={expertise}
                  onClick={() => {
                    const newExpertise = isActive
                      ? filters.expertise.filter(e => e !== expertise)
                      : [...(filters.expertise || []), expertise];
                    onFilterChange('expertise', newExpertise);
                  }}
                  className={`w-full text-left px-4 py-2 rounded-lg transition-all ${
                    isActive
                      ? 'bg-yellow-50 text-yellow-700'
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <span className="text-sm">{expertise}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Languages & Availability */}
        <div className="space-y-6">
          {/* Languages */}
          <div className="space-y-4">
            <h4 className="font-bold text-gray-800 text-lg flex items-center">
              <Globe className="w-5 h-5 mr-2" />
              Languages
            </h4>
            <div className="flex flex-wrap gap-2">
              {languageOptions.map((language) => {
                const isActive = filters.language?.includes(language);
                
                return (
                  <button
                    key={language}
                    onClick={() => {
                      const newLanguages = isActive
                        ? filters.language.filter(l => l !== language)
                        : [...(filters.language || []), language];
                      onFilterChange('language', newLanguages);
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-yellow-500 text-white shadow-sm'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {language}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Availability */}
          <div className="space-y-4">
            <h4 className="font-bold text-gray-800 text-lg">Availability</h4>
            <div className="space-y-3">
              {[
                { value: true, label: 'Online Now', color: 'bg-green-500' },
                { value: false, label: 'All Astrologers', color: 'bg-gray-400' }
              ].map((option) => (
                <button
                  key={option.label}
                  onClick={() => onFilterChange('isOnline', option.value)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg border transition-all ${
                    filters.isOnline === option.value
                      ? 'border-green-500 bg-green-50 text-green-700 shadow-sm'
                      : 'border-gray-200 hover:border-green-300 hover:bg-gray-50'
                  }`}
                >
                  <div className={`w-3 h-3 rounded-full ${option.color} flex-shrink-0`} />
                  <span className="text-sm font-medium text-left">{option.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Active Filters - Only show on desktop and when expanded on mobile */}
      {hasActiveFilters && (
        <div className="mt-8 pt-6 border-t border-gray-200">
          <h4 className="font-bold text-gray-700 mb-4">Active Filters</h4>
          <div className="flex flex-wrap gap-3">
            {filters.specialization?.map((spec) => (
              <div
                key={spec}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full text-sm"
              >
                <span>{specializations.find(s => s.value === spec)?.label || spec}</span>
                <button
                  onClick={() => handleSpecializationChange(spec)}
                  className="text-yellow-600 hover:text-yellow-800 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            
            {filters.expertise?.map((exp) => (
              <div
                key={exp}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm"
              >
                <span>{exp}</span>
                <button
                  onClick={() => {
                    const newExpertise = filters.expertise.filter(e => e !== exp);
                    onFilterChange('expertise', newExpertise);
                  }}
                  className="text-blue-600 hover:text-blue-800 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            
            {filters.language?.map((lang) => (
              <div
                key={lang}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-800 rounded-full text-sm"
              >
                <span>{lang}</span>
                <button
                  onClick={() => {
                    const newLanguages = filters.language.filter(l => l !== lang);
                    onFilterChange('language', newLanguages);
                  }}
                  className="text-green-600 hover:text-green-800 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            
            {filters.isOnline !== null && (
              <div className="inline-flex items-center space-x-2 px-4 py-2 bg-purple-100 text-purple-800 rounded-full text-sm">
                <span>{filters.isOnline ? 'Online Only' : 'All Statuses'}</span>
                <button
                  onClick={() => onFilterChange('isOnline', null)}
                  className="text-purple-600 hover:text-purple-800 ml-1"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterPanel;
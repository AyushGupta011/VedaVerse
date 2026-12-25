import Astrologer from '../models/Astrologer.js';
import { getCache, setCache, invalidateCacheByPrefix } from '../utils/redisClient.js';

const CACHE_PREFIX = 'astrologers:';
const LIST_TTL_SECONDS = 300; // 5 minutes
const DETAIL_TTL_SECONDS = 300;

const buildListCacheKey = (query = {}) => {
  const normalized = Object.keys(query)
    .sort()
    .reduce((acc, key) => {
      if (query[key] !== undefined && query[key] !== '') {
        acc[key] = String(query[key]).trim().toLowerCase();
      }
      return acc;
    }, {});
  return `${CACHE_PREFIX}list:${JSON.stringify(normalized)}`;
};

// Get all astrologers with filters (Redis cached)
export const getAllAstrologers = async (req, res) => {
  try {
    const cacheKey = buildListCacheKey(req.query);
    const cached = await getCache(cacheKey);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json(cached);
    }

    const { specializations, expertise, languages, isOnline, sortBy, search } = req.query;
    const filter = {};
    if (specializations) {
      filter.specializations = { $in: specializations.split(',') };
    }
    if (expertise) {
      filter.expertise = { $in: expertise.split(',') };
    }
    if (languages) {
      filter.languages = { $in: languages.split(',') };
    }
    if (isOnline !== undefined) {
      filter.isOnline = isOnline === 'true';
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { about: { $regex: search, $options: 'i' } },
        { expertise: { $in: [new RegExp(search, 'i')] } },
        { specializations: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const sortOption = {};
    if (sortBy === 'rating') {
      sortOption.rating = -1;
    } else if (sortBy === 'price_low') {
      sortOption.pricePerMinute = 1;
    } else if (sortBy === 'price_high') {
      sortOption.pricePerMinute = -1;
    } else if (sortBy === 'experience') {
      sortOption.experience = -1;
    }

    const astrologers = await Astrologer.find(filter)
      .populate('userId', 'name email')
      .sort(sortOption)
      .lean();

    await setCache(cacheKey, astrologers, LIST_TTL_SECONDS);
    res.set('X-Cache', 'MISS');
    return res.json(astrologers);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Get astrologer by ID (Redis cached)
export const getAstrologerById = async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = `${CACHE_PREFIX}detail:${id}`;
    const cached = await getCache(cacheKey);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json(cached);
    }

    const astrologer = await Astrologer.findById(id)
      .populate('userId', 'name email')
      .lean();
    if (!astrologer) {
      return res.status(404).json({ message: 'Astrologer not found' });
    }

    await setCache(cacheKey, astrologer, DETAIL_TTL_SECONDS);
    res.set('X-Cache', 'MISS');
    return res.json(astrologer);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Update astrologer status (admin only) & invalidate cache
export const updateAstrologerStatus = async (req, res) => {
  try {
    const { isOnline, isAvailable } = req.body;
    const astrologer = await Astrologer.findByIdAndUpdate(
      req.params.id,
      { isOnline, isAvailable },
      { new: true }
    );
    await invalidateCacheByPrefix(CACHE_PREFIX);
    return res.json(astrologer);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};


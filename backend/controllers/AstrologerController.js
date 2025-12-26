import Astrologer from '../models/Astrologer.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import auth from '../middleware/auth.js';

// Get all astrologers with filters
export const getAllAstrologers = async (req, res) => {
try{
    const {specializations, expertise, languages, isOnline, sortBy,search} = req.query;
    let filter = {};
    if (specializations) {
      filter.specializations = { 
        $in: specializations.split(",") 
      };
    }

    if (expertise) {
      filter.expertise = { 
        $in: expertise.split(",") 
      };
    }

    if (languages) {
      filter.languages = { 
        $in: languages.split(",") 
      };
    }

    if (isOnline !== undefined) {
      filter.isOnline = isOnline === "true";
    }
       if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { about: { $regex: search, $options: 'i' } },
        { expertise: { $in: [new RegExp(search, 'i')] } },
        { specializations: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    let sortOption = {};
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
    .populate('userId','name email')
    .sort(sortOption);

    res.json(astrologers);

} catch(error){
    res.status(500).json({message:error.message});
}
};

// Get astrologer by ID
export const getAstrologerById = async (req, res) => {
    try{
        const {id} = req.params;
        const astrologer = await Astrologer.findById(id).populate('userId','name email');
        if(!astrologer){
            return  res.status(404).json({message:"Astrologer not found"});
        }
        res.json(astrologer);
    } catch(error){
        res.status(500).json({message:error.message});
    }
};

// Update astrologer status (admin only)
export const updateAstrologerStatus = async (req, res) => {
    try{
        const {isOnline, isAvailable} = req.body;
         const astrologer = await Astrologer.findByIdAndUpdate(req.params.id, { isOnline, isAvailable }, { new: true });

         res.json(astrologer);
    } catch(error){
        res.status(500).json({message:error.message});
    }
}


import Chat from '../models/Chat.js';
import User from '../models/User.js';
import Astrologer from '../models/Astrologer.js';
import dotenv from 'dotenv';
dotenv.config();
import { aiQueue } from '../queues/aiQueue.js';
import { invalidateCacheByPrefix } from '../utils/redisClient.js';




export const ChatController =  async (req, res) =>  {
    try{
        const {astrologerId}= req.body
        const astrologerData= await Astrologer.findById(astrologerId);
        if(!astrologerData){
            return res.status(400).json({message:"Astrologer not found"});
        }
        if(!astrologerData.isOnline || !astrologerData.isAvailable){
            return res.status(400).json({message:"Astrologer is currently offline or busy. Please try another astrologer."});
        }

        const user =await User.findById(req.user.id);
         if(user.wallet < astrologerData.pricePerMinute * 5) { // Minimum 5 minutes
       return res.status(400).json({ 
        message: `Insufficient wallet balance. Minimum ₹${astrologerData.pricePerMinute * 5} required for 5 minutes chat.`,
        requiredAmount: astrologerData.pricePerMinute * 5,
        currentBalance: user.wallet
      });
    }
        // Deduct initial amount for 5 minutes
    const initialDeduction = astrologerData.pricePerMinute * 5;
    user.wallet -= initialDeduction;
    await user.save();
    
    // Create new chat session
    const newChat = new Chat({
        userId: user._id,
        astrologerId: astrologerData._id,
        status: 'active',
        startTime: new Date(),
        messages: []
    });
    await newChat.save();
    const userDetails = {
      name: user.name,
      dateOfBirth: user.dateOfBirth,
      timeOfBirth: user.timeOfBirth,
      placeOfBirth: user.placeOfBirth
    };

    const aiGreeting = astrologerData.aiPersonality.greeting;
    
    newChat.messages.push({
      sender: 'astrologer',
      message: aiGreeting
    });

    await newChat.save();

    // Emit greeting via Socket.IO
    const io = req.app.get('io');
    io.to(newChat._id.toString()).emit('receive_message', {
      chatId: newChat._id,
      sender: 'astrologer',
      message: aiGreeting,
      astrologerName: astrologerData.name,
      astrologerImage: astrologerData.profileImage,
      timestamp: new Date()
    });
    
    return res.status(201).json({
chat:{_id: newChat._id},
      success: true,
      astrologer: {
        name: astrologerData.name,
        profileImage: astrologerData.profileImage,
        isOnline: astrologerData.isOnline,
        specializations: astrologerData.specializations,
        pricePerMinute: astrologerData.pricePerMinute
      }
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
}

//send message
export const sendMessageController = async (req, res) => {
    try{
        const { message } = req.body;

        const chat = await Chat.findById(req.params.chatId);
        if (!chat) {
            return res.status(404).json({ message: "Chat not found" });
        }

        if (chat.status !== 'active') {
            return res.status(400).json({ message: "Chat is not active" });
        }

        // Append user message
        chat.messages.push({
            sender: 'user',
            message: message,
            timestamp: new Date()
        });
        await chat.save();

        // Emit user message via Socket.IO
        const io = req.app.get('io');
        io.to(req.params.chatId.toString()).emit('receive_message', {
            chatId: req.params.chatId,
            sender: 'user',
            message,
             isEcho: true,
            timestamp: new Date()
        });
        // 🔹 Tell frontend: typing started
io.to(req.params.chatId.toString()).emit("typing", {
  chatId: req.params.chatId
});


        // Respond immediately so frontend marks message as sent
        res.json({ success: true, userMessage: message });

        // Generate AI response asynchronously via BullMQ Job Queue
        await aiQueue.add('generate-response', {
            chatId: req.params.chatId,
            message: message,
            astrologerId: chat.astrologerId,
            userId: chat.userId
        });
    } catch (error) {
        console.error("Error in sendMessageController:", error);
        return res.status(500).json({ message: "Failed to send message" });
    }
}

//end chat
export const endChatController = async (req, res) => {
    try{
        const chat = await Chat.findById(req.params.chatId);
        if(!chat){
            return res.status(404).json({message:"Chat not found"});
        }

        if(chat.status !=='active'){
            return res.status(400).json({message:"Chat is not active"});
        }

        chat.status='completed';
        chat.endTime=new Date();
        
        // Use startTime (from model) with proper validation
        const startTime = chat.startTime || chat.startedAt || new Date();
        chat.duration = Math.ceil((chat.endTime - startTime) / 60000); // duration in minutes
        
        // Validate duration
        if (isNaN(chat.duration) || chat.duration < 0) {
            chat.duration = 1; // Minimum 1 minute
        }

        const astrologer = await Astrologer.findById(chat.astrologerId);
        chat.totalCost= chat.duration * astrologer.pricePerMinute;

        // Calculate remaining amount to deduct (5 minutes already deducted at start)
        const initialDeduction = astrologer.pricePerMinute * 5;
        const remainingCost = chat.totalCost - initialDeduction;

        let updatedUser;
        // Deduct remaining amount from user wallet if chat exceeded 5 minutes
        if (remainingCost > 0) {
            updatedUser = await User.findByIdAndUpdate(chat.userId, {
                $inc: { wallet: -remainingCost }
            }, { new: true });

            // Check if user has sufficient balance
            if (updatedUser.wallet < 0) {
                // Refund if went negative
                await User.findByIdAndUpdate(chat.userId, {
                    $inc: { wallet: remainingCost }
                });
                return res.status(400).json({message: "Insufficient wallet balance"});
            }
        } else if (remainingCost < 0) {
            // Refund if chat was less than 5 minutes
            updatedUser = await User.findByIdAndUpdate(chat.userId, {
                $inc: { wallet: Math.abs(remainingCost) }
            }, { new: true });
        } else {
            // Exactly 5 minutes, get current user
            updatedUser = await User.findById(chat.userId);
        }

        await Astrologer.findByIdAndUpdate(chat.astrologerId,{
            $inc:{
               totalConsultations:1,
               totalMinutes:chat.duration,
            }
        });
        await chat.save();
          const io = req.app.get('io');
      io.to(req.params.chatId.toString()).emit('chat_ended', {
      chatId: req.params.chatId,
      duration: chat.duration,
      totalCost: chat.totalCost,
      message: `🙏 Dhanyavaad aapka samay dene ke liye! Mere diye gaye upay follow karein. Aapka bhala ho! Chat duration: ${chat.duration} minutes. Total: ₹${chat.totalCost}`
    });
    res.json({
      message:"Chat ended successfully",
      duration:chat.duration,
      totalCost:chat.totalCost,
      wallet: updatedUser.wallet
    });
    }catch(error){
        console.error("Error in endChatController:",error);
        res.status(500).json({message:"Failed to end chat"});
    }
}

//get chat history (paginated)
export const getChatHistoryController = async (req, res) => {
    try{
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 100);
        const chats = await Chat.find({ userId: req.user.id })
            .populate('astrologerId')
            .sort({ startTime: -1, createdAt: -1 })
            .limit(limit)
            .lean();
        res.json({ chats });
    }catch(error){
        console.error("Error in getChatHistoryController:",error);
        res.status(500).json({message:"Failed to get chat history"});
    }
}


//get specific chat
export const getChatController = async (req, res) => {
    try{
        const chat = await Chat.findById(req.params.chatId).populate('astrologerId').populate('userId');
        if(!chat){
            return res.status(404).json({message:"Chat not found"});
        }

        //genrate kundali
        const user = await User.findById(chat.userId);
    // const kundliData = generateKundliAnalysis({
    //   dateOfBirth: user.dateOfBirth,
    //   timeOfBirth: user.timeOfBirth,
    //   placeOfBirth: user.placeOfBirth
    // });
        res.json({
      chat,
    
    });
    }catch(error){
        console.error("Error in getChatController:",error);
        res.status(500).json({message:"Failed to get chat"});
    }
}

// submit rating/review for a completed chat
export const submitReviewController = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const chatId = req.params.chatId;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    if (chat.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to rate this chat' });
    }

    if (chat.status !== 'completed') {
      return res.status(400).json({ message: 'Chat must be completed before rating' });
    }

    chat.rating = rating;
    chat.review = comment;
    await chat.save();

    // Recompute astrologer rating from all rated chats
    const aggregate = await Chat.aggregate([
      { $match: { astrologerId: chat.astrologerId, rating: { $ne: null } } },
      { $group: { _id: null, avgRating: { $avg: '$rating' }, totalRatings: { $sum: 1 } } }
    ]);

    const aggData = aggregate[0];
    const updatedAstro = await Astrologer.findByIdAndUpdate(
      chat.astrologerId,
      {
        rating: aggData?.avgRating || 0,
        totalRatings: aggData?.totalRatings || 0
      },
      { new: true }
    );
    await invalidateCacheByPrefix('astrologers:');

    return res.json({
      message: 'Review submitted',
      rating: chat.rating,
      review: chat.review,
      astrologer: updatedAstro
    });
  } catch (error) {
    console.error('Error in submitReviewController:', error);
    res.status(500).json({ message: 'Failed to submit review' });
  }
};


import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import axios from 'axios';
import Astrologer from '../models/Astrologer.js';
import User from '../models/User.js';
import Chat from '../models/Chat.js';
import { uploadVoiceAudio } from '../config/Cloudinary.js';
import dotenv from 'dotenv';
dotenv.config();

const redisConnection = new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
    maxRetriesPerRequest: null // Required by bullmq
});

export const aiQueue = new Queue('ai-prediction-queue', { connection: redisConnection });

export const initializeAiWorker = (io) => {
    const worker = new Worker('ai-prediction-queue', async (job) => {
        const { chatId, message, astrologerId, userId } = job.data;
        
        try {
            const chat = await Chat.findById(chatId);
            if (!chat) throw new Error("Chat not found");

            const astrologer = await Astrologer.findById(astrologerId);
            const user = await User.findById(userId);
            const userDetails = {
                name: user?.name,
                dateOfBirth: user?.dateOfBirth,
                timeOfBirth: user?.timeOfBirth,
                placeOfBirth: user?.placeOfBirth
            };

            const pythonAiUrl = process.env.PYTHON_AI_URL || 'http://localhost:8000';
            const payload = {
                userMessage: message,
                chatHistory: chat.messages.map(m => ({ role: m.sender, content: m.message })),
                astrologer: {
                    name: astrologer.name,
                    experience: astrologer.experience || 5,
                    specializations: astrologer.specializations || [],
                    expertise: astrologer.expertise || [],
                    aiPersonality: astrologer.aiPersonality || {}
                },
                userDetails: userDetails
            };

            console.log(`Calling Python AI Service at ${pythonAiUrl}/api/generate for chat ${chatId}...`);
            const response = await axios.post(`${pythonAiUrl}/api/generate`, payload, {
                timeout: 45000,
                headers: {
                    'X-Internal-Secret': process.env.INTERNAL_API_SECRET || ''
                }
            });
            console.log(`Python AI Service responded: ${response.status}`);
            
            if (!response.data.success) {
                throw new Error("Python AI Service failed");
            }

            const aiResponseText = response.data.text;
            const audioBase64 = response.data.audio_base64;
            const timestamp = new Date();

            // Offload MP3 voice note to Cloudinary so MongoDB only stores a tiny URL
            let persistedAudioUrl = null;
            if (audioBase64) {
                try {
                    persistedAudioUrl = await uploadVoiceAudio(audioBase64, chatId);
                    if (persistedAudioUrl) {
                        console.log(`Uploaded voice reply to Cloudinary: ${persistedAudioUrl}`);
                    }
                } catch (uploadErr) {
                    console.warn('Cloudinary voice upload failed, falling back safely:', uploadErr?.message || uploadErr);
                }
            }

            // Deliver URL when uploaded; fall back to inline audio for immediate playback only
            const audioForSocket = persistedAudioUrl || audioBase64;
            // Only fall back to storing inline base64 if strictly small (protects 16MB MongoDB doc cap)
            const audioForDb =
                persistedAudioUrl ||
                (audioBase64 && audioBase64.length < 200_000 ? audioBase64 : undefined);

            if (!persistedAudioUrl && audioBase64 && !audioForDb) {
                console.warn(`Skipping inline base64 DB persist (${audioBase64.length} chars) — configure Cloudinary to persist voice replies.`);
            }

            // Append astrologer (AI) message
            chat.messages.push({
                sender: 'astrologer',
                message: aiResponseText,
                audio: audioForDb,
                timestamp
            });
            await chat.save();

            const savedMsg = chat.messages[chat.messages.length - 1];
            const room = chatId.toString();
            const roomClients = io.sockets.adapter.rooms.get(room)?.size || 0;
            console.log(`Emitting receive_message to room ${room} (clients=${roomClients}, storedAsUrl=${Boolean(persistedAudioUrl)}, audioLen=${audioForSocket?.length || 0})`);

            // Emit back to the user via Socket.IO
            io.to(room).emit('receive_message', {
                _id: savedMsg?._id?.toString(),
                chatId: room,
                sender: 'astrologer',
                message: aiResponseText,
                audio: audioForSocket,
                astrologerName: astrologer?.name,
                astrologerImage: astrologer?.profileImage,
                timestamp
            });

            // Tell frontend: typing finished
            io.to(room).emit("typing", {
                chatId: room,
                done: true
            });

            return { success: true };

        } catch (error) {
            console.error("AI Generation Job failed:", error.response?.data || error.message);
            io.to(chatId.toString()).emit('receive_message', {
                chatId: chatId,
                sender: 'astrologer',
                message: 'क्षमा करें, अभी जवाब नहीं दे पा रहा हूँ। कृपया दोबारा कोशिश करें।',
                astrologerName: 'Astrologer',
                timestamp: new Date()
            });
            io.to(chatId.toString()).emit("typing", {
                chatId: chatId,
                done: true
            });
            throw error;
        }
    }, { connection: redisConnection });

    worker.on('failed', (job, err) => {
        console.log(`Job ${job.id} failed with error ${err.message}`);
    });

    console.log("AI Prediction Worker Initialized!");
};

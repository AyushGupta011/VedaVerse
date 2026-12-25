import mongoose from "mongoose";


const chatSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true,
    },
    astrologerId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Astrologer',
        required:true,
    },
    status:{
        type:String,
        enum:['active','completed','cancelled'],
        default:'active',
    }
    ,
    startTime:{
        type:Date,
        default:Date.now,
    },
    endTime:{
        type:Date,
    },
    
    duration:{
        type:Number,
    default:0,
    },
    totalCost:{
        type:Number,
    default:0,
    },
    messages:[{
        sender:{
            type:String,
            enum:['user','astrologer'],
        },
        message:String,
        audio:String,
        timestamp:{
            type:Date,
            default:Date.now,
        }

    }],
    rating:Number,
    review:String,
    creeatedAt:{
        type:Date,
        default:Date.now,
    }

}, { timestamps: true });

chatSchema.index({ userId: 1, startTime: -1 });
chatSchema.index({ userId: 1, createdAt: -1 });
chatSchema.index({ astrologerId: 1, rating: 1 });
chatSchema.index({ status: 1, startTime: -1 });

export default mongoose.model('Chat', chatSchema);
import mongoose from "mongoose";



const bookingSchema=new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    astrologerId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Astrologer',
        required:true
    },
    chatId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Chat',
    },
    type:{
        type:String,
        enum:['chat','call','video'],
        default:'chat'
    },
    sheduledTime:{
        type:Date,
       
    },
    status:{
        type:String,
        enum:['pending','confirmed','completed','cancelled'],
        default:'pending'
    },
    amount:{
        type:Number,
        required:true
    },
    paymentStatus:{
        type:String,
        enum:['pending','paid','refunded'],
        default:'pending'
    },
    createdAt:{
        type:Date,
        default:Date.now
    }




});

export default mongoose.model('Booking', bookingSchema);
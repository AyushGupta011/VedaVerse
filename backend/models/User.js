import mongoose from "mongoose";


const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true,
    },
    email:{
        type:String,
        required:true,
        unique:true,
        index:true,
    },
    password:{
        type:String,
        required:false,
        default:null,
    }
    ,
    phone:{
    type:String,

},
role:{
    type:String,
    enum:['user','astrologer','admin'],
    default:'user',
},
dateOfBirth:{
    type:Date,
},
timeOfBirth:{
    type:String,
},
placeOfBirth:{
    type:String,
},
profileImage:String,
wallet:{
    type:Number,
    default:0,
},
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String, default: null },
    twoFactorTempSecret: { type: String, default: null },
  refreshToken: { type: String, default: null },
   googleId: { type: String, default: null,sparse:true,index:true },
   resetPasswordCode:{type:String,default:null}, 
    resetPasswordExpire:{type:Date,default:null},

},{ 
 timestamps:true,
});

userSchema.index({ email: 1, googleId: 1 });
export default mongoose.model('User', userSchema);

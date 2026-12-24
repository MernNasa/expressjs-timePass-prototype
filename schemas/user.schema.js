
const mongoose=require("mongoose")

const userSchema= new mongoose.Schema({
    username:{
        type:String,
        required:[true,"Username is required"]
    },
    age:{
        type:Number,
        required:[true,"Age is required"]
    },
    email:{
        type:String,
        required:[true,"Email is required"],
        unique: true
    },
    password:{
        type:String,
        required:[true,"Password is required"],
        minlength: [8, "Password must be at least 8 characters long"]
    },
    gender:{
        type:String,
        required:[true,"Gender is required"]
    },
    role:{
        type:String,
        enum:["user","admin","superadmin"],
        default:"user"
    },
    profilePicture:{
        type:String,
        default:null
    }
})


module.exports=userSchema
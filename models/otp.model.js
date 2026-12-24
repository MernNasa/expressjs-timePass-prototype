const mongoose=require("mongoose")
const otpSchema = require("../schemas/otp.schema")


const OTP_MODEL=mongoose.model("otp",otpSchema)

module.exports=OTP_MODEL
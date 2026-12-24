const mongoose=require("mongoose")


const connectDB=async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL,{
            autoIndex:true
        })
        console.log("DB connected successfully");
    } catch (error) {
        console.log("Failed to Connect DB");
        
    }
}


module.exports={connectDB}
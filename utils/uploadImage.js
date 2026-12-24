
const cloudinary=require("../config/cloudinary/cloudinary")

const uploadImage=async (file) => {
    if(!file || !file.buffer || !file.mimetype){
        throw new Error("A valid image file is required")
    }

    const result= await cloudinary.uploader.upload(
        `data:${file.mimetype};base64,${file.buffer.toString("base64")}`,
        {
            folder:"profile_pictures"
        }
    )

    return {
        url: result.secure_url,
        public_id:result.public_id
    }
}

module.exports=uploadImage;
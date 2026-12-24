const JWT=require("jsonwebtoken")

const authentication=async(req,res,next)=>{
    try {
        // const token=req.headers.authorization?.split(" ")[1]
        const token=req.cookies.token
        if(!token) return res.status(400).json({message:"Token is required to process"})

            JWT.verify(token,process.env.JWT_SCRECT,(err,decode)=>{
                if(err){
                    return res.status(401).json({message:"Invalid token"})
                }
                req.userID=decode.userid
                req.role=decode.role
                next()
            })
        
    } catch (error) {
        res.status(500).json({message:"Internal server Error"})
    }
}

module.exports=authentication
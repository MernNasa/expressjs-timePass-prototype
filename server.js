require("dotenv").config()
const express=require("express");
const { connectDB } = require("./config/db/db");
const USER_MODEL = require("./models/user.model");
const JWT=require("jsonwebtoken");
const authentication = require("./middleware/authentication");
const authorization = require("./middleware/authorization");
const cookie_parser= require("cookie-parser");
const sendEmail = require("./utils/sendEmail");
const crypto=require("crypto");
const OTP_MODEL = require("./models/otp.model");
const upload = require("./middleware/multer");
const uploadImage = require("./utils/uploadImage");
const app=express()
app.use(cookie_parser())
app.use(express.json())
// connect the DB

connectDB()

// API's

app.get("/users",authentication,authorization("admin"),async ( req  ,res) => {
    const allusers= await USER_MODEL.find({},{password:0})
    console.log(allusers);
    res.status(200).json({allusers})
})

app.post("/createuser",async (req,res) => {
    try {
        
        const user=await USER_MODEL.create(req.body)
        
        await user.save()
        const html=`<body style="font-family: Arial; background-color: #f4f4f4; padding: 20px;">

    <div style="max-width: 500px; margin: auto; background: white; padding: 25px; border-radius: 8px;">

        <h2 style="color: #4f46e5;">Welcome, ${req.body.username}! 🎉</h2>

        <p>Hey ${req.body.username},</p>

        <p>
            Welcome to our application! We're happy to have you here.
        </p>

        <p>
            Your account has been successfully created.
            Start exploring and enjoy our services!
        </p>

        <p style="margin-top: 25px;">
            Thanks,<br>
            <strong>The Team</strong>
        </p>

    </div>

</body>`

        // const info= await sendEmail(req.body.email,"Welcome to Time Pass App!...",html )
        // console.log(info);
        res.status(201).json({message:"user created",user})

    } catch (error) {
        res.status(500).json({message:"Internal server Error",error:error.message})
    }
})

app.post("/login",async (req,res,next) => {
    try {
        const {email,password}=req.body
        const existUser=await USER_MODEL.findOne({email})
        if(!existUser) return res.status(404).json({message:"Email is not Register"})
        
        if(password!==existUser.password) return res.status(400).json({message:"Invalid credentials"})

        const token= JWT.sign({userid:existUser._id,role:existUser.role},process.env.JWT_SCRECT,{expiresIn:60*60})
        
        res.cookie("token",token,{
            httpOnly:true,
            sameSite:"strict",
            maxAge:60*60*1000
        })
        
        res.status(200).json({message:"Login successfully"})
    } catch (error) {
        next(error)
    }
})

app.put("/updateuser",authentication,async (req,res) => {
    try {
        const id=req.userID
        const newData=req.body
        for(let key in newData){
            if(newData[key]==="") return res.status(400).json({message:"All fields are required"})
        }
        const currentUser=await USER_MODEL.findById(id)

        if(!currentUser) return res.status(404).json({message:"user not found"})
        
        const result=await USER_MODEL.findByIdAndUpdate(id,newData,{new:true})

        res.status(200).json({message:"user updated",result})

    } catch (error) {
        res.status(500).json({message:"Internal server Error"})
    }
})


app.delete("/delete/:id",async (req,res) => {
    try {
        const {id}=req.params
        const user=await USER_MODEL.findById(id)
        if(!user) return res.status(404).json({message:"User Not Found"})
        const result=await USER_MODEL.findByIdAndDelete(id)
        res.status(200).json({message:"User Deleted",result})
    } catch (error) {
        res.status(500).json({message:"Internal server Error"})
    }
})

app.patch("/forgot-password",async (req,res) => {
    try {
        const {email,password}=req.body
    if(!email) return res.status(404).json({message:"Email is required"})
    
    const user= await USER_MODEL.findOne({email})
    if(!user) return res.status(404).json({message:"Email is not register"})
    if(!password) res.status(400).json({message:"Password is required"})
        const newpassword=password
    const result=await USER_MODEL.findByIdAndUpdate(user._id,{password:newpassword},{new:true})
    console.log(result);
    res.status(200).json({message:"Password updated", result})
    } catch (error) {
        res.status(500).json({message:"Internal server Error"})
    }
})


//! send otp
app.post("/send-otp",async (req,res) => {
    const {email}=req.body

    const existUser=await USER_MODEL.findOne({email})

    if(!existUser) return res.status(404).json({message:"Email is not Register"})

    const otp= crypto.randomInt(100000,1000000).toString()

    const hashedEmail=email.split("@")[0].slice(0,4).padEnd(15,"*").concat("@gmail.com")

     await OTP_MODEL.create({
        otp,
        userId:existUser._id
    })

    


    const html=` <div style="
          max-width: 500px;
          margin: auto;
          padding: 30px;
          font-family: Arial, sans-serif;
          background: #f9fafb;
          border-radius: 10px;
          text-align: center;
        ">
          <h2 style="color: #2563eb;">
            Email Verification
          </h2>

          <p style="color: #444;">
            Hello,
          </p>

          <p style="color: #555;">
            Use the OTP below to verify your email address.
          </p>

          <div style="
            background: #e8efff;
            padding: 15px;
            margin: 25px 0;
            border-radius: 8px;
          ">
            <h1 style="
              color: #2563eb;
              letter-spacing: 8px;
              margin: 0;
            ">
              ${otp}
            </h1>
          </div>

          <p style="color: #666;">
            This OTP is valid for <b>5 minutes</b>.
          </p>

          <p style="color: #dc2626; font-size: 13px;">
            Do not share this OTP with anyone.
          </p>

          <hr style="border: 0; border-top: 1px solid #ddd;">

          <p style="font-size: 12px; color: #999;">
            If you didn't request this verification,
            please ignore this email.
          </p>

          <p style="color: #555;">
            Thanks,<br>
            <b>My App Team</b>
          </p>
        </div>`

    // const info=await sendEmail(email,"Your OTP Verification Code",html)
    
    // console.log(info.messageId);
    
    res.status(200).json({message:`OTP is send successfully to register Email ${hashedEmail} is : ${otp}`})
    
})

//! verify otp

app.post("/verify-otp",async (req,res,next) => {
    try {
            const {otp,email}=req.body

    // const existUser=await USER_MODEL.findOne({email})

    if(!existUser) return res.status(404).json({message:"Email is not Register"})

    const otpRecod=await OTP_MODEL.findOne({userId:existUser._id})
    if(otp!==otpRecod.otp) return res.status(400).json({message:"Invalid OTP"})
    if(Date.now() > otpRecod.createdAt) return
    res.status(200).json({otpRecod})
    } catch (error) {
        next(error)
    }

    
})

app.post("/upload/profile",authentication,upload.single("profilePicture"),async (req,res,next) => {
    try {
        if(!req.file) return res.status(400).json({message:"Profile picture is required"})

        const image=await uploadImage(req.file)
        console.log(image);

        const currentUser=await USER_MODEL.findById(req.userID)
        if(!currentUser) return res.status(404).json({message:"User not found"})
        
        const result=await USER_MODEL.findByIdAndUpdate(req.userID,{profilePicture:image.url})
        res.status(200).json({message:"profile picture upload successfully"})

    } catch (error) {
        next(error)
    }
})




app.use((err,req,res,next)=>{
    console.log(err.stack);

    res.status(500).json({message:"Internal server error given by Global Error Middleware"})
})


const port= process.env.PORT || 8000

app.listen(port,()=>{
    console.log(`This server is running in port : ${port}`);
})
const transporter = require("../config/email/email")



const sendEmail=async (to,subject,html) => {
try {
        const mailOptions={
        from:process.env.EMAIL_USER,
        to:to,
        subject:subject,
        html:html
    }

    const info= await transporter.sendMail(mailOptions)
    console.log("Email send successfully"+" "+info.messageId);
    return {
        status:true,
        messageId:info.messageId
    }
} catch (error) {
    console.log(error);
}
}
module.exports=sendEmail
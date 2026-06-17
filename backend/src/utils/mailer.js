/*const nodemailer = require("nodemailer");

const sendOTP = async (email, otp) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "aditsoni0110@gmail.com",
      pass: "yjvlrhgihkgclgwg",
    }
  });

  await transporter.sendMail({
    from: "OTP Auth System",
    to: email,
    subject: "Your OTP",
    text: `Your OTP is ${otp}`
  });
};

module.exports = sendOTP;*/


const nodemailer = require("nodemailer");

console.log("SPECMATIC_MODE:", process.env.SPECMATIC_MODE);
const sendOTP = async (email, otp) => {
  // Specmatic mode: don't send real emails
  if (process.env.SPECMATIC_MODE === "true") {
    console.log("\n========== SPECMATIC OTP ==========");
    console.log(`Email: ${email}`);
    console.log(`OTP: ${otp}`);
    console.log("===================================\n");

    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "aditsoni0110@gmail.com",
      pass: "yjvlrhgihkgclgwg",
    },
  });

  await transporter.sendMail({
    from: "OTP Auth System",
    to: email,
    subject: "Your OTP",
    text: `Your OTP is ${otp}`,
  });
};

module.exports = sendOTP;
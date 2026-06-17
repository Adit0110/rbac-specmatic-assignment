const pool = require("../db");
const jwt = require("jsonwebtoken");
const sendOTP = require("../utils/mailer");

/* ========================= SEND OTP ========================= */
const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    const otp = Math.floor(1000 + Math.random() * 9000).toString();

    await pool.query(
      `INSERT INTO users (email, otp)
       VALUES ($1, $2)
       ON CONFLICT (email)
       DO UPDATE SET otp = $2`,
      [email, otp]
    );

    await sendOTP(email, otp);

    res.json({ message: "OTP sent to your email" });
  } catch (error) {
    console.error("SEND OTP ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ========================= VERIFY OTP ========================= */
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ message: "Email and OTP are required" });
    }

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1 AND otp = $2",
      [email, otp]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    const user = result.rows[0];
    const isNewUser = !user.first_name;

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role || 'user',
        firstName: user.first_name,
        lastName: user.last_name
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Clear OTP after successful verification
    await pool.query(
      "UPDATE users SET otp = NULL WHERE email = $1",
      [email]
    );

    res.json({
      token,
      existing: !isNewUser,
      role: user.role || 'user',
      user: isNewUser ? null : {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role || 'user'
      }
    });

  } catch (error) {
    console.error("VERIFY OTP ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

/* ========================= REGISTER ========================= */
const register = async (req, res) => {
  try {
    const { email, firstName, lastName, phone, gender } = req.body;

    // Validations
    if (!email || !firstName || !lastName || !phone || !gender) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({ message: "Phone number must be 10 digits" });
    }

    // Check if user exists
    const userCheck = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    if (userCheck.rows.length === 0) {
      return res.status(404).json({
        message: "User not found. Please verify OTP first.",
      });
    }

    const user = userCheck.rows[0];

    // Update user details
    const result = await pool.query(
      `UPDATE users
       SET first_name = $1, last_name = $2, phone = $3, gender = $4, role = $5
       WHERE email = $6
       RETURNING id, email, first_name, last_name, role`,
      [firstName, lastName, phone, gender, 'user', email]
    );

    const updatedUser = result.rows[0];

    // Generate new token with updated info
    const token = jwt.sign(
      {
        id: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role,
        firstName: updatedUser.first_name,
        lastName: updatedUser.last_name
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Registration successful",
      token,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        firstName: updatedUser.first_name,
        lastName: updatedUser.last_name,
        role: updatedUser.role
      }
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  sendOtp,
  verifyOtp,
  register,
};
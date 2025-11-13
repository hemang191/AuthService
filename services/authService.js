const cacheClient = require("../connectRedis");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

class AuthService {
  constructor() {
    // not anything we have to do here
  }

  async registerUser(payload) {
    const { name, email, password, country } = payload;

    console.log("payload is -------------", payload);
    if (!name || !email || !password || !country) {
      throw new Error("All fields are required");
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new Error("Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      country,
    });

    const token = jwt.sign(
      { id: newUser._id, email: newUser.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    console.log("token is ----", token);

    // setting the auth token in redis cache with an expiry of 1 hour
    await cacheClient.set(`auth_${newUser._id}`, token, "EX", 3600);

    return {
      userId: newUser._id,
      email: newUser.email,
      token,
    };
  }

  async loginUser(payload) {
    const { email, password } = payload;

    const user = await User.findOne({ email });
    if (!user) {
      return { status: 404, message: "User not found" };
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return { status: 401, message: "Invalid credentials" };
    }

    const token = jwt.sign({ id: user._id, email }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    await cacheClient.set(user._id.toString(), token);

    return { status: 200, message: "Login successful", token };
  }

  async requestPasswordReset(email) {
    const user = await User.findOne({ email });
    if (!user) {
      return { status: 404, message: "User not found" };
    }
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const redisKey = `reset-token-${email}`;
    await cacheClient.set(redisKey, hashedToken, "EX", 15 * 60);

    return {
      status: 200,
      message: "Password reset link generated successfully",
      resetToken, // send via email in production
    };
  }

  async resetPassword(email, token, newPassword) {
    const redisKey = `reset-token-${email}`;
    const hashedTokenInCache = await cacheClient.get(redisKey);

    if (!hashedTokenInCache) {
      return {
        status: 400,
        message: "Reset token is expired and invalid",
      };
    }
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    if (hashedToken !== hashedTokenInCache) {
      return { status: 400, message: "Invalid reset token" };
    }

    const user = await User.findOne({ email });

    if (!user) return { status: 404, message: "User not found" };

    user.password = newPassword;
    await user.save();
    await cacheClient.del(redisKey);

    return { status: 200, message: "Password reset successfully" };
  }
}

module.exports = AuthService;

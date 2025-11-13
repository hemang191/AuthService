const AuthService = require("../services/authService");

const registerUser = async (req, res) => {
  //  user will got validated , required fields : [name, email, password, country]
  // email should be unique through out the collection
  // new user will be create in db
  // token will be generated and stored in cache
  // return the status

  try {
    const service = new AuthService();
    const result = await service.registerUser(req.body);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (err) {
    console.log("error in registering the user ---", err);
    return res.status(400).json({
      success: false,
      message: err.message || "Registration failed",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    const service = new AuthService();
    const result = await service.loginUser(req.body);

    return res.status(result.status).json(result);
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json("Internal server error");
  }
};

const requestPasswordReset = async (req, res) => {
  try {
    const service = new AuthService();
    const result = await service.requestPasswordReset(req.body.email);
    return res.status(result.status).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Some Error Occured",
    });
  }
};

const resetPassword = async (req, res) => {
  try {
    const service = new AuthService();
    const result = await service.resetPassword(
      req.body.email,
      req.body.token,
      req.body.newPassword
    );
    return res.status(result.status).json(result);
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal error",
    });
  }
};
module.exports = {
  registerUser,
  loginUser,
  requestPasswordReset,
  resetPassword,
};

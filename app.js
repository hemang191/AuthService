const express = require("express");
const cors = require("cors");
const {
  registerUser,
  loginUser,
  requestPasswordReset,
  resetPassword,
} = require("./controllers/authController");

const app = express();
app.use(cors());

app.use(express.json());

app.use((req, res, next)=>{
  console.log("Request Method:", req.method);
  console.log("Request Headers:", req.headers);
  console.log('req.url is ----', req.originalUrl);
  next();
});


app.use((req, res, next) => {
  console.log("req orignal url -----", req.originalUrl);
  next();
});

app.get("/health", (req, res) => {
  console.log("hi ----------------");
  return res.status(200).json({
    message: "health is ok ",
  });
});

app.post("/register", registerUser);
app.post("/login", loginUser);
app.post("/request-password-reset", requestPasswordReset);
app.post("/reset-password", resetPassword);

module.exports = app;
/*                                       [ classes ] 
server -> app -> router-> controller -> services -> utils 

*/

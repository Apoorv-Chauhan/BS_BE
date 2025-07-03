import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Employee from "../models/Employee.js";

const protect = async (req, res, next) => {
  try {
    const token = req.cookies.auth_token;

    if (!token) {
      res.status(401).json({ error: "Not Authorized, No Token" });
      return;
    }

    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    req.user = await User.findOne({ uuid: decoded.uuid }).select("-password -refreshToken");
    if (req.user) {
      let user = req.user;
      req.role = user.role;
    } 
    if (!req.user) {
      req.emp = await Employee.findOne({ uuid: decoded.uuid }).select("-password -refreshToken");
      if (req.emp) {
        let emp=req.emp
        req.role =emp.role;
        req.user = await User.findOne(req.emp.createdBy);
      } 
      if (!req.emp) {
        res.status(401).json({ error: "Not Authorized, Employee Not Found" });
        return;
      }
    }

    next();
  } catch (error) {
    console.error("Error in protect middleware:", error);
    res.status(401).json({ error: "Not Authorized, Invalid Token" });
  }
};

export default protect;
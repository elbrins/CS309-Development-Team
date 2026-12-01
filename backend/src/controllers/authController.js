const User = require("../models/User");

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email and password are required" });
    }
    const user = await User.create({ name, email, password, role });
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
};
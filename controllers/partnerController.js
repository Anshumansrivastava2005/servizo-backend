const Partner = require("../models/Partner");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

exports.registerPartner = async (req, res) => {
  try {
    const { name, email, serviceType, password } = req.body;

    if (await Partner.findOne({ email })) {
      return res.status(400).json({ message: "Partner already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const partner = await Partner.create({
      name,
      email,
      serviceType,
      password: hashedPassword
    });

    res.status(201).json({ message: "Partner registered", partner });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.loginPartner = async (req, res) => {
  try {
    const { email, password } = req.body;

    const partner = await Partner.findOne({ email });
    if (!partner) return res.status(401).json({ message: "Invalid credentials" });

    const match = await bcrypt.compare(password, partner.password);
    if (!match) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: partner._id, role: "partner" },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

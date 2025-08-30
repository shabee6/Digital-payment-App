const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

mongoose.connect('mongodb://localhost:27017/PayZ')
.then(() => console.log('MongoDB connected'))
.catch(err => console.error(err));

// Define User Schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  upi_id: { type: String, unique: true },
  balance: { type: Number},
  upi_pin: { type: String},
});

// Create User Model
const User = mongoose.model('User', userSchema);

// Define Transaction Schema
const transactionSchema = new mongoose.Schema({
  sender_upi_id: { type: String, required: true },
  receiver_upi_id: { type: String, required: true },
  amount: { type: Number, required: true },
  timestamp: { type: Date, default: Date.now }
});

// Create Transaction Model
const Transaction = mongoose.model('Transaction', transactionSchema);

// Function to generate a unique UPI ID
const generateUIP = () => {
  const randomId = crypto.randomBytes(4).toString('hex'); // Generates a random 8-character ID
  return `${randomId}@fastpay`;
};


const bcrypt = require("bcryptjs");

// Create UPI PIN
app.post("/api/create-pin", async (req, res) => {
  try {
    const { upi_id, pin } = req.body;

    if (!upi_id || !pin) {
      return res.status(400).send({ upimessage: "UPI ID and PIN are required" });
    }

    const user = await User.findOne({ upi_id });
    if (!user) {
      return res.status(404).send({ upimessage: "User not found" });
    }

    if (user.upi_pin) {
      return res.status(400).send({ upimessage: "UPI PIN already set" });
    }

    const hashedPin = await bcrypt.hash(pin, 10);
    user.upi_pin = hashedPin;
    await user.save();

    res.status(200).send({ upimessage: "UPI PIN created successfully!" });
  } catch (error) {
    console.error("Error creating PIN:", error);
    res.status(500).send({ upimessage: "Server error" });
  }
});




// Signup Route
app.post('/api/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).send({ message: 'User already exists' });
    }

    // Generate UPI ID
    const upi_id = generateUIP();
    const balance = 1000;

    // Create new user
    user = new User({ name, email, password, upi_id, balance });
    await user.save();
    res.status(201).send({ message: 'User registered successfully!', upi_id });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: 'Server error' });
  }
});

// Fetch User Details Route
app.get("/api/user/:upi_id", async (req, res) => {
  try {
    const user = await User.findOne({ upi_id: req.params.upi_id });
    if (!user) return res.status(404).send({ message: "User not found" });

    res.status(200).send({
      name: user.name,
      email: user.email,
      upi_id: user.upi_id,
      balance: user.balance,
      hasPin: !!user.upi_pin, // 👈 send true/false
    });
  } catch (error) {
    res.status(500).send({ message: "Server error" });
  }
});



// Login Route
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user || user.password !== password) {
      return res.status(400).send({ message: 'Invalid credentials' });
    }

    res.status(200).send({ message: 'Login successful!', upi_id: user.upi_id, balance: user.balance });
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: 'Server error' });
  }
});

// Transaction Route
// Transaction Route
app.post("/api/transaction", async (req, res) => {
  try {
    const { sender_upi_id, receiver_upi_id, amount, pin } = req.body;

    if (amount <= 0) {
      return res.status(400).send({ message: "Invalid amount" });
    }

    const sender = await User.findOne({ upi_id: sender_upi_id });
    const receiver = await User.findOne({ upi_id: receiver_upi_id });

    if (!sender) return res.status(404).send({ message: "Sender not found" });
    if (!receiver) return res.status(404).send({ message: "Receiver not found" });

    // ✅ Verify PIN
    const isPinValid = await bcrypt.compare(pin, sender.upi_pin || "");
    if (!isPinValid) {
      return res.status(400).send({ message: "Invalid UPI PIN" });
    }

    if (sender.balance < amount) {
      return res.status(400).send({ message: "Insufficient balance" });
    }

    sender.balance -= amount;
    receiver.balance += amount;

    await sender.save();
    await receiver.save();

    const transaction = new Transaction({ sender_upi_id, receiver_upi_id, amount });
    await transaction.save();

    res.status(200).send({ message: "Transaction successful!" });
  } catch (error) {
    console.error("Transaction error:", error);
    res.status(500).send({ message: "Server error" });
  }
});

  

// Get Transactions Route

app.get("/api/transactions/:upi_id", async (req, res) => {
  try {
    const transactions = await Transaction.find({
      $or: [
        { sender_upi_id: req.params.upi_id },
        { receiver_upi_id: req.params.upi_id }
      ]
    });

    // Fetch names for each UPI ID
    const upiIds = [
      ...new Set(transactions.flatMap(tx => [tx.sender_upi_id, tx.receiver_upi_id]))
    ];

    const users = await User.find({ upi_id: { $in: upiIds } }).select("upi_id name");
    const userMap = Object.fromEntries(users.map(u => [u.upi_id, u.name]));

    // Attach names
    const result = transactions.map(tx => ({
      ...tx._doc,
      sender_name: userMap[tx.sender_upi_id],
      receiver_name: userMap[tx.receiver_upi_id]
    }));

    res.status(200).send(result);
  } catch (error) {
    console.error("Transaction fetch error:", error);
    res.status(500).send({ message: "Server error" });
  }
});


// Reset UPI PIN Route
app.post('/api/reset-upi-pin', async (req, res) => {
  try {
    const { upi_id, pin } = req.body;

    // Validate PIN → exactly 4 digits
    if (!/^\d{4}$/.test(pin)) {
      return res.status(400).send({ upimessage: 'PIN must be exactly 4 digits' });
    }

    // Find user by ID
    const user = await User.findOne({upi_id});
    if (!user) {
      return res.status(404).send({ upimessage: 'User not found' });
    }

    // Hash new PIN
    const salt = await bcrypt.genSalt(10);
    user.upi_pin = await bcrypt.hash(pin, salt);
    await user.save();

    res.status(200).send({ upimessage: '✅ UPI PIN reset successful!' });
  } catch (error) {
    console.error('Reset PIN error:', error);
    res.status(500).send({ upimessage: 'Server error, please try again' });
  }
});






const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

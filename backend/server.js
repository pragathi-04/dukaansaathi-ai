
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// MongoDB Transaction Schema
const transactionSchema = new mongoose.Schema({
  customerName: {
    type: String,
    required: true,
    trim: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0.01
  },
  type: {
    type: String,
    default: "udhaar"
  },
  date: {
    type: Date,
    default: Date.now
  }
});

const Transaction = mongoose.model(
  "Transaction",
  transactionSchema
);

// Welcome route
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to DukaanSaathi AI!"
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "success",
    message: "DukaanSaathi AI backend is running!",
    database: mongoose.connection.readyState === 1
      ? "connected"
      : "disconnected"
  });
});

// Save a new Udhaar transaction
app.post("/api/transactions", async (req, res) => {
  try {
    const { customerName, amount } = req.body;

    if (
      typeof customerName !== "string" ||
      !customerName.trim() ||
      amount === undefined ||
      amount === null ||
      amount === "" ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        message: "Valid customer name and amount are required."
      });
    }

    const transaction = await Transaction.create({
      customerName: customerName.trim(),
      amount: Number(amount),
      type: "udhaar"
    });

    res.status(201).json({
      message: "Udhaar transaction saved successfully!",
      transaction: {
        id: transaction._id.toString(),
        customerName: transaction.customerName,
        amount: transaction.amount,
        type: transaction.type,
        date: transaction.date
      }
    });
  } catch (error) {
    console.error("Save transaction error:", error);

    res.status(500).json({
      message: "Could not save transaction."
    });
  }
});

// Get all transactions
app.get("/api/transactions", async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .sort({ date: -1 });

    res.json(
      transactions.map((item) => ({
        id: item._id.toString(),
        customerName: item.customerName,
        amount: item.amount,
        type: item.type,
        date: item.date
      }))
    );
  } catch (error) {
    console.error("Fetch transactions error:", error);

    res.status(500).json({
      message: "Could not fetch transactions."
    });
  }
});

// Connect to MongoDB before starting server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from backend/.env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB Atlas connected successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

startServer();

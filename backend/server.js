const express = require("express");
const cors = require("cors");

const {
  determineRecoveryAction,
  calculateRecoveryScore,
  getRecoveryPriority,
} = require("./services/recoveryService");

const { generateTransactions } = require("./data/transactionGenerator");

const { processBatch } = require("./services/batchRecoveryService");

const app = express();

const PORT = 5000;

app.use(cors());
app.use(express.json());

// Generate 50 synthetic transactions
const transactions = generateTransactions(50);

// Backend health check
app.get("/", (req, res) => {
  res.json({
    message: "RevivePay AI backend is running!",
  });
});

// Get all transactions
app.get("/api/transactions", (req, res) => {
  res.json(transactions);
});

// Batch recovery analysis
app.get("/api/recovery/batch", (req, res) => {
  const batchResult = processBatch(transactions);

  res.json(batchResult);
});

// Execute recovery action
app.post("/api/recovery/execute", (req, res) => {
  const { transactionId } = req.body;

  // Validate request
  if (!transactionId) {
    return res.status(400).json({
      message: "transactionId is required",
    });
  }

  // Find transaction
  const transaction = transactions.find(
    (item) => item.id === transactionId
  );

  if (!transaction) {
    return res.status(404).json({
      message: "Transaction not found",
    });
  }

  // Generate AI recovery decision
  const recoveryDecision = determineRecoveryAction(transaction);

  const recoveryScore = calculateRecoveryScore(transaction);

  const recoveryPriority = getRecoveryPriority(recoveryScore);

  // Simulate recovery execution
  const recoverySuccessful = Math.random() < 0.7;

  res.json({
    message: "Recovery action executed successfully",

    transaction: {
      id: transaction.id,
      amount: transaction.amount,
      type: transaction.type,
      status: transaction.status,
      reason: transaction.reason,
    },

    recoveryExecution: {
      action: recoveryDecision.action,
      reason: recoveryDecision.reason,
      recoveryScore,
      recoveryPriority,
      recoverySuccessful,
      executedAt: new Date().toISOString(),
    },
  });
});

// Get recovery decision for one transaction
app.get("/api/recovery/:transactionId", (req, res) => {
  const transaction = transactions.find(
    (item) => item.id === req.params.transactionId
  );

  if (!transaction) {
    return res.status(404).json({
      message: "Transaction not found",
    });
  }

  const recoveryDecision = determineRecoveryAction(transaction);

  const recoveryScore = calculateRecoveryScore(transaction);

  const recoveryPriority = getRecoveryPriority(recoveryScore);

  res.json({
    transaction,
    recoveryDecision,
    recoveryScore,
    recoveryPriority,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(
    `RevivePay AI backend running on http://localhost:${PORT}`
  );
});
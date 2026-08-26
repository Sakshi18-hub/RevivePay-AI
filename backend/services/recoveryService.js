// Decide what recovery action should be taken
function determineRecoveryAction(transaction) {
  if (transaction.status === "Failed" && transaction.type === "Payment") {
    return {
      action: "Retry Payment",
      reason: "Payment failed and is eligible for a retry.",
    };
  }

  if (
    transaction.status === "Abandoned" &&
    transaction.type === "Checkout"
  ) {
    return {
      action: "Send Recovery Reminder",
      reason: "Customer abandoned checkout.",
    };
  }

  if (
    transaction.status === "Failed" &&
    transaction.type === "Subscription"
  ) {
    return {
      action: "Retry Subscription",
      reason: "Subscription payment failed.",
    };
  }

  return {
    action: "No Action",
    reason: "Transaction is not eligible for recovery.",
  };
}


// Calculate recovery score from 0 to 100
function calculateRecoveryScore(transaction) {
  let score = 50;

  // Higher-value transactions get more attention
  if (transaction.amount >= 10000) {
    score += 20;
  } else if (transaction.amount >= 5000) {
    score += 10;
  }

  // Temporary failures are generally more recoverable
  if (transaction.reason.toLowerCase().includes("temporary")) {
    score += 15;
  }

  // Abandoned checkout has a recovery opportunity
  if (transaction.status === "Abandoned") {
    score += 10;
  }

  // Keep score within 0-100
  return Math.min(score, 100);
}


// Convert recovery score into a priority
function getRecoveryPriority(score) {
  if (score >= 80) {
    return "High";
  }

  if (score >= 50) {
    return "Medium";
  }

  return "Low";
}


// Export recovery functions
module.exports = {
  determineRecoveryAction,
  calculateRecoveryScore,
  getRecoveryPriority,
};
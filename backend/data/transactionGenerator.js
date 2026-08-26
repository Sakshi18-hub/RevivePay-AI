const transactionTypes = [
  "Payment",
  "Checkout",
  "Subscription",
];

const transactionProblems = {
  Payment: [
    "Temporary payment failure",
    "Bank server timeout",
    "Insufficient balance",
    "Payment gateway timeout",
  ],

  Checkout: [
    "Customer left checkout",
    "Customer abandoned cart",
    "Checkout session expired",
  ],

  Subscription: [
    "Subscription payment failed",
    "Card payment declined",
    "Mandate payment failed",
  ],
};

function getRandomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function getRandomAmount() {
  return Math.floor(Math.random() * 19500) + 500;
}

function generateTransactions(count = 50) {
  const transactions = [];

  for (let i = 1; i <= count; i++) {
    const type = getRandomItem(transactionTypes);

    const status = type === "Checkout" ? "Abandoned" : "Failed";

    const reason = getRandomItem(transactionProblems[type]);

    // Independent synthetic outcome.
    // This represents what happened after the recovery attempt.
    const recoverySuccessful = Math.random() < 0.65;

    transactions.push({
      id: `TXN${String(i).padStart(4, "0")}`,
      amount: getRandomAmount(),
      type,
      status,
      reason,
      recoverySuccessful,
    });
  }

  return transactions;
}

module.exports = {
  generateTransactions,
};
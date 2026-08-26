const transactions = [
  {
    id: "TXN1001",
    amount: 7499,
    type: "Payment",
    status: "Failed",
    reason: "Temporary payment failure",
    recoveryAction: "Retry Payment",
  },
  {
    id: "TXN1002",
    amount: 4999,
    type: "Checkout",
    status: "Abandoned",
    reason: "Customer left checkout",
    recoveryAction: "Send Recovery Reminder",
  },
  {
    id: "TXN1003",
    amount: 12500,
    type: "Subscription",
    status: "Failed",
    reason: "Subscription payment failed",
    recoveryAction: "Retry Subscription",
  },
];

export default transactions;
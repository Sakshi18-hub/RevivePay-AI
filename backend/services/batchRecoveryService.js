const {
  determineRecoveryAction,
  calculateRecoveryScore,
  getRecoveryPriority,
} = require("./recoveryService");

function processBatch(transactions) {
  let totalRevenueAtRisk = 0;
  let totalRecoveredRevenue = 0;
  let recoveryAttempts = 0;
  let successfulRecoveries = 0;
  let failedRecoveries = 0;

  const results = transactions.map((transaction) => {
    totalRevenueAtRisk += transaction.amount;

    const recoveryDecision = determineRecoveryAction(transaction);

    const recoveryScore = calculateRecoveryScore(transaction);

    const recoveryPriority = getRecoveryPriority(recoveryScore);

    const recoverySuccessful = transaction.recoverySuccessful;

    recoveryAttempts++;

    if (recoverySuccessful) {
      totalRecoveredRevenue += transaction.amount;
      successfulRecoveries++;
    } else {
      failedRecoveries++;
    }

    return {
      ...transaction,
      recoveryDecision,
      recoveryScore,
      recoveryPriority,
      recoverySuccessful,
    };
  });

  const recoveryRate =
    totalRevenueAtRisk > 0
      ? (totalRecoveredRevenue / totalRevenueAtRisk) * 100
      : 0;

  const outcomeRate =
    recoveryAttempts > 0
      ? (successfulRecoveries / recoveryAttempts) * 100
      : 0;

  return {
    summary: {
      totalTransactions: transactions.length,
      totalRevenueAtRisk,
      totalRecoveredRevenue,
      recoveryAttempts,
      successfulRecoveries,
      failedRecoveries,
      recoveryRate: Number(recoveryRate.toFixed(2)),
      outcomeRate: Number(outcomeRate.toFixed(2)),
    },

    results,
  };
}

module.exports = {
  processBatch,
};
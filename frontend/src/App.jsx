
import { useEffect, useMemo, useState } from "react";
import "./App.css";

function App() {
  const [batchData, setBatchData] = useState(null);
  const [dashboardSummary, setDashboardSummary] = useState(null);

  const [backendMessage, setBackendMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [lastUpdated, setLastUpdated] = useState(new Date());

  const [executingId, setExecutingId] = useState(null);

  const [executionResults, setExecutionResults] = useState({});

  const [metricUpdatedTransactions, setMetricUpdatedTransactions] =
    useState({});

  // =========================
  // STEP 63 + STEP 64
  // SEARCH AND FILTER STATE
  // =========================

  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [outcomeFilter, setOutcomeFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");

  // =========================
  // LOAD DASHBOARD DATA
  // =========================

  const loadDashboardData = () => {
    setLoading(true);
    setError("");

    // Backend health check
    fetch("https://revivepay-ai.onrender.com/")
      .then((response) => response.json())
      .then((data) => {
        setBackendMessage(data.message);
      })
      .catch(() => {
        setBackendMessage("Backend connection failed");
      });

    // Recovery data
    fetch("https://revivepay-ai.onrender.com/api/recovery/batch")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to fetch recovery data");
        }

        return response.json();
      })
      .then((data) => {
        setBatchData(data);
        setDashboardSummary(data.summary);
        setLastUpdated(new Date());
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Unable to load recovery data");
        setLoading(false);
      });
  };

  // Load data when application starts
  useEffect(() => {
    loadDashboardData();
  }, []);

  // =========================
  // EXECUTE RECOVERY
  // =========================

  const executeRecovery = async (transaction) => {
    const transactionId = transaction.id;

    setExecutingId(transactionId);

    try {
      const response = await fetch(
        "https://revivepay-ai.onrender.com/api/recovery/execute",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            transactionId: transactionId,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Recovery execution failed"
        );
      }

      const execution = data.recoveryExecution;

      // Store execution result
      setExecutionResults((previous) => ({
        ...previous,
        [transactionId]: execution,
      }));

      // Prevent dashboard metrics from being updated
      // more than once for the same transaction
      if (metricUpdatedTransactions[transactionId]) {
        return;
      }

      setMetricUpdatedTransactions((previous) => ({
        ...previous,
        [transactionId]: true,
      }));

      // =========================
      // UPDATE DASHBOARD METRICS
      // =========================

      setDashboardSummary((previous) => {
        if (!previous) {
          return previous;
        }

        const transactionAmount = Number(transaction.amount);

        if (Number.isNaN(transactionAmount)) {
          return previous;
        }

        // =========================
        // SUCCESSFUL RECOVERY
        // =========================

        if (execution.recoverySuccessful) {
          const newRecoveredRevenue =
            Number(previous.totalRecoveredRevenue || 0) +
            transactionAmount;

          const newSuccessfulRecoveries =
            Number(previous.successfulRecoveries || 0) + 1;

          const newFailedRecoveries = Math.max(
            0,
            Number(previous.failedRecoveries || 0) - 1
          );

          const newRecoveryRate =
            Number(previous.totalRevenueAtRisk || 0) > 0
              ? Number(
                  (
                    (newRecoveredRevenue /
                      Number(previous.totalRevenueAtRisk)) *
                    100
                  ).toFixed(2)
                )
              : 0;

          const newOutcomeRate =
            Number(previous.recoveryAttempts || 0) > 0
              ? Number(
                  (
                    (newSuccessfulRecoveries /
                      Number(previous.recoveryAttempts)) *
                    100
                  ).toFixed(2)
                )
              : 0;

          return {
            ...previous,
            totalRecoveredRevenue: newRecoveredRevenue,
            successfulRecoveries: newSuccessfulRecoveries,
            failedRecoveries: newFailedRecoveries,
            recoveryRate: newRecoveryRate,
            outcomeRate: newOutcomeRate,
          };
        }

        // =========================
        // FAILED RECOVERY
        // =========================

        const newFailedRecoveries =
          Number(previous.failedRecoveries || 0) + 1;

        const newOutcomeRate =
          Number(previous.recoveryAttempts || 0) > 0
            ? Number(
                (
                  (Number(previous.successfulRecoveries || 0) /
                    Number(previous.recoveryAttempts)) *
                  100
                ).toFixed(2)
              )
            : 0;

        return {
          ...previous,
          failedRecoveries: newFailedRecoveries,
          outcomeRate: newOutcomeRate,
        };
      });
    } catch (err) {
      console.error(err);

      setExecutionResults((previous) => ({
        ...previous,
        [transactionId]: {
          error: err.message,
        },
      }));
    } finally {
      setExecutingId(null);
    }
  };

  // =========================
  // STEP 63 + STEP 64
  // FILTER TRANSACTIONS
  // =========================

  const filteredTransactions = useMemo(() => {
    if (!batchData) {
      return [];
    }

    return batchData.results.filter((transaction) => {
      const execution = executionResults[transaction.id];

      const currentRecoveryStatus =
        execution && !execution.error
          ? execution.recoverySuccessful
          : transaction.recoverySuccessful;

      // Search filter
      const matchesSearch = transaction.id
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      // Priority filter
      const matchesPriority =
        priorityFilter === "All" ||
        transaction.recoveryPriority === priorityFilter;

      // Transaction type filter
      const matchesType =
        typeFilter === "All" ||
        transaction.type === typeFilter;

      // Outcome filter
      let matchesOutcome = true;

      if (outcomeFilter === "Recovered") {
        matchesOutcome = currentRecoveryStatus === true;
      }

      if (outcomeFilter === "Not Recovered") {
        matchesOutcome = currentRecoveryStatus === false;
      }

      return (
        matchesSearch &&
        matchesPriority &&
        matchesType &&
        matchesOutcome
      );
    });
  }, [
    batchData,
    searchTerm,
    priorityFilter,
    typeFilter,
    outcomeFilter,
    executionResults,
  ]);

  // =========================
  // RESET FILTERS
  // =========================

  const resetFilters = () => {
    setSearchTerm("");
    setPriorityFilter("All");
    setTypeFilter("All");
    setOutcomeFilter("All");
  };

  // =========================
  // LOADING SCREEN
  // =========================

  if (loading && !batchData) {
    return (
      <div className="app">
        <header className="header">
          <h1>RevivePay AI</h1>

          <p>
            Agentic Revenue Recovery for Merchants
          </p>
        </header>

        <main className="container">
          <p>
  {loading ? "Refreshing dashboard data..." : "Loading recovery data..."}
</p>
        </main>
      </div>
    );
  }

  // =========================
  // ERROR SCREEN
  // =========================

  if (error && !batchData) {
    return (
      <div className="app">
        <header className="header">
          <h1>RevivePay AI</h1>

          <p>
            Agentic Revenue Recovery for Merchants
          </p>
        </header>

        <main className="container">
          <p>{error}</p>
        </main>
      </div>
    );
  }

  const summary = dashboardSummary;

  // Safety check
  if (!summary) {
    return (
      <div className="app">
        <header className="header">
          <h1>RevivePay AI</h1>

          <p>
            Agentic Revenue Recovery for Merchants
          </p>
        </header>

        <main className="container">
          <p>Loading dashboard...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="app">

      {/* =========================
          HEADER
      ========================== */}

      <header className="header">
        <h1>RevivePay AI</h1>

        <p>
          Agentic Revenue Recovery for Merchants
        </p>
      </header>

      <main className="container">

        {/* =========================
            DASHBOARD
        ========================== */}

        <div className="section-title">
          <h2>Revenue Recovery Dashboard</h2>

          <p>
            Monitor failed payments and automated
            recovery performance.
          </p>
        </div>

        {/* =========================
            MAIN METRICS
        ========================== */}

        <div className="metrics">

          <div className="metric-card">
            <h3>Revenue at Risk</h3>

            <div className="metric-value">
              ₹
              {Number(
                summary.totalRevenueAtRisk || 0
              ).toLocaleString("en-IN")}
            </div>

            <div className="metric-description">
              Total revenue exposed to failed
              or abandoned transactions
            </div>
          </div>

          <div className="metric-card">
            <h3>Recovered Revenue</h3>

            <div className="metric-value">
              ₹
              {Number(
                summary.totalRecoveredRevenue || 0
              ).toLocaleString("en-IN")}
            </div>

            <div className="metric-description">
              Revenue successfully recovered
            </div>
          </div>

          <div className="metric-card">
            <h3>Recovery Rate</h3>

            <div className="metric-value">
              {Number(summary.recoveryRate || 0).toFixed(2)}%
            </div>

            <div className="metric-description">
              Percentage of at-risk revenue recovered
            </div>
          </div>

          <div className="metric-card">
            <h3>Outcome Rate</h3>

            <div className="metric-value">
              {Number(summary.outcomeRate || 0).toFixed(2)}%
            </div>

            <div className="metric-description">
              Successful recovery attempts
            </div>
          </div>

        </div>

        {/* =========================
            SYSTEM STATUS
        ========================== */}

        <div className="status-card">

          <div className="status-title">
            System Status
          </div>

          <div className="status-success">
            ● {backendMessage}
          </div>
          <div className="last-updated">
  Last updated: {lastUpdated.toLocaleTimeString()}
</div>

          

          <button
  className="refresh-button"
  onClick={loadDashboardData}
  disabled={loading}
>
  {loading ? "Refreshing..." : "↻ Refresh Data"}
</button>

        </div>

        {/* =========================
            RECOVERY PERFORMANCE
        ========================== */}

        <div className="section-title">

          <h2>Recovery Performance</h2>

          <p>
            Performance of the automated
            revenue recovery agent.
          </p>

        </div>

        <div className="metrics">

          <div className="metric-card">

            <h3>Recovery Attempts</h3>

            <div className="metric-value">
              {summary.recoveryAttempts}
            </div>

            <div className="metric-description">
              Transactions processed by the
              recovery agent
            </div>

          </div>

          <div className="metric-card">

            <h3>Successful Recoveries</h3>

            <div className="metric-value">
              {summary.successfulRecoveries}
            </div>

            <div className="metric-description">
              Transactions successfully recovered
            </div>

          </div>

          <div className="metric-card">

            <h3>Failed Recoveries</h3>

            <div className="metric-value">
              {summary.failedRecoveries}
            </div>

            <div className="metric-description">
              Recovery attempts that were unsuccessful
            </div>

          </div>

        </div>

        {/* =========================
            TRANSACTION SECTION
        ========================== */}

        <div className="section-title">

          <h2>
            At-Risk Transactions (
            {summary.totalTransactions}
            )
          </h2>

          <p>
            Recovery decisions generated by the
            RevivePay AI engine.
          </p>

        </div>

        {/* =========================
            SEARCH + FILTERS
        ========================== */}

        <div className="filters">

          {/* Search */}

          <div className="search-box">

            <input
              type="text"
              placeholder="Search transaction ID..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(event.target.value)
              }
            />

          </div>

          {/* Priority */}

          <div className="filter-box">

            <label>
              Priority
            </label>

            <select
              value={priorityFilter}
              onChange={(event) =>
                setPriorityFilter(event.target.value)
              }
            >

              <option value="All">
                All
              </option>

              <option value="High">
                High
              </option>

              <option value="Medium">
                Medium
              </option>

            </select>

          </div>

          {/* Transaction Type */}

          <div className="filter-box">

            <label>
              Transaction Type
            </label>

            <select
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value)
              }
            >

              <option value="All">
                All
              </option>

              <option value="Payment">
                Payment
              </option>

              <option value="Subscription">
                Subscription
              </option>

              <option value="Checkout">
                Checkout
              </option>

            </select>

          </div>

          {/* Outcome */}

          <div className="filter-box">

            <label>
              Outcome
            </label>

            <select
              value={outcomeFilter}
              onChange={(event) =>
                setOutcomeFilter(event.target.value)
              }
            >

              <option value="All">
                All
              </option>

              <option value="Recovered">
                Recovered
              </option>

              <option value="Not Recovered">
                Not Recovered
              </option>

            </select>

          </div>

          {/* Reset */}

          <button
            className="reset-button"
            onClick={resetFilters}
          >
            Reset Filters
          </button>

        </div>

        {/* =========================
            FILTER RESULT COUNT
        ========================== */}

        <div className="filter-result">

          Showing{" "}
          <strong>
            {filteredTransactions.length}
          </strong>{" "}
          of{" "}
          <strong>
            {summary.totalTransactions}
          </strong>{" "}
          transactions

        </div>

        {/* =========================
            TRANSACTIONS
        ========================== */}

        <div className="transactions">

          {filteredTransactions.length === 0 ? (

            <div className="no-results">

              <h3>
                No transactions found
              </h3>

              <p>
                Try changing your search or filters.
              </p>

            </div>

          ) : (

            filteredTransactions.map((transaction) => {

              const execution =
                executionResults[transaction.id];

              const currentRecoveryStatus =
                execution && !execution.error
                  ? execution.recoverySuccessful
                  : transaction.recoverySuccessful;

              const priorityClass =
                transaction.recoveryPriority === "High"
                  ? "badge-high"
                  : "badge-medium";

              const outcomeClass =
                currentRecoveryStatus
                  ? "badge-recovered"
                  : "badge-failed";

              return (

                <div
                  className="transaction-card"
                  key={transaction.id}
                >

                  {/* Transaction Header */}

                  <div className="transaction-header">

                    <div className="transaction-id">
                      #{transaction.id}
                    </div>

                    <div className="amount">
                      ₹
                      {Number(
                        transaction.amount || 0
                      ).toLocaleString("en-IN")}
                    </div>

                  </div>

                  {/* Transaction Grid */}

                  <div className="transaction-grid">

                    <div>

                      <div className="info-label">
                        Type
                      </div>

                      <div className="info-value">
                        {transaction.type}
                      </div>

                    </div>

                    <div>

                      <div className="info-label">
                        Status
                      </div>

                      <div className="info-value">
                        {transaction.status}
                      </div>

                    </div>

                    <div>

                      <div className="info-label">
                        Priority
                      </div>

                      <span
                        className={`badge ${priorityClass}`}
                      >
                        {transaction.recoveryPriority}
                      </span>

                    </div>

                    <div>

                      <div className="info-label">
                        Recovery Outcome
                      </div>

                      <span
                        className={`badge ${outcomeClass}`}
                      >
                        {currentRecoveryStatus
                          ? "Recovered"
                          : "Not Recovered"}
                      </span>

                    </div>

                  </div>

                  {/* Failure Reason */}

                  <div className="recovery-action">

                    <strong>
                      Failure Reason
                    </strong>

                    {transaction.reason}

                  </div>

                  {/* AI Recovery Action */}

                  <div className="recovery-action">

                    <strong>
                      AI Recovery Action
                    </strong>

                    {transaction.recoveryDecision.action}

                  </div>

                  {/* Decision Reason */}

                  <div className="recovery-action">

                    <strong>
                      Decision Reason
                    </strong>

                    {transaction.recoveryDecision.reason}

                  </div>

                  {/* Recovery Score */}

                  <div className="recovery-action">

                    <strong>
                      Recovery Score
                    </strong>

                    <span className="score">
                      {transaction.recoveryScore}/100
                    </span>

                  </div>

                  {/* Execute Recovery */}

                  <button
                    className="execute-button"
                    onClick={() =>
                      executeRecovery(transaction)
                    }
                    disabled={
                      executingId === transaction.id ||
                      (execution && !execution.error)
                    }
                  >

                    {executingId === transaction.id
                      ? "Executing..."
                      : execution && !execution.error
                        ? "Recovery Executed ✓"
                        : "Execute Recovery"}

                  </button>

                  {/* =========================
                      EXECUTION RESULT
                  ========================== */}

                  {execution &&
                    !execution.error && (

                      <div className="execution-result">

                        <strong>
                          Recovery Execution Result
                        </strong>

                        <p>
                          Action:{" "}
                          {execution.action}
                        </p>

                        <p>
                          Status:{" "}
                          {execution.recoverySuccessful
                            ? "Recovery Successful"
                            : "Recovery Failed"}
                        </p>

                        <p>
                          Recovery Score:{" "}
                          {execution.recoveryScore}/100
                        </p>

                        <p>
                          Priority:{" "}
                          {execution.recoveryPriority}
                        </p>

                        <p>
                          Executed At:{" "}
                          {new Date(
                            execution.executedAt
                          ).toLocaleString()}
                        </p>

                      </div>

                    )}

                  {/* =========================
                      EXECUTION ERROR
                  ========================== */}

                  {execution &&
                    execution.error && (

                      <div className="execution-error">

                        {execution.error}

                      </div>

                    )}

                </div>

              );
            })

          )}

        </div>

      </main>
          <footer className="footer">
      <p>© 2026 RevivePay AI — Agentic Revenue Recovery for Merchants</p>
    </footer>

    </div>
  );
}

export default App;


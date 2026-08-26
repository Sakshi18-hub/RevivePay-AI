 # RevivePay AI 🚀

## Agentic Revenue Recovery for Merchants

RevivePay AI is an agentic revenue recovery platform designed to help merchants identify revenue at risk and take appropriate recovery actions for failed or potentially lost transactions.

The platform provides a centralized dashboard to monitor at-risk revenue, recovery performance, transaction-level recovery decisions, and recovery execution.

---

## 🎯 Problem

Merchants can lose revenue because of:

* Failed payments
* Payment retry failures
* Subscription payment failures
* Abandoned or at-risk transactions
* Delayed recovery actions

Simply detecting a failed payment is not enough. Merchants need to identify which transactions are worth recovering, determine an appropriate action, and execute that action efficiently.

---

## 💡 Solution

RevivePay AI provides a recovery workflow that analyzes at-risk transactions and generates recovery decisions.

The platform helps merchants:

* Identify revenue at risk
* Calculate recovery scores
* Assign recovery priorities
* Recommend recovery actions
* Execute recovery actions
* Monitor recovery outcomes
* Track overall recovery performance

---

## 🧠 Key Features

### 1. Revenue Risk Monitoring

The dashboard provides an overview of revenue exposed to failed or potentially lost transactions.

Key metrics include:

* Revenue at Risk
* Recovered Revenue
* Recovery Rate
* Outcome Rate

### 2. Recovery Decision Engine

The system determines an appropriate recovery action for an at-risk transaction.

Example recovery actions include:

* Retry Payment
* Send Recovery Reminder
* Retry Subscription

### 3. Recovery Scoring

Each transaction can receive a recovery score representing its recovery potential.

Example:


Recovery Score: 85/100


### 4. Recovery Priority

Transactions are assigned recovery priorities to help merchants focus on important cases.

Examples:

* High
* Medium
* Low

### 5. Recovery Execution

Merchants can execute the recommended recovery action directly from the dashboard.

The system displays the execution result, including:

* Action
* Status
* Recovery Score
* Priority
* Execution Time

### 6. Interactive Dashboard

The dashboard displays recovery performance and transaction information in one place.

### 7. Search and Filtering

Merchants can search and filter transactions to quickly find relevant recovery cases.

### 8. Refresh Data

The dashboard can request fresh data from the backend using the refresh functionality.

### 9. Error Handling

The frontend handles backend connection failures and displays an appropriate error state instead of crashing.

When the backend becomes available again, the dashboard can recover and reload the data.

---

## 🏗️ System Architecture


                Merchant
                   │
                   ▼
          React Dashboard
                   │
                   ▼
             REST API
                   │
                   ▼
          Node.js + Express
                   │
                   ▼
       Recovery Decision Engine
                   │
          ┌────────┴────────┐
          ▼                 ▼
   Recovery Decision   Recovery Execution
          │                 │
          └────────┬────────┘
                   ▼
           Recovery Results
                   │
                   ▼
          Dashboard Updates


---

## 🔄 Recovery Workflow


Transaction
     ↓
Detect Revenue Risk
     ↓
Calculate Recovery Score
     ↓
Determine Recovery Priority
     ↓
Recommend Recovery Action
     ↓
Execute Recovery
     ↓
Track Recovery Result
     ↓
Update Dashboard


---

## 🛠️ Tech Stack

### Frontend

- React
- Vite
- JavaScript
- CSS

### Backend

- Node.js
- Express.js
- REST APIs

### Development Tools

- Git
- VS Code

---

## 📊 Dashboard

The RevivePay AI dashboard provides merchants with a centralized view of revenue recovery performance.

The dashboard includes:


Revenue at Risk
Recovered Revenue
Recovery Rate
Outcome Rate


It also provides transaction-level information such as:

Transaction ID
Amount
Recovery Action
Recovery Score
Priority
Outcome


---

## 🔌 API Endpoints

### Backend Health Check


GET /

Used to verify that the RevivePay AI backend is running.

Example response:


{
  "message": "RevivePay AI backend is running!"
}


### Recovery Batch


GET /api/recovery/batch


Returns recovery summary information and transaction data used by the dashboard.

---

## 🚀 Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Git
- VS Code

---

## 📁 Project Structure


RevivePay-AI/
│
├── backend/
│   ├── data/
│   │   └── transactionGenerator.js
│   │
│   ├── services/
│   │   ├── batchRecoveryService.js
│   │   └── recoveryService.js
│   │
│   ├── package-lock.json
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   ├── main.jsx
│   │   └── transactions.js
│   │
│   ├── .gitignore
│   ├── eslint.config.js
│   ├── index.html
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   └── vite.config.js
│
└── README.md


### Backend

The backend contains the server, transaction generation logic, and recovery services.

- `server.js` — Starts the Node.js + Express backend.
- `data/transactionGenerator.js` — Generates transaction data used by the system.
- `services/recoveryService.js` — Handles recovery decision and execution logic.
- `services/batchRecoveryService.js` — Handles batch recovery processing.
- `package.json` — Contains backend dependencies and scripts.

### Frontend

The frontend contains the React dashboard and user interface.

- `src/App.jsx` — Main dashboard component.
- `src/App.css` — Dashboard styling.
- `src/index.css` — Global styling.
- `src/main.jsx` — React application entry point.
- `src/transactions.js` — Transaction-related data.
- `public/` — Public frontend assets.
- `vite.config.js` — Vite configuration.
- `package.json` — Contains frontend dependencies and scripts.


---

## ▶️ Running the Backend

Open a terminal and run:


cd backend
npm install
node server.js


The backend should run on:


http://localhost:5000


You should see:


RevivePay AI backend is running!


---

## ▶️ Running the Frontend

Open another terminal and run:


cd frontend
npm install
npm run dev


The frontend should run on:


http://localhost:5173


Open the displayed Vite URL in your browser to access the dashboard.

---

## 🧪 Testing

The project has been tested for:

- Frontend startup
- Backend startup
- Backend health check
- Recovery API response
- Dashboard data loading
- Transaction search
- Transaction filtering
- Recovery execution
- Refresh functionality
- Backend failure handling
- Backend recovery
- Browser console errors

---

## 🎯 Future Improvements

The current project is a functional prototype. Future versions can include:

- Integration with real payment gateways
- Real payment failure webhooks
- Machine learning-based recovery prediction
- More advanced AI-agent decision making
- Automated email and SMS recovery
- Merchant-specific recovery strategies
- Production database integration
- Advanced revenue forecasting
- Merchant analytics and reporting
- Multi-merchant support
- Authentication and role-based access
- Payment gateway integrations

---

## 💼 Buildathon Track

RevivePay AI is designed for the **AI Revenue Recovery** problem space.

The core objective is to identify revenue at risk, determine an appropriate intervention, and execute a bounded recovery workflow.

---

## 📌 Project Status

**Current Status: Functional Prototype 🚀**

The current version includes:

- Working React frontend
- Working Node.js + Express backend
- Recovery API
- Recovery decision workflow
- Recovery execution
- Interactive dashboard
- Transaction search and filtering
- Error handling
- Refresh functionality
- Responsive UI

---

## 👩‍💻 Project

##RevivePay AI##

**Agentic Revenue Recovery for Merchants**

Built as a prototype for an AI-powered revenue recovery solution.

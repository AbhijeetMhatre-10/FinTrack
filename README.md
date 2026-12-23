<div align="center">
  <h1>FinTrack</h1>
  <p>Personal Finance Tracker</p>
</div>

_A full-stack finance app to track income and expenses, plan budgets, and understand spending with clear reports and insights._

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Recharts](https://img.shields.io/badge/Charts-Recharts-8884D8)](https://recharts.org/)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#️-architecture)
- [Screenshots](#-screenshots)
- [Live Demo](#-live-demo)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Folder Structure](#-folder-structure)
- [Security](#-security)
- [AI Insights](#-ai-insights)
- [Reports and Analytics](#-reports-and-analytics)
- [Deployment](#-deployment)

---

## 🧠 Overview

**FinTrack** helps individuals keep their day-to-day finances organized. Record income and expenses, set monthly and category budgets, and review summaries that make spending easier to understand.

The application has a React frontend and an Express API backed by MongoDB. User accounts are authenticated with JSON Web Tokens, and financial records are associated with their account.

### What you can do with FinTrack

- Keep income and expenses in one searchable transaction history.
- Compare income, spending, savings, and budget progress from a dashboard.
- Set monthly spending goals and optional category-level limits.
- Review recommendations and spending estimates based on recorded activity.
- Choose a month to view a report and download it as a PDF.

---

## ✨ Features

### 💰 Transactions and Budgeting

| Feature | Description |
| --- | --- |
| **Income and expense tracking** | Record a title, amount, category, date, payment method, and description. |
| **Transaction management** | Add, edit, and delete entries. |
| **Search and filters** | Search transactions and filter by type or category. |
| **Sorting and pagination** | Sort by date or amount and browse transaction results by page. |
| **Monthly budget** | Set a monthly spending target and see how much remains. |
| **Category budgets** | Set optional spending limits for individual categories and track progress. |

### 📊 Dashboard and Reports

| Feature | Description |
| --- | --- |
| **Financial summary** | Review total income, expenses, savings, and budget remaining. |
| **Spending charts** | Explore monthly trends, income versus expenses, and category breakdowns. |
| **Monthly reports** | Select a month and year to see totals, category analytics, and transactions. |
| **PDF export** | Download a monthly finance report as a PDF. |
| **Account statistics** | View transaction count, income, expenses, and savings from your profile. |

### 🔐 Accounts and Insights

| Feature | Description |
| --- | --- |
| **Account registration and login** | Create an account and sign in to access protected finance pages. |
| **Profile settings** | Update your profile details or change your password. |
| **Recommendations** | Get practical observations based on your financial activity. |
| **Expense prediction** | View a spending estimate, confidence level, and budget-risk indicator. |
| **Insight fallback** | Use built-in financial analysis when OpenAI is not configured or unavailable. |

---

## 🛠️ Tech Stack

### Frontend

| Technology | Purpose |
| --- | --- |
| **React 18** | User interface |
| **Vite** | Frontend development server and production build |
| **React Router** | Page navigation and protected routes |
| **Redux Toolkit** | Shared application state |
| **Tailwind CSS** | Responsive styling |
| **Recharts** | Financial charts |
| **Axios** | API requests |

### Backend

| Technology | Purpose |
| --- | --- |
| **Node.js and Express** | REST API |
| **MongoDB and Mongoose** | Persistent data storage |
| **JSON Web Token** | Authenticated API requests |
| **bcrypt** | Password hashing |
| **Helmet, CORS, Express Rate Limit** | HTTP headers, cross-origin policy, and request limiting |
| **PDFKit** | PDF report generation |
| **OpenAI SDK** | Optional AI-generated financial insights |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U[User] -->|Uses| FE[React + Vite frontend]
    FE -->|REST API + JWT| API[Express API]
    API --> AUTH[Authentication]
    API --> TX[Transactions and budgets]
    API --> DASH[Dashboard and reports]
    API --> INS[Insights and predictions]
    AUTH --> DB[(MongoDB)]
    TX --> DB
    DASH --> DB
    INS --> DB
    INS -. Optional .-> AI[OpenAI API]
    INS -. Fallback .-> HEUR[Built-in financial analysis]
```

---

## 📸 Screenshots

| View | Preview |
| --- | --- |
| **Dashboard** | ![FinTrack dashboard](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798034881/Screenshot_2026-12-23_at_7.15.43_PM_iewpeo.png) |
| **Transactions** | ![FinTrack transactions](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798034882/Screenshot_2026-12-23_at_7.15.48_PM_zuzo51.png) |
| **Budget** | ![FinTrack budget](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798034880/Screenshot_2026-12-23_at_7.15.53_PM_nguapo.png) |
| **Insights** | ![FinTrack insights](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798034881/Screenshot_2026-12-23_at_7.16.02_PM_usbd4a.png) |
| **Reports** | ![FinTrack reports](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798034882/Screenshot_2026-12-23_at_7.16.06_PM_hzapin.png) |
| **Profile** | ![FinTrack profile](https://res.cloudinary.com/dsxvmhffb/image/upload/v1798034883/Screenshot_2026-12-23_at_7.16.09_PM_i0b6pk.png) |

---

## 🚀 Live Demo

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://fin-track-one-navy.vercel.app/)


---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18 or newer and **npm**
- **MongoDB**, running locally or available through a connection URI
- An **OpenAI API key** (optional; built-in insights work without one)

### Installation

1. Clone the repository and open a terminal in its root directory.
2. Configure and start the backend:

   ```bash
   cd server
   npm install
   cp .env.example .env
   ```

   Update `server/.env` with your MongoDB connection string and a secure JWT secret. OpenAI configuration is optional; leave `OPENAI_API_KEY` empty to use built-in insights.

   ```bash
   npm run dev
   ```

3. In a separate terminal, install and start the frontend:

   ```bash
   cd client
   npm install
   npm run dev
   ```

4. Open **http://localhost:5173** and create an account.

The example backend configuration uses **http://localhost:3000**. Keep the backend running while using the frontend.

### Production Build

Build and preview the frontend from the `client` directory:

```bash
npm run build
npm run preview
```

Run the backend from the `server` directory:

```bash
npm start
```

---

## 🔑 Environment Variables

Copy `server/.env.example` to `server/.env` and set the values for your environment.

### Backend

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | No | Runtime mode; the example uses `development`. |
| `PORT` | No | API port; the example uses `3000`. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Secret used to sign authentication tokens. Replace the example value with a strong, private secret. |
| `JWT_EXPIRE` | No | Token expiration duration; the example uses `7d`. |
| `OPENAI_API_KEY` | No | Enables OpenAI-powered insight generation when set. |
| `OPENAI_MODEL` | No | OpenAI model name to use for insight generation. |
| `FRONTEND_URL` | No | Frontend origin allowed by the backend CORS policy; the example uses `http://localhost:5173`. |

### Frontend

The frontend defaults to `http://localhost:3000/api`. To use another API URL, set `VITE_API_URL` in `client/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

---

## 📁 Folder Structure

```text
.
├── client/
│   └── src/
│       ├── components/   # Shared dashboard and layout components
│       ├── pages/        # Dashboard, transactions, budget, insights, reports, profile
│       ├── redux/        # Redux store and state slices
│       ├── services/     # Frontend API services
│       └── utils/        # Formatting and shared utilities
└── server/
    ├── controllers/      # API request handlers
    ├── middleware/       # Authentication and request middleware
    ├── models/           # MongoDB models
    ├── routes/           # API routes
    └── services/         # Financial analysis and application services
```

---

## 🔒 Security

- Protected API routes use JWT authentication.
- Passwords are hashed with `bcrypt`.
- Helmet adds security-related HTTP headers.
- CORS is restricted to the configured frontend origin and the local development origin.
- Express Rate Limit applies a global request limit of 300 requests per 15 minutes.
- Keep environment files and API keys private. Do not commit credentials, and use a strong, unique `JWT_SECRET` outside local development.

---

## 🤖 AI Insights

FinTrack analyzes recorded transactions and budget information to create recommendations and spending estimates.

- If `OPENAI_API_KEY` is configured, the application can request OpenAI-generated insights.
- If no key is configured, or the AI request cannot be used, built-in heuristic analysis provides recommendations.
- Spending predictions and budget-risk information are based on the user's financial history and budget.

---

## 📈 Reports and Analytics

The dashboard visualizes income and expenses over time, expense totals by category, and recent transactions. The Reports page provides a month-by-month breakdown with income, expenses, savings, budget remaining, category analytics, and a downloadable PDF summary.

---

## 🚢 Deployment

FinTrack has separate frontend and backend packages. For a deployment:

1. Host the frontend as a static Vite application and build it with `npm run build` from `client`.
2. Run the Express API with `npm start` from `server`.
3. Configure a reachable MongoDB instance and set the backend environment variables in the hosting provider.
4. Set `VITE_API_URL` to the deployed API URL before building the frontend.
5. Set `FRONTEND_URL` on the backend to the deployed frontend origin so the CORS policy allows it.
6. Configure `OPENAI_API_KEY` only if OpenAI-powered insights are desired.

Never expose server-side secrets in frontend environment variables. Variables prefixed with `VITE_` are included in the frontend build.

# 📕 DukanDiary - Grocery Store Management PWA

A modern Progressive Web App built with **React + Supabase** to help small grocery store owners (like your father) digitalize their business operations.

## ✨ Features

### Core Functionality

- **Daily Sales Recording** - Track total sales with dates and notes
- **Customer Credit Management** - Manage customers with 30-day or flexible credit terms
- **Payment Tracking** - Record when customers pay their dues
- **Expense Logging** - Track expenses by category (purchase, utilities, rent, etc.)
- **Profit/Loss Reports** - Automatic calculation: (Sales + Payments) - (Expenses + Outstanding Credit)
- **Dashboard** - Real-time summary of key metrics
- **Price Updates** - Document price changes for reference

### Technical Features

- ✅ Works offline (Service Worker + Local Storage)
- ✅ Responsive design (mobile, tablet, desktop)
- ✅ Add to home screen (PWA)
- ✅ Real-time data sync
- ✅ Secure authentication (Supabase Auth)
- ✅ Row-Level Security (RLS) - users only see their own data

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ (check with `node -v`)
- Supabase account (free at [supabase.com](https://supabase.com))

### Setup

1. **Read the SETUP_GUIDE.md** (Complete step-by-step instructions)

```bash
cat SETUP_GUIDE.md
```

2. **Install dependencies**

```bash
npm install
```

3. **Add Supabase credentials to `.env.local`** (see SETUP_GUIDE.md)

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

4. **Run locally**

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## 📁 Project Structure

```
src/
├── pages/          # App pages (Dashboard, Sales, Customers, etc.)
├── components/     # Reusable components (Navbar, etc.)
├── services/       # Supabase API functions
├── context/        # Zustand stores (state management)
├── utils/          # Utilities (calculations, formatting)
└── App.tsx         # Main app with routing
```

## 🛠️ Tech Stack

| Layer        | Technology                         |
| ------------ | ---------------------------------- |
| **Frontend** | React 19, TypeScript, Tailwind CSS |
| **Backend**  | Supabase (PostgreSQL)              |
| **Auth**     | Supabase Auth (JWT)                |
| **State**    | Zustand                            |
| **Build**    | Vite                               |
| **Routing**  | React Router v7                    |

## 📖 Usage Guide

### For Your Father

1. **Sign up** with email/phone number
2. **Record daily sales** - Just enter total amount each day
3. **Add customers** - Create a list of regular borrowers
4. **Give credit** - Select customer, enter amount, set term (30 days or flexible)
5. **Record payments** - When customer pays, record the payment
6. **Check profit** - Go to Reports to see profit/loss breakdown

### Profit Formula

```
Net Profit = (Total Sales + Payments Received) - (Total Expenses + Outstanding Credit)
```

## 🚀 Deployment

See **SETUP_GUIDE.md** for complete deployment instructions to Vercel (free & easy).

## 📝 Available Scripts

```bash
npm run dev       # Start dev server
npm run build     # Build for production
npm run preview   # Preview production build
```

---

**Built with ❤️ to help small business owners digitalize their operations.**

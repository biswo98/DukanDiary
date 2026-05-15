# DukanDiary - Setup & Deployment Guide

## ✅ What's Ready

Your app is **fully built** and ready to deploy! Here's what's implemented:

### Core Features (All Complete)

- ✅ User authentication (signup/login)
- ✅ Daily sales recording
- ✅ Customer credit management (30-day & flexible terms)
- ✅ Payment tracking
- ✅ Expense logging
- ✅ Profit/loss reports (with detailed breakdown)
- ✅ Dashboard with key statistics
- ✅ Responsive design (works on mobile, tablet, desktop)
- ✅ Dark mode support via Tailwind

### Tech Stack Used

- **Frontend**: React 19 + TypeScript + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth)
- **State**: Zustand
- **Build**: Vite
- **Hosting**: Ready for Vercel (free PWA support)

---

## 🔧 Before You Deploy: Setup Checklist

### Step 1: Create Supabase Project (Required)

1. Go to [supabase.com](https://supabase.com)
2. Sign up with email/Google/GitHub
3. Click **"New Project"**
4. Fill in:
   - **Project Name**: `dukandiaries` (or any name)
   - **Database Password**: Create a strong password (save it!)
   - **Region**: Choose closest to your location (or keep default)
5. Wait 3-5 minutes for the project to initialize

### Step 2: Create Database Tables

1. In Supabase Dashboard, go to **SQL Editor** (left sidebar)
2. Click **"New Query"**
3. Copy-paste this entire SQL script:

```sql
-- Users Profile (extends Supabase auth)
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE,
  full_name TEXT,
  role TEXT DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW()
);

-- Customers
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  phone TEXT,
  customer_type TEXT NOT NULL DEFAULT 'monthly_credit',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Daily Sales
CREATE TABLE daily_sales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sale_date DATE NOT NULL,
  total_items_count INT,
  total_amount DECIMAL(10, 2) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Expenses
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  expense_date DATE NOT NULL,
  category TEXT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Credit Transactions
CREATE TABLE credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  credit_term TEXT NOT NULL DEFAULT '30days',
  given_date DATE NOT NULL,
  due_date DATE,
  paid_date DATE,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Payments Received
CREATE TABLE payments_received (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  amount DECIMAL(10, 2) NOT NULL,
  payment_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Price Updates
CREATE TABLE price_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  update_date DATE NOT NULL,
  description TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Enable Row-Level Security
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE credit_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments_received ENABLE ROW LEVEL SECURITY;
ALTER TABLE price_updates ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can view customers they own" ON customers
  FOR SELECT USING (store_owner_id = auth.uid());

CREATE POLICY "Users can create customers" ON customers
  FOR INSERT WITH CHECK (store_owner_id = auth.uid());

CREATE POLICY "Users can update their customers" ON customers
  FOR UPDATE USING (store_owner_id = auth.uid());

CREATE POLICY "Users can view their own daily sales" ON daily_sales
  FOR SELECT USING (store_owner_id = auth.uid());

CREATE POLICY "Users can create daily sales" ON daily_sales
  FOR INSERT WITH CHECK (store_owner_id = auth.uid());

CREATE POLICY "Users can update their own daily sales" ON daily_sales
  FOR UPDATE USING (store_owner_id = auth.uid());

CREATE POLICY "Users can view their own expenses" ON expenses
  FOR SELECT USING (store_owner_id = auth.uid());

CREATE POLICY "Users can create expenses" ON expenses
  FOR INSERT WITH CHECK (store_owner_id = auth.uid());

CREATE POLICY "Users can update their own expenses" ON expenses
  FOR UPDATE USING (store_owner_id = auth.uid());

CREATE POLICY "Users can view credit transactions" ON credit_transactions
  FOR SELECT USING (store_owner_id = auth.uid());

CREATE POLICY "Users can create credit transactions" ON credit_transactions
  FOR INSERT WITH CHECK (store_owner_id = auth.uid());

CREATE POLICY "Users can update credit transactions" ON credit_transactions
  FOR UPDATE USING (store_owner_id = auth.uid());

CREATE POLICY "Users can view payments" ON payments_received
  FOR SELECT USING (store_owner_id = auth.uid());

CREATE POLICY "Users can create payments" ON payments_received
  FOR INSERT WITH CHECK (store_owner_id = auth.uid());

CREATE POLICY "Users can view price updates" ON price_updates
  FOR SELECT USING (store_owner_id = auth.uid());

CREATE POLICY "Users can create price updates" ON price_updates
  FOR INSERT WITH CHECK (store_owner_id = auth.uid());
```

4. Click **"Run"** button
5. Wait for success message ✅

### Step 3: Get Your API Keys

1. In Supabase Dashboard, go to **Settings → API** (left sidebar)
2. Copy these values:
   - **Project URL** (e.g., `https://xxxxxxxxxxxx.supabase.co`)
   - **Anon Public Key** (the `eyJ...` key under "Project API keys")

### Step 4: Add Keys to Your App

1. Open `/Users/biswo/Projects/DukanDiary-V1/.env.local`
2. Replace the values:

```
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
```

Example:

```
VITE_SUPABASE_URL=https://xyzabcd.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZi...
```

3. Save the file

---

## 🚀 Run Locally (Test Before Deploy)

```bash
cd /Users/biswo/Projects/DukanDiary-V1
npm run dev
```

Then open: **http://localhost:5173**

You should see the login page.

### Test the App:

1. **Sign up** with any email/password (e.g., `father@dukandiaries.local` / `password123`)
2. Go to **Dashboard** - should show empty stats
3. Go to **Sales** → Record a test sale (₹5000)
4. Go to **Customers** → Add a test customer
5. Go to **Reports** → Should show your test data

---

## 📱 Deploy to Vercel (Free & Easy)

### Step 1: Push to GitHub

```bash
cd /Users/biswo/Projects/DukanDiary-V1

# Initialize git if not already done
git init
git add .
git commit -m "Initial DukanDiary app"

# Create repo on GitHub.com, then:
git remote add origin https://github.com/YOUR_USERNAME/DukanDiary-V1.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Sign up with GitHub
3. Click **"New Project"**
4. Select your **DukanDiary-V1** repository
5. Click **"Import"**
6. Under **"Environment Variables"**, add:
   - `VITE_SUPABASE_URL` = (your Supabase URL)
   - `VITE_SUPABASE_ANON_KEY` = (your Anon Key)
7. Click **"Deploy"**

Wait 2-3 minutes... ✅ **Your app is live!**

Vercel gives you a URL like: `https://dukandiary-v1.vercel.app`

---

## 📱 Add to Home Screen (Android)

Your father can add the app to his Android home screen like a native app:

1. Open the app in Chrome
2. Tap the **three-dot menu** (top right)
3. Tap **"Add to Home Screen"** (or "Install app")
4. Name it "📕 DukanDiary"
5. Tap **"Add"**

Now the app appears as an icon on his home screen! 🎉

---

## 🔐 Security Notes

- **Row-Level Security (RLS)** is enabled - users can ONLY see their own data
- Credentials are stored in `.env.local` (never commit to GitHub)
- Vercel environment variables are encrypted

---

## 📊 User Guide for Your Father

### Daily Workflow:

1. **Record Sales** → Go to "Sales" tab → Enter total items + total amount → Submit
2. **Manage Credit** → Go to "Customers" tab → Select customer → Add credit amount + term
3. **Record Payments** → Select customer → Enter payment amount → Submit
4. **Log Expenses** → Go to "Expenses" tab → Enter amount + category → Submit
5. **View Profit** → Go to "Reports" → See calculated profit = (Sales + Payments) - (Expenses + Outstanding Credit)

### Dashboard:

Shows real-time summary:

- Today's sales
- Total sales
- Outstanding credit (pending payments)
- Net profit

---

## 🆘 Troubleshooting

### "Connection refused" on login?

- Check `.env.local` has correct Supabase URL & key
- Make sure Supabase project is initialized (wait 5 minutes after creation)

### "Tables don't exist" error?

- Run the SQL script again in Supabase SQL Editor
- Confirm all tables appear in "Table Editor"

### App works locally but not on Vercel?

- Check Vercel environment variables are set correctly
- Redeploy after adding env vars

### Need help?

- Supabase docs: https://supabase.com/docs
- Vercel docs: https://vercel.com/docs
- React docs: https://react.dev

---

## 🎯 Next Features (Post-MVP)

- SMS/WhatsApp payment reminders
- Inventory management
- Bulk data import from Excel
- Advanced analytics & forecasting
- Multi-user support (invite other family members)
- Automatic daily/weekly summaries
- Backup & export to CSV

---

## 📞 Support

For questions, refer to:

1. Supabase Dashboard → Docs
2. Vercel Console → Logs
3. Browser DevTools (F12) → Console for errors

Good luck! 🚀

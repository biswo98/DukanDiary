import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase URL or Anon Key in .env.local");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Auth functions
export const signUp = async (
  email: string,
  password: string,
  fullName: string,
) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) throw error;
  return data;
};

export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const getCurrentUser = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
};

// Daily Sales functions
export const addDailySale = async (
  storeOwnerId: string,
  saleDate: string,
  totalItemsCount: number,
  totalAmount: number,
  notes?: string,
) => {
  const { data, error } = await supabase
    .from("daily_sales")
    .insert({
      store_owner_id: storeOwnerId,
      sale_date: saleDate,
      total_items_count: totalItemsCount,
      total_amount: totalAmount,
      notes,
    })
    .select();

  if (error) throw error;
  return data;
};

export const getDailySales = async (storeOwnerId: string, limit = 100) => {
  const { data, error } = await supabase
    .from("daily_sales")
    .select("*")
    .eq("store_owner_id", storeOwnerId)
    .order("sale_date", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
};

export const getDailySalesByDateRange = async (
  storeOwnerId: string,
  startDate: string,
  endDate: string,
) => {
  const { data, error } = await supabase
    .from("daily_sales")
    .select("*")
    .eq("store_owner_id", storeOwnerId)
    .gte("sale_date", startDate)
    .lte("sale_date", endDate)
    .order("sale_date", { ascending: false });

  if (error) throw error;
  return data;
};

// Customers functions
export const addCustomer = async (
  storeOwnerId: string,
  name: string,
  phone?: string,
  customerType: "monthly_credit" | "flexible" | "regular" = "monthly_credit",
) => {
  const { data, error } = await supabase
    .from("customers")
    .insert({
      store_owner_id: storeOwnerId,
      name,
      phone,
      customer_type: customerType,
    })
    .select();

  if (error) throw error;
  return data;
};

export const getCustomers = async (storeOwnerId: string) => {
  const { data, error } = await supabase
    .from("customers")
    .select("*")
    .eq("store_owner_id", storeOwnerId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
};

// Credit Transactions functions
export const addCreditTransaction = async (
  storeOwnerId: string,
  customerId: string,
  amount: number,
  creditTerm: "30days" | "flexible" = "30days",
  givenDate: string,
  dueDate?: string,
) => {
  const { data, error } = await supabase
    .from("credit_transactions")
    .insert({
      store_owner_id: storeOwnerId,
      customer_id: customerId,
      amount,
      credit_term: creditTerm,
      given_date: givenDate,
      due_date: dueDate,
      status: "pending",
    })
    .select();

  if (error) throw error;
  return data;
};

export const getCreditTransactions = async (storeOwnerId: string) => {
  const { data, error } = await supabase
    .from("credit_transactions")
    .select("*, customers(name, phone)")
    .eq("store_owner_id", storeOwnerId)
    .eq("status", "pending")
    .order("given_date", { ascending: false });

  if (error) throw error;
  return data;
};

export const getCustomerCredits = async (customerId: string) => {
  const { data, error } = await supabase
    .from("credit_transactions")
    .select("*")
    .eq("customer_id", customerId)
    .eq("status", "pending")
    .order("given_date", { ascending: false });

  if (error) throw error;
  return data;
};

// Payments Received functions
export const addPayment = async (
  storeOwnerId: string,
  customerId: string,
  amount: number,
  paymentDate: string,
  notes?: string,
) => {
  const { data, error } = await supabase
    .from("payments_received")
    .insert({
      store_owner_id: storeOwnerId,
      customer_id: customerId,
      amount,
      payment_date: paymentDate,
      notes,
    })
    .select();

  if (error) throw error;
  return data;
};

export const getPayments = async (storeOwnerId: string, limit = 100) => {
  const { data, error } = await supabase
    .from("payments_received")
    .select("*, customers(name, phone)")
    .eq("store_owner_id", storeOwnerId)
    .order("payment_date", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
};

// Expenses functions
export const addExpense = async (
  storeOwnerId: string,
  expenseDate: string,
  category: string,
  amount: number,
  description?: string,
) => {
  const { data, error } = await supabase
    .from("expenses")
    .insert({
      store_owner_id: storeOwnerId,
      expense_date: expenseDate,
      category,
      amount,
      description,
    })
    .select();

  if (error) throw error;
  return data;
};

export const getExpenses = async (storeOwnerId: string, limit = 100) => {
  const { data, error } = await supabase
    .from("expenses")
    .select("*")
    .eq("store_owner_id", storeOwnerId)
    .order("expense_date", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
};

export const getExpensesByDateRange = async (
  storeOwnerId: string,
  startDate: string,
  endDate: string,
) => {
  const { data, error } = await supabase
    .from("expenses")
    .select("*")
    .eq("store_owner_id", storeOwnerId)
    .gte("expense_date", startDate)
    .lte("expense_date", endDate)
    .order("expense_date", { ascending: false });

  if (error) throw error;
  return data;
};

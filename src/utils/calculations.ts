// Calculate outstanding credit balance for a customer
export const calculateOutstandingCredit = (creditTransactions: any[]) => {
  return creditTransactions.reduce((total, transaction) => {
    if (transaction.status === "pending") {
      return total + parseFloat(transaction.amount || 0);
    }
    return total;
  }, 0);
};

// Calculate total sales for a date range
export const calculateTotalSales = (sales: any[]) => {
  return sales.reduce((total, sale) => {
    return total + parseFloat(sale.total_amount || 0);
  }, 0);
};

// Calculate total expenses for a date range
export const calculateTotalExpenses = (expenses: any[]) => {
  return expenses.reduce((total, expense) => {
    return total + parseFloat(expense.amount || 0);
  }, 0);
};

// Calculate total payments received
export const calculateTotalPayments = (payments: any[]) => {
  return payments.reduce((total, payment) => {
    return total + parseFloat(payment.amount || 0);
  }, 0);
};

// Calculate net profit
export const calculateNetProfit = (
  totalSales: number,
  totalPayments: number,
  totalExpenses: number,
  outstandingCredit: number,
) => {
  return totalSales + totalPayments - totalExpenses - outstandingCredit;
};

// Format currency
export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);
};

// Format date
export const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
};

// Get date in YYYY-MM-DD format
export const getDateString = (date: Date = new Date()) => {
  return date.toISOString().split("T")[0];
};

// Calculate due date (30 days from now)
export const calculateDueDate = (daysFromNow: number = 30) => {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  return getDateString(date);
};

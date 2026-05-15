import { useEffect, useState } from "react";
import { useAuthStore, useDataStore } from "../context/store";
import {
  getDailySales,
  getExpenses,
  getCreditTransactions,
  getPayments,
  getCustomers,
} from "../services/supabase";
import {
  calculateTotalSales,
  calculateTotalExpenses,
  calculateTotalPayments,
  calculateOutstandingCredit,
  calculateNetProfit,
  formatCurrency,
  getDateString,
} from "../utils/calculations";

export default function DashboardPage() {
  const { user } = useAuthStore();
  const {
    sales,
    setSales,
    expenses,
    setExpenses,
    creditTransactions,
    setCreditTransactions,
    payments,
    setPayments,
    customers,
    setCustomers,
  } = useDataStore();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [todaySales, setTodaySales] = useState(0);

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    if (!user?.id) return;

    setIsLoading(true);
    setError("");

    try {
      const today = getDateString();

      // Load all data
      const [
        salesData,
        expensesData,
        creditsData,
        paymentsData,
        customersData,
      ] = await Promise.all([
        getDailySales(user.id, 100),
        getExpenses(user.id, 100),
        getCreditTransactions(user.id),
        getPayments(user.id, 100),
        getCustomers(user.id),
      ]);

      setSales(salesData || []);
      setExpenses(expensesData || []);
      setCreditTransactions(creditsData || []);
      setPayments(paymentsData || []);
      setCustomers(customersData || []);

      // Calculate today's sales
      const todaySalesData = (salesData || []).filter(
        (s) => s.sale_date === today,
      );
      const todayTotal = todaySalesData.reduce(
        (sum, s) => sum + parseFloat(s.total_amount || 0),
        0,
      );
      setTodaySales(todayTotal);
    } catch (err: any) {
      setError(err.message || "Failed to load data");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const totalSales = calculateTotalSales(sales);
  const totalExpenses = calculateTotalExpenses(expenses);
  const totalPayments = calculateTotalPayments(payments);
  const outstandingCredit = calculateOutstandingCredit(creditTransactions);
  const netProfit = calculateNetProfit(
    totalSales,
    totalPayments,
    totalExpenses,
    outstandingCredit,
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back! Here's your store summary.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Today's Sales */}
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-500 text-sm font-medium">Today's Sales</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {formatCurrency(todaySales)}
            </p>
            <p className="text-gray-400 text-xs mt-2">Real-time</p>
          </div>

          {/* Total Sales This Month */}
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-500 text-sm font-medium">Total Sales</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {formatCurrency(totalSales)}
            </p>
            <p className="text-gray-400 text-xs mt-2">
              {sales.length} transactions
            </p>
          </div>

          {/* Outstanding Credit */}
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-500 text-sm font-medium">
              Outstanding Credit
            </p>
            <p className="text-3xl font-bold text-orange-600 mt-2">
              {formatCurrency(outstandingCredit)}
            </p>
            <p className="text-gray-400 text-xs mt-2">
              {creditTransactions.length} pending
            </p>
          </div>

          {/* Net Profit */}
          <div
            className={`rounded-lg shadow p-6 ${netProfit >= 0 ? "bg-green-50" : "bg-red-50"}`}
          >
            <p className="text-gray-500 text-sm font-medium">Net Profit</p>
            <p
              className={`text-3xl font-bold mt-2 ${netProfit >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              {formatCurrency(netProfit)}
            </p>
            <p className="text-gray-400 text-xs mt-2">Overall</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Expenses */}
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-500 text-sm font-medium">Total Expenses</p>
            <p className="text-2xl font-bold text-red-600 mt-2">
              {formatCurrency(totalExpenses)}
            </p>
            <p className="text-gray-400 text-xs mt-2">
              {expenses.length} entries
            </p>
          </div>

          {/* Payments Received */}
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-500 text-sm font-medium">
              Payments Received
            </p>
            <p className="text-2xl font-bold text-blue-600 mt-2">
              {formatCurrency(totalPayments)}
            </p>
            <p className="text-gray-400 text-xs mt-2">
              {payments.length} payments
            </p>
          </div>

          {/* Customers */}
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-500 text-sm font-medium">Customers</p>
            <p className="text-2xl font-bold text-purple-600 mt-2">
              {customers.length}
            </p>
            <p className="text-gray-400 text-xs mt-2">Total registered</p>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="flex flex-wrap gap-3">
            <a
              href="/sales"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
            >
              + Record Sales
            </a>
            <a
              href="/customers"
              className="inline-block bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
            >
              + Add Credit
            </a>
            <a
              href="/expenses"
              className="inline-block bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition"
            >
              + Record Expense
            </a>
            <a
              href="/reports"
              className="inline-block bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition"
            >
              📊 View Reports
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

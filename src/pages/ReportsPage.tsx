import { useEffect, useState } from "react";
import { useAuthStore } from "../context/store";
import {
  getDailySalesByDateRange,
  getExpensesByDateRange,
  getCreditTransactions,
  getPayments,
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
import { startOfMonth, endOfMonth, format } from "date-fns";

export default function ReportsPage() {
  const { user } = useAuthStore();

  const [reportData, setReportData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const [startDate, setStartDate] = useState(
    format(startOfMonth(new Date()), "yyyy-MM-dd"),
  );
  const [endDate, setEndDate] = useState(
    format(endOfMonth(new Date()), "yyyy-MM-dd"),
  );
  const [reportType, setReportType] = useState<"custom" | "monthly" | "daily">(
    "monthly",
  );

  useEffect(() => {
    generateReport();
  }, [user, reportType, startDate, endDate]);

  const generateReport = async () => {
    if (!user?.id) return;

    setIsLoading(true);
    setError("");

    try {
      let finalStartDate = startDate;
      let finalEndDate = endDate;

      if (reportType === "daily") {
        finalStartDate = getDateString();
        finalEndDate = getDateString();
      } else if (reportType === "monthly") {
        finalStartDate = format(startOfMonth(new Date()), "yyyy-MM-dd");
        finalEndDate = format(endOfMonth(new Date()), "yyyy-MM-dd");
      }

      const [sales, expenses, credits, payments] = await Promise.all([
        getDailySalesByDateRange(user.id, finalStartDate, finalEndDate),
        getExpensesByDateRange(user.id, finalStartDate, finalEndDate),
        getCreditTransactions(user.id),
        getPayments(user.id, 100),
      ]);

      const totalSales = calculateTotalSales(sales || []);
      const totalExpenses = calculateTotalExpenses(expenses || []);
      const totalPayments = calculateTotalPayments(payments || []);
      const outstandingCredit = calculateOutstandingCredit(credits || []);
      const netProfit = calculateNetProfit(
        totalSales,
        totalPayments,
        totalExpenses,
        outstandingCredit,
      );

      setReportData({
        period: `${finalStartDate} to ${finalEndDate}`,
        totalSales,
        totalExpenses,
        totalPayments,
        outstandingCredit,
        netProfit,
        salesCount: sales?.length || 0,
        expenseCount: expenses?.length || 0,
      });
    } catch (err: any) {
      setError(err.message || "Failed to generate report");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Reports & Analytics
        </h1>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Report Type & Date Selection */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Report Type
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as any)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="daily">Daily</option>
                <option value="monthly">Monthly</option>
                <option value="custom">Custom Range</option>
              </select>
            </div>

            {reportType === "custom" && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <p className="text-gray-600 mt-2">Generating report...</p>
          </div>
        ) : reportData ? (
          <>
            {/* Report Summary */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="text-center mb-6">
                <h2 className="text-lg font-bold text-gray-900">
                  Report: {reportData.period}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {/* Total Sales */}
                <div className="bg-green-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Total Sales</p>
                  <p className="text-3xl font-bold text-green-600 mt-2">
                    {formatCurrency(reportData.totalSales)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {reportData.salesCount} transactions
                  </p>
                </div>

                {/* Total Expenses */}
                <div className="bg-red-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Total Expenses</p>
                  <p className="text-3xl font-bold text-red-600 mt-2">
                    {formatCurrency(reportData.totalExpenses)}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {reportData.expenseCount} entries
                  </p>
                </div>

                {/* Payments Received */}
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Payments Received</p>
                  <p className="text-3xl font-bold text-blue-600 mt-2">
                    {formatCurrency(reportData.totalPayments)}
                  </p>
                </div>

                {/* Outstanding Credit */}
                <div className="bg-orange-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">Outstanding Credit</p>
                  <p className="text-3xl font-bold text-orange-600 mt-2">
                    {formatCurrency(reportData.outstandingCredit)}
                  </p>
                </div>
              </div>

              {/* Profit Calculation Breakdown */}
              <div className="bg-gray-50 rounded-lg p-6 border-t-4 border-blue-500">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Profit Calculation
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Sales</span>
                    <span className="font-medium text-green-600">
                      +{formatCurrency(reportData.totalSales)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Payments Received</span>
                    <span className="font-medium text-blue-600">
                      +{formatCurrency(reportData.totalPayments)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Expenses</span>
                    <span className="font-medium text-red-600">
                      -{formatCurrency(reportData.totalExpenses)}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Outstanding Credit</span>
                    <span className="font-medium text-orange-600">
                      -{formatCurrency(reportData.outstandingCredit)}
                    </span>
                  </div>
                  <div className="pt-3 border-t border-gray-200">
                    <div className="flex justify-between">
                      <span className="font-bold text-gray-900">
                        Net Profit/Loss
                      </span>
                      <span
                        className={`text-2xl font-bold ${
                          reportData.netProfit >= 0
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {formatCurrency(reportData.netProfit)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Formula */}
            <div className="bg-blue-50 rounded-lg p-6 border-l-4 border-blue-500">
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Formula Used:</span> (Total
                Sales + Payments Received) - (Total Expenses + Outstanding
                Credit) = Net Profit
              </p>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

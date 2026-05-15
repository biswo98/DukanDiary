import { useEffect, useState } from "react";
import { useAuthStore, useDataStore } from "../context/store";
import { addExpense, getExpenses } from "../services/supabase";
import {
  formatDate,
  getDateString,
  formatCurrency,
} from "../utils/calculations";

export default function ExpensesPage() {
  const { user } = useAuthStore();
  const { expenses, setExpenses } = useDataStore();

  const [expenseDate, setExpenseDate] = useState(getDateString());
  const [category, setCategory] = useState("purchase");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const categories = ["purchase", "utilities", "rent", "transport", "other"];

  useEffect(() => {
    if (user?.id) {
      loadExpenses();
    }
  }, [user]);

  const loadExpenses = async () => {
    if (!user?.id) return;
    try {
      const data = await getExpenses(user.id);
      setExpenses(data || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !amount) return;

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const expenseAmount = parseFloat(amount);
      if (expenseAmount <= 0) {
        throw new Error("Amount must be greater than 0");
      }

      await addExpense(
        user.id,
        expenseDate,
        category,
        expenseAmount,
        description,
      );
      setSuccess("Expense recorded successfully!");
      setAmount("");
      setDescription("");
      setCategory("purchase");
      setExpenseDate(getDateString());
      loadExpenses();
    } catch (err: any) {
      setError(err.message || "Failed to record expense");
    } finally {
      setIsLoading(false);
    }
  };

  const totalExpenses = expenses.reduce(
    (sum, e) => sum + parseFloat(e.amount || 0),
    0,
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Expenses</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Expense Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Record Expense
              </h2>

              {error && (
                <div className="bg-red-50 text-red-700 p-3 rounded-md mb-4 text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="bg-green-50 text-green-700 p-3 rounded-md mb-4 text-sm">
                  {success}
                </div>
              )}

              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Expense Date
                  </label>
                  <input
                    type="date"
                    required
                    value={expenseDate}
                    onChange={(e) => setExpenseDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 1000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Milk cans purchase"
                    rows={3}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50"
                >
                  {isLoading ? "Recording..." : "Record Expense"}
                </button>
              </form>
            </div>
          </div>

          {/* Expenses Summary & List */}
          <div className="lg:col-span-2">
            {/* Summary */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Total Expenses
              </h2>
              <div className="flex items-baseline">
                <span className="text-4xl font-bold text-red-600">
                  {formatCurrency(totalExpenses)}
                </span>
                <span className="text-gray-600 ml-2">
                  ({expenses.length} entries)
                </span>
              </div>
            </div>

            {/* Expenses List */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Recent Expenses
              </h2>

              {expenses.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No expenses recorded yet
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">
                          Date
                        </th>
                        <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">
                          Category
                        </th>
                        <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">
                          Description
                        </th>
                        <th className="text-right px-4 py-2 text-sm font-semibold text-gray-700">
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenses.map((expense) => (
                        <tr
                          key={expense.id}
                          className="border-b border-gray-100 hover:bg-gray-50"
                        >
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {formatDate(expense.expense_date)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            <span className="inline-block bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs font-medium">
                              {expense.category}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {expense.description || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-right font-medium text-red-600">
                            -{formatCurrency(expense.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

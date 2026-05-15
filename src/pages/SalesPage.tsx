import { useEffect, useState } from "react";
import { useAuthStore, useDataStore } from "../context/store";
import { addDailySale, getDailySales } from "../services/supabase";
import {
  formatDate,
  getDateString,
  formatCurrency,
} from "../utils/calculations";

export default function SalesPage() {
  const { user } = useAuthStore();
  const { sales, setSales } = useDataStore();

  const [saleDate, setSaleDate] = useState(getDateString());
  const [totalItems, setTotalItems] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (user?.id) {
      loadSales();
    }
  }, [user]);

  const loadSales = async () => {
    if (!user?.id) return;
    try {
      const data = await getDailySales(user.id);
      setSales(data || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleAddSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;

    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const amount = parseFloat(totalAmount);
      const items = parseInt(totalItems) || 0;

      if (amount <= 0) {
        throw new Error("Amount must be greater than 0");
      }

      const result = await addDailySale(
        user.id,
        saleDate,
        items,
        amount,
        notes,
      );

      if (result) {
        setSuccess("Sale recorded successfully!");
        setTotalItems("");
        setTotalAmount("");
        setNotes("");
        setSaleDate(getDateString());
        loadSales();
      }
    } catch (err: any) {
      setError(err.message || "Failed to record sale");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Daily Sales</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Sale Form */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Record Sale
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

              <form onSubmit={handleAddSale} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sale Date
                  </label>
                  <input
                    type="date"
                    required
                    value={saleDate}
                    onChange={(e) => setSaleDate(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Items Sold
                  </label>
                  <input
                    type="number"
                    value={totalItems}
                    onChange={(e) => setTotalItems(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total Amount (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={totalAmount}
                    onChange={(e) => setTotalAmount(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 5000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Notes (Optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Any notes about this sale..."
                    rows={3}
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? "Recording..." : "Record Sale"}
                </button>
              </form>
            </div>
          </div>

          {/* Recent Sales List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Recent Sales
              </h2>

              {sales.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No sales recorded yet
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
                          Items
                        </th>
                        <th className="text-right px-4 py-2 text-sm font-semibold text-gray-700">
                          Amount
                        </th>
                        <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sales.map((sale) => (
                        <tr
                          key={sale.id}
                          className="border-b border-gray-100 hover:bg-gray-50"
                        >
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {formatDate(sale.sale_date)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {sale.total_items_count || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">
                            {formatCurrency(sale.total_amount)}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-600">
                            {sale.notes || "-"}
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

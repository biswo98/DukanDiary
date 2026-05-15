import { useEffect, useState } from "react";
import { useAuthStore, useDataStore } from "../context/store";
import {
  addCustomer,
  getCustomers,
  addCreditTransaction,
  getCustomerCredits,
  addPayment,
} from "../services/supabase";
import {
  formatCurrency,
  getDateString,
  calculateDueDate,
} from "../utils/calculations";

export default function CustomersPage() {
  const { user } = useAuthStore();
  const { customers, setCustomers } = useDataStore();

  const [newCustomerName, setNewCustomerName] = useState("");
  const [newCustomerPhone, setNewCustomerPhone] = useState("");
  const [customerType, setCustomerType] = useState<
    "monthly_credit" | "flexible"
  >("monthly_credit");
  const [isLoadingCustomer, setIsLoadingCustomer] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [creditAmount, setCreditAmount] = useState("");
  const [creditTerm, setCreditTerm] = useState<"30days" | "flexible">("30days");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [isLoadingCredit, setIsLoadingCredit] = useState(false);

  const [customerDebts, setCustomerDebts] = useState<any[]>([]);

  useEffect(() => {
    if (user?.id) {
      loadCustomers();
    }
  }, [user]);

  useEffect(() => {
    if (selectedCustomerId) {
      loadCustomerDebts();
    }
  }, [selectedCustomerId]);

  const loadCustomers = async () => {
    if (!user?.id) return;
    try {
      const data = await getCustomers(user.id);
      setCustomers(data || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const loadCustomerDebts = async () => {
    if (!selectedCustomerId) return;
    try {
      const data = await getCustomerCredits(selectedCustomerId);
      setCustomerDebts(data || []);
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !newCustomerName) return;

    setIsLoadingCustomer(true);
    setError("");
    setSuccess("");

    try {
      await addCustomer(
        user.id,
        newCustomerName,
        newCustomerPhone,
        customerType,
      );
      setSuccess("Customer added successfully!");
      setNewCustomerName("");
      setNewCustomerPhone("");
      loadCustomers();
    } catch (err: any) {
      setError(err.message || "Failed to add customer");
    } finally {
      setIsLoadingCustomer(false);
    }
  };

  const handleAddCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !selectedCustomerId || !creditAmount) return;

    setIsLoadingCredit(true);
    setError("");
    setSuccess("");

    try {
      const amount = parseFloat(creditAmount);
      const dueDate =
        creditTerm === "30days" ? calculateDueDate(30) : calculateDueDate(0);

      await addCreditTransaction(
        user.id,
        selectedCustomerId,
        amount,
        creditTerm,
        getDateString(),
        dueDate,
      );
      setSuccess("Credit added successfully!");
      setCreditAmount("");
      loadCustomerDebts();
    } catch (err: any) {
      setError(err.message || "Failed to add credit");
    } finally {
      setIsLoadingCredit(false);
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id || !selectedCustomerId || !paymentAmount) return;

    setIsLoadingCredit(true);
    setError("");
    setSuccess("");

    try {
      const amount = parseFloat(paymentAmount);
      await addPayment(user.id, selectedCustomerId, amount, getDateString());
      setSuccess("Payment recorded successfully!");
      setPaymentAmount("");
      loadCustomerDebts();
    } catch (err: any) {
      setError(err.message || "Failed to record payment");
    } finally {
      setIsLoadingCredit(false);
    }
  };

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);
  const totalDebt = customerDebts.reduce(
    (sum, d) => sum + parseFloat(d.amount || 0),
    0,
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Customers & Credit
        </h1>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-50 text-green-700 p-4 rounded-lg mb-6">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add New Customer */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Add New Customer
              </h2>

              <form onSubmit={handleAddCustomer} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    required
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Rajesh"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone (Optional)
                  </label>
                  <input
                    type="tel"
                    value={newCustomerPhone}
                    onChange={(e) => setNewCustomerPhone(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., 9876543210"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer Type
                  </label>
                  <select
                    value={customerType}
                    onChange={(e) =>
                      setCustomerType(
                        e.target.value as "monthly_credit" | "flexible",
                      )
                    }
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="monthly_credit">Monthly Credit</option>
                    <option value="flexible">Flexible</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isLoadingCustomer}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50"
                >
                  {isLoadingCustomer ? "Adding..." : "Add Customer"}
                </button>
              </form>
            </div>

            {/* Select Customer */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">
                Select Customer
              </h2>

              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
              >
                <option value="">Choose a customer...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              {selectedCustomer && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold">
                      {selectedCustomer.name}
                    </span>
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Type:{" "}
                    <span className="font-semibold">
                      {selectedCustomer.customer_type}
                    </span>
                  </p>
                  {selectedCustomer.phone && (
                    <p className="text-sm text-gray-600 mt-1">
                      Phone:{" "}
                      <span className="font-semibold">
                        {selectedCustomer.phone}
                      </span>
                    </p>
                  )}
                  <div className="mt-3 pt-3 border-t border-blue-200">
                    <p className="text-sm text-gray-600">
                      Outstanding Debt:{" "}
                      <span className="font-bold text-orange-600">
                        {formatCurrency(totalDebt)}
                      </span>
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Add Credit & Payment Forms */}
          <div className="lg:col-span-2">
            {selectedCustomer && (
              <>
                {/* Add Credit */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">
                    Give Credit
                  </h2>

                  <form onSubmit={handleAddCredit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Credit Amount (₹)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={creditAmount}
                        onChange={(e) => setCreditAmount(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., 5000"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Credit Term
                      </label>
                      <select
                        value={creditTerm}
                        onChange={(e) =>
                          setCreditTerm(e.target.value as "30days" | "flexible")
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="30days">30 Days</option>
                        <option value="flexible">Flexible</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoadingCredit}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50"
                    >
                      {isLoadingCredit ? "Adding..." : "Add Credit"}
                    </button>
                  </form>
                </div>

                {/* Record Payment */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">
                    Record Payment
                  </h2>

                  <form onSubmit={handlePayment} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Payment Amount (₹)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="e.g., 5000"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isLoadingCredit}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50"
                    >
                      {isLoadingCredit ? "Recording..." : "Record Payment"}
                    </button>
                  </form>
                </div>

                {/* Customer Debts */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">
                    Outstanding Credits
                  </h2>

                  {customerDebts.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">
                      No outstanding credits
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {customerDebts.map((debt) => (
                        <div
                          key={debt.id}
                          className="flex justify-between items-center p-3 bg-gray-50 rounded"
                        >
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {formatCurrency(debt.amount)}
                            </p>
                            <p className="text-xs text-gray-500">
                              Term: {debt.credit_term} • Due:{" "}
                              {debt.due_date || "Flexible"}
                            </p>
                          </div>
                          <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs rounded">
                            Pending
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

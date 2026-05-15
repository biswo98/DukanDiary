import { create } from "zustand";

interface AuthState {
  user: any | null;
  isLoading: boolean;
  error: string | null;
  setUser: (user: any | null) => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  error: null,
  setUser: (user) => set({ user }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));

interface DataState {
  customers: any[];
  sales: any[];
  expenses: any[];
  creditTransactions: any[];
  payments: any[];
  setCustomers: (customers: any[]) => void;
  setSales: (sales: any[]) => void;
  setExpenses: (expenses: any[]) => void;
  setCreditTransactions: (creditTransactions: any[]) => void;
  setPayments: (payments: any[]) => void;
}

export const useDataStore = create<DataState>((set) => ({
  customers: [],
  sales: [],
  expenses: [],
  creditTransactions: [],
  payments: [],
  setCustomers: (customers) => set({ customers }),
  setSales: (sales) => set({ sales }),
  setExpenses: (expenses) => set({ expenses }),
  setCreditTransactions: (creditTransactions) => set({ creditTransactions }),
  setPayments: (payments) => set({ payments }),
}));

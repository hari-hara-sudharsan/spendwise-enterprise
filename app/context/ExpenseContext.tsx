'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from 'react';
import type { RiskLevel } from '../lib/utils';
import {
  createExpense,
  getExpenses,
  updateExpenseStatus as updateExpenseStatusInDB,
} from '../lib/expense-service';

export type AuditEntry = {
  action: string;
  by: string;
  timestamp: string;
};

export type Expense = {
  id: number;
  amount: string;
  merchant: string;
  date: string;
  category: string;
  description: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  submittedBy: string;
  riskLevel: RiskLevel;
  policyWarning: string | null;
  auditTrail: AuditEntry[];
  receiptUrl?: string;
};

type NewExpenseInput = {
  amount: string;
  merchant: string;
  date: string;
  category: string;
  description: string;
  receiptUrl?: string;
};

type ExpenseContextType = {
  expenses: Expense[];
  loading: boolean;
  refreshExpenses: () => Promise<void>;
  addExpense: (expense: NewExpenseInput) => Promise<void>;
  updateExpenseStatus: (
    id: number,
    status: 'Approved' | 'Rejected'
  ) => Promise<void>;
};

const ExpenseContext = createContext<
  ExpenseContextType | undefined
>(undefined);

export function ExpenseProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  async function refreshExpenses() {
    setLoading(true);

    try {
      const rows = await getExpenses();

      const mapped: Expense[] = rows.map((row: any) => ({
        id: row.id,
        amount: String(row.amount),
        merchant: row.merchant,
        date: row.expense_date,
        category: row.category,
        description: row.description || '',
        status: row.status,
        submittedBy: 'User', // We will replace with profile lookup later
        riskLevel: row.risk_level || 'Low',
        policyWarning: row.policy_warning,
        auditTrail: [],
        receiptUrl: row.receipt_url,
      }));

      setExpenses(mapped);
    } catch (error) {
      console.error('Failed to load expenses:', error);
      setExpenses([]);
    }

    setLoading(false);
  }

  useEffect(() => {
    refreshExpenses();
  }, []);

  async function addExpense(expense: NewExpenseInput) {
    await createExpense(expense);
    await refreshExpenses();
  }

  async function updateExpenseStatus(
    id: number,
    status: 'Approved' | 'Rejected'
  ) {
    await updateExpenseStatusInDB(id, status);
    await refreshExpenses();
  }

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        loading,
        refreshExpenses,
        addExpense,
        updateExpenseStatus,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);

  if (!context) {
    throw new Error(
      'useExpenses must be used within ExpenseProvider'
    );
  }

  return context;
}
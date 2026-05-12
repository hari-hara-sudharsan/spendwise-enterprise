'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabase';

type Expense = {
  id: number;
  merchant: string;
  amount: number;
  status: string;
};

export default function TestDBPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(
    null
  );

  useEffect(() => {
    async function loadExpenses() {
      const { data, error } = await supabase
        .from('expenses')
        .select('id, merchant, amount, status')
        .order('id', { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        setExpenses(data || []);
      }

      setLoading(false);
    }

    loadExpenses();
  }, []);

  if (loading) {
    return (
      <div className="p-10 text-xl">
        Connecting to database...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10 text-red-600">
        Error: {error}
      </div>
    );
  }

  return (
    <div className="p-10">
      <h1 className="text-4xl font-bold mb-6">
        Database Connection Successful 🎉
      </h1>

      <p className="text-gray-600 mb-8">
        Found {expenses.length} expense record(s).
      </p>

      <div className="space-y-4">
        {expenses.map((expense) => (
          <div
            key={expense.id}
            className="bg-white border rounded-2xl p-4"
          >
            <p className="font-semibold">
              {expense.merchant}
            </p>
            <p className="text-gray-500">
              ${expense.amount} • {expense.status}
            </p>
          </div>
        ))}

        {expenses.length === 0 && (
          <p className="text-gray-500">
            No expenses yet. This is normal.
          </p>
        )}
      </div>
    </div>
  );
}
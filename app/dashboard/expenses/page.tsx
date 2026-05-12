'use client';

import Sidebar from '../../components/Sidebar';
import { useExpenses } from '../../context/ExpenseContext';
import { format } from 'date-fns';
import { Download } from 'lucide-react';
import { exportExpensesToCSV } from '../../lib/utils';

import ProtectedRoute from '../../components/ProtectedRoute';
import RoleGuard from '../../components/RoleGuard';

export default function MyExpenses() {
  const { expenses, loading } = useExpenses();

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading expenses...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const statusColor = (status: string) => {
    if (status === 'Approved') return 'bg-emerald-100 text-emerald-700';
    if (status === 'Rejected') return 'bg-red-100 text-red-700';
    return 'bg-amber-100 text-amber-700';
  };

  return (
    <ProtectedRoute>
      <RoleGuard allowedRoles={['employee', 'manager', 'executive']}>
        <div className="flex">
          <Sidebar />

          <div className="ml-72 flex-1 p-8">
            <div className="max-w-6xl mx-auto">
              {/* Header */}
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h1 className="text-4xl font-bold text-gray-900">My Expenses</h1>
                  <p className="text-gray-600 mt-1">
                    Track all submitted expenses and their approval status.
                  </p>
                </div>

                <button
                  onClick={() => exportExpensesToCSV(expenses)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-2xl font-medium flex items-center gap-2 transition"
                >
                  <Download className="w-5 h-5" />
                  Export CSV
                </button>
              </div>

              {/* Table */}
              <div className="bg-white rounded-3xl shadow-sm border overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left p-6 font-medium text-gray-500">Date</th>
                      <th className="text-left p-6 font-medium text-gray-500">Merchant</th>
                      <th className="text-left p-6 font-medium text-gray-500">Category</th>
                      <th className="text-left p-6 font-medium text-gray-500">Amount</th>
                      <th className="text-left p-6 font-medium text-gray-500">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {expenses.map((expense) => (
                      <tr
                        key={expense.id}
                        className="border-b last:border-0 hover:bg-gray-50"
                      >
                        <td className="p-6">
                          {format(new Date(expense.date), 'MMM dd, yyyy')}
                        </td>
                        <td className="p-6 font-medium">{expense.merchant}</td>
                        <td className="p-6 text-gray-600">{expense.category}</td>
                        <td className="p-6 font-semibold">${expense.amount}</td>
                        <td className="p-6">
                          <span
                            className={`px-4 py-1.5 rounded-full text-sm font-medium ${statusColor(
                              expense.status
                            )}`}
                          >
                            {expense.status}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {expenses.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="p-12 text-center text-gray-500"
                        >
                          No expenses submitted yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </RoleGuard>
    </ProtectedRoute>
  );
}
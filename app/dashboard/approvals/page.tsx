'use client';

import Sidebar from '../../components/Sidebar';
import { useExpenses, Expense } from '../../context/ExpenseContext';
import {
  Check,
  X,
  Eye,
  Shield,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';

import ProtectedRoute from '../../components/ProtectedRoute';
import RoleGuard from '../../components/RoleGuard';
import { toast } from 'sonner';

export default function Approvals() {
  const {
    expenses,
    loading,
    updateExpenseStatus,
  } = useExpenses();

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading approval queue...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }
  const [selectedExpense, setSelectedExpense] =
    useState<Expense | null>(null);

  // Prioritize High risk first, then Medium, then Low
  const riskPriority = {
    High: 3,
    Medium: 2,
    Low: 1,
  };

  const pendingExpenses = expenses
    .filter((expense) => expense.status === 'Pending')
    .sort(
      (a, b) =>
        riskPriority[b.riskLevel] - riskPriority[a.riskLevel]
    );

  const [processingId, setProcessingId] =
    useState<number | null>(null);

  const handleApprove = async (id: number) => {
    try {
      setProcessingId(id);

      await updateExpenseStatus(id, 'Approved');

      toast.success('Expense approved.', {
        description:
          'The employee will see the updated status immediately.',
      });

      if (selectedExpense?.id === id) {
        setSelectedExpense(null);
      }
    } catch (error: any) {
      toast.error('Approval failed.', {
        description:
          error?.message ||
          'Unable to update the expense status.',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: number) => {
    try {
      setProcessingId(id);

      await updateExpenseStatus(id, 'Rejected');

      toast.success('Expense rejected.', {
        description:
          'The request has been marked as rejected.',
      });

      if (selectedExpense?.id === id) {
        setSelectedExpense(null);
      }
    } catch (error: any) {
      toast.error('Rejection failed.', {
        description:
          error?.message ||
          'Unable to update the expense status.',
      });
    } finally {
      setProcessingId(null);
    }
  };

  const riskStyles = {
    Low: 'bg-emerald-100 text-emerald-700',
    Medium: 'bg-amber-100 text-amber-700',
    High: 'bg-red-100 text-red-700',
  };

  return (
    <ProtectedRoute>
      <RoleGuard allowedRoles={['manager', 'executive']}>
        <div className="flex">
          <Sidebar />

          <div className="ml-72 flex-1 p-8 bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto">
              {/* Header */}
              <div className="flex justify-between items-center mb-8">
                <div>
                  <h1 className="text-4xl font-bold text-gray-900">
                    Approvals
                  </h1>
                  <p className="text-gray-600 mt-2">
                    Risk-prioritized manager review queue.
                  </p>
                </div>

                <div className="bg-blue-50 text-blue-700 px-4 py-2 rounded-2xl text-sm font-medium">
                  Manager View
                </div>
              </div>

              {pendingExpenses.length === 0 ? (
                <div className="bg-white rounded-3xl p-16 text-center shadow-sm border">
                  <Check className="w-16 h-16 mx-auto text-emerald-500 mb-4" />
                  <h3 className="text-2xl font-semibold text-gray-900">
                    All caught up!
                  </h3>
                  <p className="text-gray-500 mt-2">
                    No pending expenses to review.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                  {/* Review Queue */}
                  <div className="xl:col-span-2 bg-white rounded-3xl shadow-sm border overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50 border-b">
                        <tr>
                          <th className="text-left p-5 font-medium text-gray-500">
                            Employee
                          </th>
                          <th className="text-left p-5 font-medium text-gray-500">
                            Merchant
                          </th>
                          <th className="text-left p-5 font-medium text-gray-500">
                            Amount
                          </th>
                          <th className="text-left p-5 font-medium text-gray-500">
                            Risk
                          </th>
                          <th className="text-left p-5 font-medium text-gray-500">
                            Actions
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {pendingExpenses.map((expense) => (
                          <tr
                            key={expense.id}
                            className="border-b last:border-0 hover:bg-gray-50"
                          >
                            <td className="p-5">
                              {expense.submittedBy}
                            </td>

                            <td className="p-5">
                              <div>
                                <p className="font-medium">
                                  {expense.merchant}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {format(
                                    new Date(expense.date),
                                    'MMM dd, yyyy'
                                  )}
                                </p>
                              </div>
                            </td>

                            <td className="p-5 font-semibold">
                              ${expense.amount}
                            </td>

                            <td className="p-5">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-medium ${riskStyles[expense.riskLevel]}`}
                              >
                                <Shield className="w-3 h-3 inline mr-1" />
                                {expense.riskLevel}
                              </span>
                            </td>

                            <td className="p-5">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() =>
                                    handleApprove(expense.id)
                                  }
                                  disabled={processingId === expense.id}
                                  className="bg-emerald-600 text-white p-2 rounded-xl hover:bg-emerald-700 transition disabled:opacity-50"
                                  title="Approve"
                                >
                                  <Check className="w-4 h-4" />
                                </button>

                                <button
                                  onClick={() =>
                                    handleReject(expense.id)
                                  }
                                  disabled={processingId === expense.id}
                                  className="bg-red-600 text-white p-2 rounded-xl hover:bg-red-700 transition disabled:opacity-50"
                                  title="Reject"
                                >
                                  <X className="w-4 h-4" />
                                </button>

                                <button
                                  onClick={() =>
                                    setSelectedExpense(expense)
                                  }
                                  className="bg-gray-100 text-gray-600 p-2 rounded-xl hover:bg-gray-200 transition"
                                  title="View Details"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Detail Panel */}
                  <div className="bg-white rounded-3xl shadow-sm border p-6">
                    {!selectedExpense ? (
                      <div className="text-center text-gray-500 py-12">
                        <Eye className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                        Select an expense to review details.
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div>
                          <h2 className="text-2xl font-bold text-gray-900">
                            Expense Details
                          </h2>
                          <p className="text-gray-500">
                            Comprehensive review information.
                          </p>
                        </div>

                        <div className="space-y-3 text-sm">
                          <Detail label="Merchant" value={selectedExpense.merchant} />
                          <Detail label="Amount" value={`$${selectedExpense.amount}`} />
                          <Detail label="Category" value={selectedExpense.category} />
                          <Detail label="Employee" value={selectedExpense.submittedBy} />
                          <Detail label="Date" value={selectedExpense.date} />
                        </div>

                        <div>
                          <p className="font-medium text-gray-900 mb-2">
                            Description
                          </p>
                          <p className="text-sm text-gray-600 bg-gray-50 rounded-2xl p-4">
                            {selectedExpense.description || 'No description provided.'}
                          </p>
                        </div>

                        {selectedExpense.policyWarning && (
                          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
                            <div className="flex gap-3">
                              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                              <p className="text-sm text-amber-800">
                                {selectedExpense.policyWarning}
                              </p>
                            </div>
                          </div>
                        )}

                        <div>
                          <p className="font-medium text-gray-900 mb-3">
                            Audit Trail
                          </p>
                          <div className="space-y-3">
                            {selectedExpense.auditTrail.map((entry, index) => (
                              <div
                                key={index}
                                className="flex gap-3 text-sm"
                              >
                                <Clock className="w-4 h-4 text-gray-400 mt-0.5" />
                                <div>
                                  <p className="font-medium text-gray-900">
                                    {entry.action}
                                  </p>
                                  <p className="text-gray-500">
                                    {entry.by}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </RoleGuard>
    </ProtectedRoute>
  );
}

function Detail({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-900 text-right">
        {value}
      </span>
    </div>
  );
}
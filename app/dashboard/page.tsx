'use client';

import Sidebar from '../components/Sidebar';
import { useExpenses } from '../context/ExpenseContext';
import {
  Receipt,
  Clock,
  CheckCircle,
  ShieldAlert,
  DollarSign,
  TrendingUp,
} from 'lucide-react';

import ProtectedRoute from '../components/ProtectedRoute';
import RoleGuard from '../components/RoleGuard';

export default function Dashboard() {
  const { expenses, loading } = useExpenses();

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading analytics...</p>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  const totalSpend = expenses.reduce(
    (sum, expense) => sum + parseFloat(expense.amount || '0'),
    0
  );

  const pendingCount = expenses.filter(
    (expense) => expense.status === 'Pending'
  ).length;

  const approvedCount = expenses.filter(
    (expense) => expense.status === 'Approved'
  ).length;

  const highRiskCount = expenses.filter(
    (expense) => expense.riskLevel === 'High'
  ).length;

  const mediumRiskCount = expenses.filter(
    (expense) => expense.riskLevel === 'Medium'
  ).length;

  const estimatedHoursSaved = Math.max(1, expenses.length * 0.25); // ~15 minutes saved each
  const estimatedCostSaved = estimatedHoursSaved * 25; // Assume $25/hour

  const stats = [
    {
      label: 'Total Spend',
      value: `$${totalSpend.toFixed(2)}`,
      subtitle: 'Across all submitted expenses',
      icon: DollarSign,
      iconColor: 'text-blue-600',
    },
    {
      label: 'Pending Approvals',
      value: pendingCount.toString(),
      subtitle: 'Awaiting manager review',
      icon: Clock,
      iconColor: 'text-amber-600',
    },
    {
      label: 'Approved Expenses',
      value: approvedCount.toString(),
      subtitle: 'Successfully processed',
      icon: CheckCircle,
      iconColor: 'text-emerald-600',
    },
    {
      label: 'High-Risk Flags',
      value: highRiskCount.toString(),
      subtitle: `${mediumRiskCount} medium-risk items`,
      icon: ShieldAlert,
      iconColor: 'text-red-600',
    },
    {
      label: 'Hours Saved',
      value: `${estimatedHoursSaved.toFixed(1)}h`,
      subtitle: 'Estimated employee productivity gain',
      icon: TrendingUp,
      iconColor: 'text-purple-600',
    },
    {
      label: 'Cost Saved',
      value: `$${estimatedCostSaved.toFixed(0)}`,
      subtitle: 'Estimated operational savings',
      icon: Receipt,
      iconColor: 'text-indigo-600',
    },
  ];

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
              <div className="mb-10">
                <h1 className="text-4xl font-bold text-gray-900">
                  Executive Analytics Dashboard
                </h1>
                <p className="text-gray-600 mt-2">
                  Real-time financial visibility, compliance monitoring, and ROI insights.
                </p>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-10">
                {stats.map((stat, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-3xl p-6 shadow-sm border"
                  >
                    <stat.icon className={`w-8 h-8 ${stat.iconColor}`} />
                    <p className="text-4xl font-bold text-gray-900 mt-6">
                      {stat.value}
                    </p>
                    <p className="font-medium text-gray-900 mt-2">
                      {stat.label}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {stat.subtitle}
                    </p>
                  </div>
                ))}
              </div>

              {/* Recent High-Priority Items */}
              <div className="bg-white rounded-3xl p-8 shadow-sm border">
                <h2 className="text-2xl font-semibold text-gray-900 mb-6">
                  Recent Expenses
                </h2>

                {expenses.length === 0 ? (
                  <p className="text-gray-500">No expenses submitted yet.</p>
                ) : (
                  <div className="space-y-4">
                    {expenses.slice(0, 8).map((expense) => (
                      <div
                        key={expense.id}
                        className="flex justify-between items-center border-b last:border-0 pb-4 last:pb-0"
                      >
                        <div>
                          <p className="font-medium text-gray-900">
                            {expense.merchant}
                          </p>
                          <p className="text-sm text-gray-500">
                            {expense.category} • {expense.submittedBy}
                          </p>
                        </div>

                        <div className="flex items-center gap-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${
                              riskStyles[expense.riskLevel]
                            }`}
                          >
                            {expense.riskLevel}
                          </span>

                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              ${expense.amount}
                            </p>
                            <p className="text-sm text-gray-500">
                              {expense.status}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </RoleGuard>
    </ProtectedRoute>
  );
}

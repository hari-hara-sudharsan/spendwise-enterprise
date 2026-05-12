'use client';

import Sidebar from '../../components/Sidebar';
import { useState } from 'react';
import {
  Upload,
  Check,
  AlertTriangle,
  Shield,
  Copy,
} from 'lucide-react';
import Tesseract from 'tesseract.js';
import { useExpenses } from '../../context/ExpenseContext';
import {
  checkPolicyViolation,
  calculateRiskLevel,
  detectDuplicate,
} from '../../lib/utils';

import ProtectedRoute from '../../components/ProtectedRoute';
import { uploadReceipt } from '../../lib/storage';
import RoleGuard from '../../components/RoleGuard';

import { toast } from 'sonner';
import { supabase } from '../../lib/supabase';

export default function NewExpense() {
  const { addExpense, expenses } = useExpenses();

  const [image, setImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] =
    useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [policyWarning, setPolicyWarning] =
    useState<string | null>(null);
  const [riskLevel, setRiskLevel] = useState<
    'Low' | 'Medium' | 'High'
  >('Low');
  const [duplicateFound, setDuplicateFound] =
    useState(false);

  const [formData, setFormData] = useState({
    amount: '',
    merchant: '',
    date: new Date().toISOString().split('T')[0],
    category: 'Meals',
    description: '',
  });

  const updateAnalysis = (data: typeof formData) => {
    setPolicyWarning(checkPolicyViolation(data));
    setRiskLevel(calculateRiskLevel(data));

    const duplicate = detectDuplicate(
      {
        merchant: data.merchant,
        amount: data.amount,
        date: data.date,
      },
      expenses
    );

    setDuplicateFound(!!duplicate);
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);

    const reader = new FileReader();

    reader.onload = async (event) => {
      const result = event.target?.result as string;
      setImage(result);
      await processOCR(result);
    };

    reader.readAsDataURL(file);
  };

  const processOCR = async (imageData: string) => {
    setIsProcessing(true);

    try {
      const {
        data: { text },
      } = await Tesseract.recognize(imageData, 'eng');

      const amountMatch = text.match(
        /[\$₹]?\s*(\d{1,6}(?:\.\d{2})?)/
      );

      const updated = {
        ...formData,
        amount: amountMatch ? amountMatch[1] : '',
      };

      setFormData(updated);
      updateAnalysis(updated);
    } catch (error) {
      console.error('OCR failed:', error);
      alert(
        'Receipt could not be read clearly. Please enter details manually.'
      );
    }

    setIsProcessing(false);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement |
      HTMLTextAreaElement |
      HTMLSelectElement
    >
  ) => {
    const updated = {
      ...formData,
      [e.target.name]: e.target.value,
    };

    setFormData(updated);
    updateAnalysis(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      setSubmitting(true);

      // Step 1 — Get the authenticated user
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        throw new Error('User is not authenticated.');
      }

      console.log('Authenticated user ID:', session.user.id);

      let receiptUrl: string | undefined;

      if (selectedFile) {
        receiptUrl = await uploadReceipt(selectedFile);
      }

      // Step 2 — Insert with user_id
      const { error } = await supabase
        .from('expenses')
        .insert([
          {
            user_id: session.user.id,
            merchant: formData.merchant,
            amount: Number(formData.amount),
            category: formData.category,
            expense_date: formData.date,
            description: formData.description,
            status: 'pending',
            risk_level: riskLevel.toLowerCase(),
            duplicate_flag: duplicateFound,
            receipt_url: receiptUrl || null,
          },
        ]);

      if (error) throw error;

      // Refresh the expenses list in context
      await addExpense({
        ...formData,
        receiptUrl,
      }).catch(() => {
        // Ignore context refresh errors — the DB insert already succeeded
      });

      toast.success('Expense submitted successfully.', {
        description:
          riskLevel === 'High'
            ? 'High-risk expense flagged for additional review.'
            : duplicateFound
            ? 'Potential duplicate detected and flagged.'
            : 'Your expense is now pending manager approval.',
      });

      setFormData({
        amount: '',
        merchant: '',
        date: new Date().toISOString().split('T')[0],
        category: 'Meals',
        description: '',
      });

      setImage(null);
      setSelectedFile(null);
      setPolicyWarning(null);
      setRiskLevel('Low');
      setDuplicateFound(false);
    } catch (error: any) {
      toast.error('Failed to submit expense.', {
        description:
          error?.message ||
          'An unexpected error occurred.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const riskColor = {
    Low: 'bg-emerald-100 text-emerald-700',
    Medium: 'bg-amber-100 text-amber-700',
    High: 'bg-red-100 text-red-700',
  };

  return (
    <ProtectedRoute>
      <RoleGuard allowedRoles={['employee', 'manager', 'executive']}>
        <div className="flex">
          <Sidebar />

          <div className="ml-72 flex-1 p-8 bg-gray-50 min-h-screen">
            <div className="max-w-2xl mx-auto">
              <h1 className="text-4xl font-bold mb-2">
                New Expense
              </h1>
              <p className="text-gray-600 mb-8">
                AI-powered submission with risk analysis
              </p>

              <div className="bg-white rounded-3xl shadow-sm border p-8">
                {/* Upload Area */}
                <div className="border-2 border-dashed border-gray-300 rounded-2xl p-10 text-center mb-8">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="receipt-upload"
                  />
                  <label
                    htmlFor="receipt-upload"
                    className="cursor-pointer"
                  >
                    <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="font-medium">
                      Upload Receipt
                    </p>
                    <p className="text-sm text-gray-500">
                      PNG, JPG up to 10MB
                    </p>
                  </label>
                </div>

                {image && (
                  <img
                    src={image}
                    alt="Receipt"
                    className="max-h-64 mx-auto rounded-xl border mb-6"
                  />
                )}

                {isProcessing && (
                  <p className="text-blue-600 text-center mb-6">
                    Reading receipt with AI...
                  </p>
                )}

                {/* Risk Badge */}
                <div className="mb-6">
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-medium ${riskColor[riskLevel]}`}
                  >
                    <Shield className="w-4 h-4 inline mr-2" />
                    Risk Level: {riskLevel}
                  </span>
                </div>

                {/* Policy Warning */}
                {policyWarning && (
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex gap-3">
                    <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                    <p className="text-amber-800 text-sm">
                      {policyWarning}
                    </p>
                  </div>
                )}

                {/* Duplicate Warning */}
                {duplicateFound && (
                  <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6 flex gap-3">
                    <Copy className="w-5 h-5 text-red-600 mt-0.5" />
                    <p className="text-red-800 text-sm">
                      Potential duplicate expense detected.
                    </p>
                  </div>
                )}

                {/* Form */}
                <form
                  onSubmit={handleSubmit}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Merchant</label>
                      <input
                        type="text"
                        name="merchant"
                        value={formData.merchant}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="e.g. Starbucks"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Amount ($)</label>
                      <input
                        type="number"
                        name="amount"
                        value={formData.amount}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
                        placeholder="0.00"
                        step="0.01"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                      <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
                      >
                        <option value="Meals">Meals</option>
                        <option value="Travel">Travel</option>
                        <option value="Office">Office</option>
                        <option value="Software">Software</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none h-32"
                      placeholder="What was this expense for?"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Check className="w-5 h-5" />
                    {submitting
                      ? 'Submitting...'
                      : 'Submit for Approval'}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </RoleGuard>
    </ProtectedRoute>
  );
}
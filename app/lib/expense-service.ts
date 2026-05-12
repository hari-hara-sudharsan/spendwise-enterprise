import { supabase } from './supabase';
import {
  calculateRiskLevel,
  checkPolicyViolation,
} from './utils';

export async function createExpense(expense: {
  amount: string;
  merchant: string;
  date: string;
  category: string;
  description: string;
  receiptUrl?: string;
}) {
  // Get current user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('User not authenticated');
  }

  // Calculate business rules
  const riskLevel = calculateRiskLevel(expense);
  const policyWarning =
    checkPolicyViolation(expense);

  // Insert into database
  const { data, error } = await supabase
    .from('expenses')
    .insert({
      user_id: user.id,
      amount: parseFloat(expense.amount),
      merchant: expense.merchant,
      expense_date: expense.date,
      category: expense.category,
      description: expense.description,
      risk_level: riskLevel,
      policy_warning: policyWarning,
      receipt_url: expense.receiptUrl || null,
      status: 'Pending',
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  // Create audit log
  await supabase.from('audit_logs').insert({
    expense_id: data.id,
    performed_by: user.id,
    action: 'Submitted',
  });

  return data;
}

export async function getExpenses() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  // Get the user's profile to determine role
  const { data: profile, error: profileError } =
    await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

  if (profileError) {
    throw profileError;
  }

  const role = profile.role;

  // Managers and executives can view all expenses.
  // Employees can only view their own.
  let query = supabase
    .from('expenses')
    .select('*')
    .order('created_at', { ascending: false });

  if (role === 'employee') {
    query = query.eq('user_id', user.id);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return data || [];
}

export async function updateExpenseStatus(
  expenseId: number,
  status: 'Approved' | 'Rejected'
) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('User not authenticated');
  }

  const { error } = await supabase
    .from('expenses')
    .update({ status })
    .eq('id', expenseId);

  if (error) {
    throw error;
  }

  await supabase.from('audit_logs').insert({
    expense_id: expenseId,
    performed_by: user.id,
    action: status,
  });
}
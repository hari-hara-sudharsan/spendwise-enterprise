import { Expense } from "../context/ExpenseContext";

export const POLICY_RULES = {
  Meals: 50,
  Travel: 500,
  Office: 200,
  Software: 1000,
  Transport: 100,
  Other: 300,
};

export type RiskLevel = "Low" | "Medium" | "High";

export function checkPolicyViolation(expense: {
  amount: string;
  category: string;
  description?: string;
}) {
  const amount = parseFloat(expense.amount || "0");
  const threshold =
    POLICY_RULES[expense.category as keyof typeof POLICY_RULES] ?? 300;

  if (amount > threshold) {
    return `${expense.category} expenses above $${threshold} require additional approval.`;
  }

  if (!expense.description || expense.description.trim().length < 5) {
    return "Description is too short and may require clarification.";
  }

  return null;
}

export function calculateRiskLevel(expense: {
  amount: string;
  category: string;
  description?: string;
}) : RiskLevel {
  const amount = parseFloat(expense.amount || "0");
  const threshold =
    POLICY_RULES[expense.category as keyof typeof POLICY_RULES] ?? 300;

  let score = 0;

  if (amount > threshold) score += 2;
  if (amount > threshold * 2) score += 2;
  if (!expense.description || expense.description.trim().length < 5) score += 1;

  if (score >= 4) return "High";
  if (score >= 2) return "Medium";
  return "Low";
}

export function detectDuplicate(
  current: {
    merchant: string;
    amount: string;
    date: string;
  },
  expenses: Expense[]
) {
  return expenses.find(
    (expense) =>
      expense.merchant.toLowerCase() ===
        current.merchant.toLowerCase() &&
      expense.amount === current.amount &&
      expense.date === current.date
  );
}

export function exportExpensesToCSV(expenses: Expense[]) {
  const headers = [
    "Date",
    "Merchant",
    "Category",
    "Amount",
    "Status",
    "Submitted By",
    "Description",
    "Risk Level",
  ];

  const rows = expenses.map((expense: any) => [
    expense.date,
    expense.merchant,
    expense.category,
    expense.amount,
    expense.status,
    expense.submittedBy,
    expense.description,
    expense.riskLevel || "Low",
  ]);

  const csv = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((value) => `"${value ?? ""}"`).join(",")
    ),
  ].join("\n");

  const blob = new Blob([csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "spendwise-enterprise-report.csv";
  link.click();
}
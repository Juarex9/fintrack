import { NextRequest, NextResponse } from "next/server";
import { budgetsStorage } from "@/libs/storage/budgets.storage";
import type { MonthlyBudget } from "@/types/finance";

// GET /api/budgets/[month] - Get by month
// POST /api/budgets/[month] - Create/update
// DELETE /api/budgets/[month] - Delete

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ month: string }> }
) {
  try {
    const { month } = await params;
    const budget = budgetsStorage.get(month);
    
    return NextResponse.json(budget);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch budget" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ month: string }> }
) {
  try {
    const { month } = await params;
    const body = await request.json();
    
    const budget: MonthlyBudget = {
      month,
      totalAmount: Number(body.totalAmount) || 0,
      warningThreshold: Math.min(0.95, Math.max(0.1, Number(body.warningThreshold) || 0.8)),
      categoryLimits: body.categoryLimits || {},
    };
    
    budgetsStorage.set(budget);
    
    return NextResponse.json(budget, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to save budget" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ month: string }> }
) {
  try {
    const { month } = await params;
    const budgets = budgetsStorage.list();
    budgetsStorage.replaceAll(budgets.filter(b => b.month !== month));
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete budget" }, { status: 500 });
  }
}
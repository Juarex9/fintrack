import { NextRequest, NextResponse } from "next/server";
import { budgetsStorage } from "@/libs/storage/budgets.storage";

// GET /api/budgets - List all
export async function GET() {
  try {
    const budgets = budgetsStorage.list();
    return NextResponse.json(budgets);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch budgets" }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from "next/server";
import { transactionsStorage } from "@/libs/storage/transactions.storage";
import type { Transaction, TxType } from "@/types/finance";
import { uid } from "@/libs/utils/id";

// GET /api/transactions - List all
export async function GET() {
  try {
    const transactions = transactionsStorage.list();
    return NextResponse.json(transactions);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch transactions" }, { status: 500 });
  }
}

// POST /api/transactions - Create new
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { type, amount, date, categoryId, note } = body;
    
    // Validation
    if (!type || !["income", "expense"].includes(type)) {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }
    if (!amount || Number(amount) <= 0) {
      return NextResponse.json({ error: "Amount must be greater than 0" }, { status: 400 });
    }
    if (!date || date.length < 10) {
      return NextResponse.json({ error: "Invalid date" }, { status: 400 });
    }
    if (!categoryId) {
      return NextResponse.json({ error: "Category is required" }, { status: 400 });
    }
    
    const tx: Transaction = {
      id: uid(),
      type: type as TxType,
      amount: Number(amount),
      date,
      categoryId,
      note: note?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    
    transactionsStorage.create(tx);
    
    return NextResponse.json(tx, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create transaction" }, { status: 500 });
  }
}
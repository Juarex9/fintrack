import { NextRequest, NextResponse } from "next/server";
import { transactionsStorage } from "@/libs/storage/transactions.storage";

// GET /api/transactions/[id] - Get by ID
// DELETE /api/transactions/[id] - Delete by ID
// PATCH /api/transactions/[id] - Update

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const transactions = transactionsStorage.list();
    const tx = transactions.find(t => t.id === id);
    
    if (!tx) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }
    
    return NextResponse.json(tx);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch transaction" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    transactionsStorage.remove(id);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete transaction" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const transactions = transactionsStorage.list();
    const existing = transactions.find(t => t.id === id);
    
    if (!existing) {
      return NextResponse.json({ error: "Transaction not found" }, { status: 404 });
    }
    
    const updated: typeof existing = {
      ...existing,
      ...body,
      id: existing.id,
      createdAt: existing.createdAt,
    };
    
    // Replace all with updated
    transactionsStorage.replaceAll(
      transactions.map(t => t.id === id ? updated : t)
    );
    
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update transaction" }, { status: 500 });
  }
}
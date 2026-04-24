import { NextRequest, NextResponse } from "next/server";
import { goalsStorage } from "@/libs/storage/goal.storage";
import type { Goal } from "@/types/finance";

// GET /api/goals/[id] - Get by ID
// PATCH /api/goals/[id] - Update
// DELETE /api/goals/[id] - Delete

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const goals = goalsStorage.list();
    const goal = goals.find(g => g.id === id);
    
    if (!goal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }
    
    return NextResponse.json(goal);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch goal" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    const goals = goalsStorage.list();
    const existing = goals.find(g => g.id === id);
    
    if (!existing) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }
    
    const updated: Goal = {
      ...existing,
      ...body,
      id: existing.id,
      createdAt: existing.createdAt,
    };
    
    goalsStorage.update(updated);
    
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update goal" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    goalsStorage.remove(id);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete goal" }, { status: 500 });
  }
}
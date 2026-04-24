import { NextRequest, NextResponse } from "next/server";
import { goalsStorage } from "@/libs/storage/goal.storage";
import type { Goal, GoalPriority, GoalStatus } from "@/types/finance";
import { uid } from "@/libs/utils/id";

// GET /api/goals - List all
export async function GET() {
  try {
    const goals = goalsStorage.list();
    return NextResponse.json(goals);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch goals" }, { status: 500 });
  }
}

// POST /api/goals - Create
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const { name, targetAmount, currentAmount, deadline, priority } = body;
    
    if (!name || name.trim().length < 2) {
      return NextResponse.json({ error: "Name must be at least 2 characters" }, { status: 400 });
    }
    if (!targetAmount || Number(targetAmount) <= 0) {
      return NextResponse.json({ error: "Target amount must be greater than 0" }, { status: 400 });
    }
    
    const goal: Goal = {
      id: uid(),
      name: name.trim(),
      targetAmount: Number(targetAmount),
      currentAmount: Math.max(0, Number(currentAmount) || 0),
      deadline: deadline?.trim() || undefined,
      priority: priority || "medium",
      status: "active",
      createdAt: new Date().toISOString(),
    };
    
    goalsStorage.create(goal);
    
    return NextResponse.json(goal, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create goal" }, { status: 500 });
  }
}
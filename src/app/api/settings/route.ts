import { NextRequest, NextResponse } from "next/server";
import { settingsStorage } from "@/libs/storage/settings.storage";
import type { AppSettings } from "@/types/finance";

// GET /api/settings - Get settings
export async function GET() {
  try {
    const settings = settingsStorage.get();
    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// POST /api/settings - Update settings
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const settings: AppSettings = {
      language: body.language || "es",
      currency: body.currency || "ARS",
      weekStartsOn: body.weekStartsOn || "monday",
      budgetAlertsEnabled: body.budgetAlertsEnabled ?? true,
      budgetWarningThreshold: Math.min(0.95, Math.max(0.1, Number(body.budgetWarningThreshold) || 0.8)),
      theme: body.theme || "dark",
    };
    
    settingsStorage.set(settings);
    
    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ error: "Failed to save settings" }, { status: 500 });
  }
}

// DELETE /api/settings - Reset settings
export async function DELETE() {
  try {
    settingsStorage.reset();
    const settings = settingsStorage.get();
    return NextResponse.json(settings);
  } catch (error) {
    return NextResponse.json({ error: "Failed to reset settings" }, { status: 500 });
  }
}
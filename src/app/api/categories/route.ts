import { NextRequest, NextResponse } from "next/server";
import { categoriesStorage } from "@/libs/storage/categories.storage";

// GET /api/categories - List all
export async function GET() {
  try {
    const categories = categoriesStorage.list();
    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch categories" }, { status: 500 });
  }
}
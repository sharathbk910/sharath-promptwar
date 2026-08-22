import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const match = await prisma.match.findUnique({
      where: { id },
    });

    if (!match) {
      return NextResponse.json(
        { success: false, error: "Match not found" },
        { status: 404 }
      );
    }

    const updatedMatch = await prisma.match.update({
      where: { id },
      data: { status: "rejected" },
    });

    return NextResponse.json({
      success: true,
      message: "Match marked as rejected.",
      match: updatedMatch,
    });
  } catch (error: any) {
    console.error("Error rejecting match:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to reject match" },
      { status: 500 }
    );
  }
}

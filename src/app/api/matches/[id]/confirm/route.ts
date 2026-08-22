import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    // Find the match
    const match = await prisma.match.findUnique({
      where: { id },
    });

    if (!match) {
      return NextResponse.json(
        { success: false, error: "Match not found" },
        { status: 404 }
      );
    }

    // Transaction to update match status and both reports' statuses to "matched"
    const [updatedMatch, lostReport, foundReport] = await prisma.$transaction([
      prisma.match.update({
        where: { id },
        data: { status: "confirmed" },
      }),
      prisma.report.update({
        where: { id: match.lostReportId },
        data: { status: "matched" },
      }),
      prisma.report.update({
        where: { id: match.foundReportId },
        data: { status: "matched" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Match confirmed successfully! Both reports marked as matched.",
      match: updatedMatch,
      lostReport,
      foundReport,
    });
  } catch (error: any) {
    console.error("Error confirming match:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to confirm match" },
      { status: 500 }
    );
  }
}

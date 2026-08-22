import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { scoreMatchAsync } from "@/lib/matching";

export const dynamic = "force-dynamic";

/**
 * GET /api/reports/[id]/matches
 * Fetches all open opposite-type reports, runs scoreMatch, upserts top 5 into Match table,
 * and returns ranked results.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;

    const currentReport = await prisma.report.findUnique({
      where: { id },
    });

    if (!currentReport) {
      return NextResponse.json(
        { success: false, error: "Report not found" },
        { status: 404 }
      );
    }

    const oppositeType = currentReport.type === "lost" ? "found" : "lost";

    // Fetch all opposite-type reports (including open or currently suggested)
    const candidateReports = await prisma.report.findMany({
      where: {
        type: oppositeType,
        id: { not: currentReport.id },
      },
    });

    if (candidateReports.length === 0) {
      return NextResponse.json({
        success: true,
        matches: [],
        totalCandidates: 0,
      });
    }

    // Compute scores for each candidate
    const scoredCandidates = await Promise.all(
      candidateReports.map(async (candidate) => {
        const lostReport = currentReport.type === "lost" ? currentReport : candidate;
        const foundReport = currentReport.type === "found" ? currentReport : candidate;

        const scoreResult = await scoreMatchAsync(lostReport, foundReport);

        return {
          candidate,
          lostReportId: lostReport.id,
          foundReportId: foundReport.id,
          ...scoreResult,
        };
      })
    );

    // Sort descending by confidenceScore
    scoredCandidates.sort((a, b) => b.confidenceScore - a.confidenceScore);

    // Take top 5
    const topCandidates = scoredCandidates.slice(0, 5);

    // Upsert into Match table
    const resultMatches = await Promise.all(
      topCandidates.map(async (item) => {
        // Fetch existing match status if previously recorded
        const existing = await prisma.match.findUnique({
          where: {
            lostReportId_foundReportId: {
              lostReportId: item.lostReportId,
              foundReportId: item.foundReportId,
            },
          },
        });

        const status = existing ? existing.status : "suggested";

        const matchRecord = await prisma.match.upsert({
          where: {
            lostReportId_foundReportId: {
              lostReportId: item.lostReportId,
              foundReportId: item.foundReportId,
            },
          },
          update: {
            confidenceScore: item.confidenceScore,
            explanation: item.explanation,
            // Keep status if already confirmed or rejected
          },
          create: {
            lostReportId: item.lostReportId,
            foundReportId: item.foundReportId,
            confidenceScore: item.confidenceScore,
            explanation: item.explanation,
            status,
          },
        });

        return {
          id: matchRecord.id,
          matchId: matchRecord.id,
          lostReportId: matchRecord.lostReportId,
          foundReportId: matchRecord.foundReportId,
          confidenceScore: item.confidenceScore,
          explanation: item.explanation,
          status: matchRecord.status,
          details: item.details,
          oppositeReport: item.candidate,
          createdAt: matchRecord.createdAt,
        };
      })
    );

    return NextResponse.json({
      success: true,
      matches: resultMatches,
      totalCandidates: candidateReports.length,
    });
  } catch (error: any) {
    console.error("Error computing matches:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to calculate matches" },
      { status: 500 }
    );
  }
}

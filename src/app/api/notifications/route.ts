import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * GET /api/notifications
 * Returns all active "Item Found" alerts and resolved matches to notify owners.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reportId = searchParams.get("reportId");

    // Fetch confirmed matches
    const confirmedMatches = await prisma.match.findMany({
      where: {
        status: "confirmed",
        ...(reportId ? { OR: [{ lostReportId: reportId }, { foundReportId: reportId }] } : {}),
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    // Populate report details for each notification
    const notifications = await Promise.all(
      confirmedMatches.map(async (m) => {
        const lost = await prisma.report.findUnique({ where: { id: m.lostReportId } });
        const found = await prisma.report.findUnique({ where: { id: m.foundReportId } });

        return {
          id: `notif-${m.id}`,
          matchId: m.id,
          type: "item_found",
          title: `Item Found: ${lost?.title || "Lost Item"}`,
          message: `Great news for ${lost?.reporterName || "owner"}! Your item was reported found at ${found?.location || "campus"} by ${found?.reporterName || "a finder"}.`,
          lostReportId: m.lostReportId,
          foundReportId: m.foundReportId,
          lostItemTitle: lost?.title,
          ownerName: lost?.reporterName,
          ownerContact: lost?.reporterContact,
          finderName: found?.reporterName,
          finderContact: found?.reporterContact,
          location: found?.location,
          createdAt: m.createdAt,
          read: false,
        };
      })
    );

    return NextResponse.json({ success: true, notifications });
  } catch (error: any) {
    console.error("Error fetching notifications:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch notifications" },
      { status: 500 }
    );
  }
}

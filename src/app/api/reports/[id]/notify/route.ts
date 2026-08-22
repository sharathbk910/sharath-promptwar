import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/**
 * POST /api/reports/[id]/notify
 * Simulates sending an instant notification/SMS/email message to the lost item owner
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json().catch(() => ({}));
    const { finderName, finderContact, foundLocation, customNote } = body;

    const report = await prisma.report.findUnique({
      where: { id },
    });

    if (!report) {
      return NextResponse.json(
        { success: false, error: "Report not found" },
        { status: 404 }
      );
    }

    const message = `Hello ${report.reporterName}, great news! Your lost item "${report.title}" has been found${
      foundLocation ? ` at ${foundLocation}` : ""
    }${finderName ? ` by ${finderName}` : ""}. Contact: ${finderContact || "Campus Lost & Found desk"}.${
      customNote ? ` Note: "${customNote}"` : ""
    }`;

    // Return the dispatched notification details
    return NextResponse.json({
      success: true,
      messageSent: true,
      recipient: {
        name: report.reporterName,
        contact: report.reporterContact,
      },
      notification: {
        channel: report.reporterContact.includes("@") ? "Email" : "SMS",
        timestamp: new Date().toISOString(),
        content: message,
      },
    });
  } catch (error: any) {
    console.error("Error sending notification:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to dispatch notification" },
      { status: 500 }
    );
  }
}

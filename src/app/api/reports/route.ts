import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import path from "path";
import fs from "fs/promises";
import { existsSync } from "fs";

export const dynamic = "force-dynamic";

/**
 * GET /api/reports
 * Query params: type, category, q, dateFrom, dateTo, status
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const category = searchParams.get("category");
    const q = searchParams.get("q");
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const status = searchParams.get("status");

    // Build Prisma where filter
    const where: any = {};

    if (type && type !== "all") {
      where.type = type.toLowerCase();
    }

    if (category && category !== "all") {
      where.category = {
        equals: category,
      };
    }

    if (status && status !== "all") {
      where.status = status;
    }

    // Search query on title or description
    if (q && q.trim().length > 0) {
      const searchTerm = q.trim();
      where.OR = [
        { title: { contains: searchTerm } },
        { description: { contains: searchTerm } },
        { location: { contains: searchTerm } },
      ];
    }

    // Date range filter
    if (dateFrom || dateTo) {
      where.eventTime = {};
      if (dateFrom) {
        where.eventTime.gte = new Date(dateFrom);
      }
      if (dateTo) {
        // End of the day for dateTo
        const toDate = new Date(dateTo);
        toDate.setHours(23, 59, 59, 999);
        where.eventTime.lte = toDate;
      }
    }

    const reports = await prisma.report.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ success: true, reports });
  } catch (error: any) {
    console.error("Error fetching reports:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch reports" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/reports
 * Handles multipart form data for file uploads or JSON payloads
 */
export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";

    let type = "lost";
    let title = "";
    let description = "";
    let category = "General";
    let location = "";
    let eventTime: Date = new Date();
    let reporterName = "";
    let reporterContact = "";
    let photoUrl: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();

      type = (formData.get("type") as string) || "lost";
      title = (formData.get("title") as string) || "";
      description = (formData.get("description") as string) || "";
      category = (formData.get("category") as string) || "General";
      location = (formData.get("location") as string) || "";
      const rawTime = formData.get("eventTime") as string;
      if (rawTime) {
        const parsed = new Date(rawTime);
        if (!isNaN(parsed.getTime())) {
          eventTime = parsed;
        }
      }
      reporterName = (formData.get("reporterName") as string) || "";
      reporterContact = (formData.get("reporterContact") as string) || "";

      // Handle photo upload if present
      const file = formData.get("photo") as File | null;
      if (file && file.size > 0 && typeof file.arrayBuffer === "function") {
        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const uploadsDir = path.join(process.cwd(), "public", "uploads");
        if (!existsSync(uploadsDir)) {
          await fs.mkdir(uploadsDir, { recursive: true });
        }

        const ext = path.extname(file.name) || ".jpg";
        const safeName = file.name
          .replace(/[^a-zA-Z0-9_-]/g, "_")
          .substring(0, 30);
        const fileName = `${Date.now()}-${safeName}${ext}`;
        const filePath = path.join(uploadsDir, fileName);

        await fs.writeFile(filePath, buffer);
        photoUrl = `/uploads/${fileName}`;
      }
    } else {
      // JSON body support
      const body = await request.json();
      type = body.type || "lost";
      title = body.title || "";
      description = body.description || "";
      category = body.category || "General";
      location = body.location || "";
      if (body.eventTime) {
        const parsed = new Date(body.eventTime);
        if (!isNaN(parsed.getTime())) {
          eventTime = parsed;
        }
      }
      reporterName = body.reporterName || "";
      reporterContact = body.reporterContact || "";
      photoUrl = body.photoUrl || null;
    }

    // Validation
    if (!title.trim() || !description.trim() || !location.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Title, description, and location are required fields.",
        },
        { status: 400 }
      );
    }

    if (!reporterName.trim() || !reporterContact.trim()) {
      return NextResponse.json(
        {
          success: false,
          error: "Reporter name and contact information are required.",
        },
        { status: 400 }
      );
    }

    const report = await prisma.report.create({
      data: {
        type: type.toLowerCase() === "found" ? "found" : "lost",
        title: title.trim(),
        description: description.trim(),
        category: category.trim(),
        location: location.trim(),
        eventTime,
        reporterName: reporterName.trim(),
        reporterContact: reporterContact.trim(),
        photoUrl,
        status: "open",
      },
    });

    return NextResponse.json({ success: true, report }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating report:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create report" },
      { status: 500 }
    );
  }
}

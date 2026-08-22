import { PrismaClient } from "@prisma/client";
import { scoreMatch } from "../src/lib/matching";

const defaultDatabaseUrl =
  process.env.DATABASE_URL && process.env.DATABASE_URL.trim() !== ""
    ? process.env.DATABASE_URL
    : "file:./dev.db";

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: defaultDatabaseUrl,
    },
  },
});

async function main() {
  console.log("🌱 Seeding BackToYou AI database...");

  // Clean existing records to ensure fresh state
  await prisma.match.deleteMany({});
  await prisma.report.deleteMany({});

  const now = new Date();
  const hoursAgo = (h: number) => new Date(now.getTime() - h * 60 * 60 * 1000);
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  // 8 Sample reports including 3 obvious matching pairs
  const reportsData = [
    // Pair 1: Black Jansport Backpack (Lost / Found)
    {
      id: "rep-lost-1",
      type: "lost",
      title: "Black Jansport Backpack",
      description: "Lost my classic black Jansport backpack containing a 14-inch laptop, spiral notebook, and charger in front pocket.",
      category: "Bags",
      location: "Main Library 2nd Floor",
      eventTime: hoursAgo(3),
      reporterName: "Alex Rivera",
      reporterContact: "alex.rivera@campus.edu | (555) 234-5678",
      photoUrl: null,
      status: "open",
    },
    {
      id: "rep-found-1",
      type: "found",
      title: "Black Jansport Bag with Notebook",
      description: "Found a black Jansport backpack left near study desks on 2nd floor library. Has notebooks and computer charger inside.",
      category: "Bags",
      location: "Main Library 2nd Floor Study Area",
      eventTime: hoursAgo(2),
      reporterName: "Campus Library Helpdesk",
      reporterContact: "library-desk@campus.edu | (555) 901-2345",
      photoUrl: null,
      status: "open",
    },

    // Pair 2: Silver MacBook Air (Lost / Found)
    {
      id: "rep-lost-2",
      type: "lost",
      title: "Silver MacBook Air 13-inch",
      description: "Silver M2 MacBook Air with a python sticker and dark grey protective sleeve lost after CS lecture.",
      category: "Electronics",
      location: "Science Center Room 101",
      eventTime: hoursAgo(6),
      reporterName: "Samantha Chen",
      reporterContact: "schen@campus.edu | @sam_chen",
      photoUrl: null,
      status: "open",
    },
    {
      id: "rep-found-2",
      type: "found",
      title: "Apple MacBook Air in Sleeve",
      description: "Found silver Apple MacBook laptop with tech stickers in grey case on the podium desk in science center.",
      category: "Electronics",
      location: "Science Center Lecture Hall 101",
      eventTime: hoursAgo(5),
      reporterName: "Prof. Davis Lab",
      reporterContact: "cs-office@campus.edu | Science Center 302",
      photoUrl: null,
      status: "open",
    },

    // Pair 3: Blue Hydro Flask Water Bottle (Lost / Found)
    {
      id: "rep-lost-3",
      type: "lost",
      title: "Blue Hydro Flask 32oz",
      description: "Cobalt blue 32oz Hydro Flask with stainless steel lid and sticker. Has a small dent on the base.",
      category: "Personal Items",
      location: "Campus Recreation Gym",
      eventTime: daysAgo(1),
      reporterName: "Marcus Johnson",
      reporterContact: "mjohnson@campus.edu",
      photoUrl: null,
      status: "open",
    },
    {
      id: "rep-found-3",
      type: "found",
      title: "Blue Hydro Flask Bottle",
      description: "Found blue Hydro Flask metal water bottle by the treadmill row in student fitness gym.",
      category: "Personal Items",
      location: "Campus Recreation Center Gym",
      eventTime: hoursAgo(20),
      reporterName: "Gym Front Desk",
      reporterContact: "rec-lostfound@campus.edu | (555) 777-8899",
      photoUrl: null,
      status: "open",
    },

    // Additional Report 7: Dorm Keys
    {
      id: "rep-lost-4",
      type: "lost",
      title: "Set of Dorm Keys on Red Campus Lanyard",
      description: "Lost brass room key, mailbox key, and yellow fob attached to a bright red University lanyard.",
      category: "Keys",
      location: "North Quad Courtyard",
      eventTime: daysAgo(2),
      reporterName: "Jordan Taylor",
      reporterContact: "jtaylor@campus.edu | (555) 444-1122",
      photoUrl: null,
      status: "open",
    },

    // Additional Report 8: Ray-Ban Sunglasses
    {
      id: "rep-found-4",
      type: "found",
      title: "Black Ray-Ban Wayfarer Sunglasses",
      description: "Found black polarized Ray-Ban sunglasses in a brown leather case left on outdoor dining patio table.",
      category: "Accessories",
      location: "Student Union Dining Patio",
      eventTime: daysAgo(3),
      reporterName: "Student Union Info Desk",
      reporterContact: "union-info@campus.edu | (555) 333-6677",
      photoUrl: null,
      status: "open",
    },
  ];

  for (const report of reportsData) {
    await prisma.report.create({
      data: report,
    });
  }
  console.log(`✅ Seeded ${reportsData.length} initial reports.`);

  // Calculate and seed initial matches between opposite-type reports
  const allReports = await prisma.report.findMany();
  const lostReports = allReports.filter((r) => r.type === "lost");
  const foundReports = allReports.filter((r) => r.type === "found");

  let matchCount = 0;
  for (const lost of lostReports) {
    for (const found of foundReports) {
      const matchResult = scoreMatch(lost, found);
      if (matchResult.confidenceScore >= 20) {
        await prisma.match.upsert({
          where: {
            lostReportId_foundReportId: {
              lostReportId: lost.id,
              foundReportId: found.id,
            },
          },
          update: {
            confidenceScore: matchResult.confidenceScore,
            explanation: matchResult.explanation,
          },
          create: {
            lostReportId: lost.id,
            foundReportId: found.id,
            confidenceScore: matchResult.confidenceScore,
            explanation: matchResult.explanation,
            status: "suggested",
          },
        });
        matchCount++;
      }
    }
  }

  console.log(`✅ Pre-computed and seeded ${matchCount} match suggestions.`);
  console.log("✨ Seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

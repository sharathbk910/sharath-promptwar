import { scoreMatch, ReportData } from "./matching";

// Sample test pairs
const sampleReports: ReportData[] = [
  {
    id: "lost-1",
    type: "lost",
    title: "Black Jansport Backpack",
    description: "Lost my black Jansport backpack with a laptop and spiral notebook inside. Has a small keychain attached.",
    category: "Bags",
    location: "Main Library 2nd Floor",
    eventTime: new Date("2026-08-22T08:00:00Z"),
  },
  {
    id: "found-1",
    type: "found",
    title: "Black Jansport Bag",
    description: "Found a black Jansport backpack left near study desks on 2nd floor library with notebook inside.",
    category: "Bags",
    location: "Main Library Study Area",
    eventTime: new Date("2026-08-22T09:30:00Z"),
  },
  {
    id: "lost-2",
    type: "lost",
    title: "Silver MacBook Air 13-inch",
    description: "Silver M2 MacBook Air with python sticker on top lid lost after physics lecture.",
    category: "Electronics",
    location: "Science Center Room 101",
    eventTime: new Date("2026-08-22T04:00:00Z"),
  },
  {
    id: "found-2",
    type: "found",
    title: "Apple MacBook Laptop",
    description: "Found a silver MacBook laptop with stickers in science center auditorium.",
    category: "Electronics",
    location: "Science Center Hall",
    eventTime: new Date("2026-08-22T05:15:00Z"),
  },
  {
    id: "unrelated-1",
    type: "found",
    title: "Green Umbrella",
    description: "Found green folding umbrella near dining hall entrance on rainy morning.",
    category: "Accessories",
    location: "Dining Hall Courtyard",
    eventTime: new Date("2026-08-01T12:00:00Z"),
  },
];

export function runSanityCheck() {
  console.log("=== RUNNING SCORE MATCH SANITY CHECKS ===");
  
  const pair1 = scoreMatch(sampleReports[0], sampleReports[1]);
  console.log("\nPair 1 (Jansport Backpack):");
  console.log(`Confidence: ${pair1.confidenceScore}%`);
  console.log(`Explanation: ${pair1.explanation}`);
  console.log(`Details:`, pair1.details);

  const pair2 = scoreMatch(sampleReports[2], sampleReports[3]);
  console.log("\nPair 2 (MacBook Air):");
  console.log(`Confidence: ${pair2.confidenceScore}%`);
  console.log(`Explanation: ${pair2.explanation}`);

  const pair3 = scoreMatch(sampleReports[0], sampleReports[4]);
  console.log("\nUnrelated Pair (Backpack vs Green Umbrella):");
  console.log(`Confidence: ${pair3.confidenceScore}%`);
  console.log(`Explanation: ${pair3.explanation}`);
}

if (typeof require !== "undefined" && require.main === module) {
  runSanityCheck();
}

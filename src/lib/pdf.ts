import { jsPDF } from "jspdf";
import type { Destination, SavedTourResponse } from "../api/types";

interface DownloadTourPdfInput {
  tour: SavedTourResponse;
  destination?: Destination;
  travelerUsername?: string | null;
}

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "tour"
  );
}

export function downloadTourPdf({ tour, destination, travelerUsername }: DownloadTourPdfInput): void {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;

  // Header banner
  doc.setFillColor(5, 150, 105);
  doc.rect(0, 0, pageWidth, 96, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Wayfarer Ethiopia", margin, 42);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(209, 250, 229);
  doc.text("Explore Ethiopia's Landscapes & Heritage", margin, 60);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text("PLANNED TOUR SUMMARY", pageWidth - margin, 48, { align: "right" });

  let y = 132;
  const title = destination?.name ?? `Destination #${tour.destinationID}`;

  doc.setTextColor(28, 25, 23);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  const titleLines = doc.splitTextToSize(title, contentWidth) as string[];
  doc.text(titleLines, margin, y);
  y += titleLines.length * 22;

  if (destination) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(87, 83, 78);
    doc.text(`${destination.state}  |  ${destination.category}`, margin, y);
    y += 22;
  } else {
    y += 8;
  }

  // Divider
  doc.setDrawColor(231, 229, 228);
  doc.setLineWidth(1);
  doc.line(margin, y, pageWidth - margin, y);
  y += 22;

  // Destination Facts Section
  if (destination) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(6, 95, 70);
    doc.text("Destination Snapshot", margin, y);
    y += 18;

    const facts: Array<[string, string]> = [
      ["Region / State", destination.state],
      ["Category", destination.category],
      ["Nearby Cities", destination.nearbyCities || "—"],
      ["Distance from Addis", `${destination.distanceFromAddis} km`],
      ["Average Temperature", destination.averageTemp || "—"],
      [
        "Estimated Cost",
        `ETB ${destination.estimatedCost.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
      ],
    ];

    doc.setFillColor(245, 245, 244);
    doc.roundedRect(margin, y - 10, contentWidth, facts.length * 22 + 16, 6, 6, "F");

    let rowY = y + 8;
    for (const [label, val] of facts) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(87, 83, 78);
      doc.text(label, margin + 14, rowY);

      doc.setFont("helvetica", "normal");
      doc.setTextColor(28, 25, 23);
      doc.text(val, margin + 165, rowY);
      rowY += 22;
    }

    y = rowY + 18;
  }

  // Planned Tour Details Section
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(6, 95, 70);
  doc.text("Tour Plan Details", margin, y);
  y += 18;

  const planRows: Array<[string, string]> = [
    ["Tour Reference", `#${tour.id}`],
    ["Destination ID", (() => { const v = tour.destinationID ?? (tour as any).destinationId ?? (tour as any).destination_id ?? destination?.id; return v !== undefined && v !== null && String(v) !== "" ? `#${v}` : "—"; })()],
    ...(travelerUsername ? ([["Traveler", travelerUsername]] as Array<[string, string]>) : []),
    ["Planned Date", tour.plannedDate || "Flexible / Not scheduled yet"],
  ];

  doc.setDrawColor(214, 211, 209);
  doc.roundedRect(margin, y - 10, contentWidth, planRows.length * 22 + 16, 6, 6, "S");

  let planY = y + 8;
  for (const [label, val] of planRows) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(87, 83, 78);
    doc.text(label, margin + 14, planY);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(28, 25, 23);
    doc.text(val, margin + 165, planY);
    planY += 22;
  }
  y = planY + 20;

  // Notes
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(28, 25, 23);
  doc.text("Traveler Notes", margin, y);
  y += 16;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(68, 64, 60);
  const notesText = tour.notes?.trim() ? tour.notes.trim() : "No notes added for this tour.";
  const noteLines = doc.splitTextToSize(notesText, contentWidth) as string[];
  doc.text(noteLines, margin, y);
  y += noteLines.length * 14 + 20;

  // Description
  if (destination?.description?.trim()) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(28, 25, 23);
    doc.text("About This Destination", margin, y);
    y += 16;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(68, 64, 60);
    const descLines = doc.splitTextToSize(destination.description.trim(), contentWidth) as string[];
    doc.text(descLines, margin, y);
  }

  // Footer
  const generatedOn = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  doc.setDrawColor(231, 229, 228);
  doc.line(margin, pageHeight - 54, pageWidth - margin, pageHeight - 54);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(120, 113, 108);
  doc.text(`Generated on ${generatedOn}`, margin, pageHeight - 36);
  doc.text("© 2026 Wayfarer Ethiopia. All rights reserved.", pageWidth - margin, pageHeight - 36, {
    align: "right",
  });

  doc.save(`wayfarer-ethiopia-${slugify(title)}.pdf`);
}

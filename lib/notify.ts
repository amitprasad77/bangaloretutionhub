import nodemailer from "nodemailer";

type Field = { label: string; value: string };

const TEACHING_MODE_LABELS: Record<string, string> = {
  home: "Offline (at student's home)",
  online: "Online",
  both: "Online + offline",
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

async function sendAlert(subject: string, heading: string, fields: Field[], replyTo?: string | null) {
  const user = (process.env.GMAIL_USER || "").trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || "").trim();
  const to = (process.env.ALERT_EMAIL || "").trim() || user;

  if (!user || !pass) {
    console.warn(`Alert email skipped (${subject}): GMAIL_USER / GMAIL_APP_PASSWORD not configured.`);
    return;
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });

  const rowsHtml = fields
    .map(
      (field) =>
        `<tr><td style="padding:6px 12px 6px 0;color:#64748b;font-size:13px;vertical-align:top;white-space:nowrap">${escapeHtml(
          field.label
        )}</td><td style="padding:6px 0;color:#0f172a;font-size:14px">${escapeHtml(
          field.value || "—"
        )}</td></tr>`
    )
    .join("");

  const text = fields.map((field) => `${field.label}: ${field.value || "-"}`).join("\n");

  await transporter.sendMail({
    from: `"Bangalore Tuition Hub" <${user}>`,
    to,
    replyTo: replyTo && /.+@.+/.test(replyTo) ? replyTo : undefined,
    subject,
    text: `${heading}\n\n${text}\n`,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;padding:24px">
      <p style="margin:0 0 4px;color:#1d4fd0;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">Bangalore Tuition Hub</p>
      <h1 style="margin:0 0 16px;color:#0f172a;font-size:20px">${escapeHtml(heading)}</h1>
      <table cellpadding="0" cellspacing="0" style="border-collapse:collapse">${rowsHtml}</table>
    </div>`,
  });
}

export async function notifyNewTutorRegistration(tutor: {
  fullName: string;
  whatsappNumber: string;
  email?: string | null;
  teachingExperience: string;
  qualification?: string | null;
  subjects: string[];
  boards: string[];
  preferredAreas: string[];
  teachingMode: string;
  currentlyWorking?: boolean;
  availability?: string | null;
  documentsUrl?: string;
}) {
  try {
    await sendAlert(
      `New tutor registration: ${tutor.fullName}`,
      "New tutor registration",
      [
        { label: "Name", value: tutor.fullName },
        { label: "WhatsApp", value: tutor.whatsappNumber },
        { label: "Email", value: tutor.email || "" },
        { label: "Experience", value: tutor.teachingExperience },
        { label: "Qualification", value: tutor.qualification || "" },
        { label: "Subjects", value: tutor.subjects.join(", ") },
        { label: "Boards", value: tutor.boards.join(", ") },
        { label: "Areas", value: tutor.preferredAreas.join(", ") },
        { label: "Mode", value: TEACHING_MODE_LABELS[tutor.teachingMode] || tutor.teachingMode },
        { label: "Currently working", value: tutor.currentlyWorking ? "Yes" : "No" },
        { label: "Availability", value: tutor.availability || "" },
        { label: "Document upload link", value: tutor.documentsUrl || "" },
      ],
      tutor.email
    );
  } catch (error) {
    console.error("Tutor registration alert failed:", error);
  }
}

export async function notifyTutorDocumentsSubmitted(tutor: {
  fullName: string;
  whatsappNumber: string;
  email?: string | null;
  dateOfBirth?: string | null;
  gender?: string | null;
  alternatePhone?: string | null;
  fullAddress?: string | null;
  aadhaarNumber?: string | null;
  collegeName?: string | null;
  graduationYear?: string | null;
  qualificationMarks?: string | null;
}, documents: Array<{ kindLabel: string; fileName: string }>, adminUrl?: string) {
  try {
    await sendAlert(
      `Tutor documents submitted: ${tutor.fullName}`,
      "Tutor documents submitted",
      [
        { label: "Name", value: tutor.fullName },
        { label: "WhatsApp", value: tutor.whatsappNumber },
        { label: "Email", value: tutor.email || "" },
        { label: "Date of birth", value: tutor.dateOfBirth || "" },
        { label: "Gender", value: tutor.gender || "" },
        { label: "Alternate phone", value: tutor.alternatePhone || "" },
        { label: "Full address", value: tutor.fullAddress || "" },
        { label: "Aadhaar number", value: tutor.aadhaarNumber || "" },
        { label: "College / university", value: tutor.collegeName || "" },
        { label: "Graduation year", value: tutor.graduationYear || "" },
        { label: "Qualification marks", value: tutor.qualificationMarks || "" },
        { label: "Uploaded files", value: documents.map((d) => `${d.kindLabel}: ${d.fileName}`).join("\n") },
        { label: "Admin panel", value: adminUrl || "" },
      ],
      tutor.email
    );
  } catch (error) {
    console.error("Tutor documents submitted alert failed:", error);
  }
}

export async function notifyNewParentEnquiry(enquiry: {
  parentName: string;
  parentPhone: string;
  parentEmail?: string | null;
  studentName?: string | null;
  class: string;
  board: string;
  subjects: string[];
  area: string;
  preferredDays: string[];
  preferredTime?: string | null;
  mode: string;
  notes?: string | null;
}) {
  try {
    await sendAlert(
      `New parent enquiry: ${enquiry.parentName} (${enquiry.class}, ${enquiry.area})`,
      "New parent enquiry",
      [
        { label: "Parent", value: enquiry.parentName },
        { label: "Phone", value: enquiry.parentPhone },
        { label: "Email", value: enquiry.parentEmail || "" },
        { label: "Student", value: enquiry.studentName || "" },
        { label: "Class", value: enquiry.class },
        { label: "Board", value: enquiry.board },
        { label: "Subjects", value: enquiry.subjects.join(", ") },
        { label: "Area", value: enquiry.area },
        { label: "Mode", value: enquiry.mode },
        { label: "Preferred days", value: enquiry.preferredDays.join(", ") },
        { label: "Preferred time", value: enquiry.preferredTime || "" },
        { label: "Notes", value: enquiry.notes || "" },
      ],
      enquiry.parentEmail
    );
  } catch (error) {
    console.error("Parent enquiry alert failed:", error);
  }
}

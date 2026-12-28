import GalaxyHeader from "@/components/galaxy-header";

const guide = [
  ["1. Add your CV", "Open My CV, upload a PDF, Word (.docx) or text file, or paste the text. Check it, then click Save CV. Scanned image PDFs don't work."],
  ["2. Add a job", "Open Job board and click Add application. Enter the company, role and status."],
  ["3. Analyze the job", "On the job's card, click AI Coach. Paste the job description and click Analyze to get CV tips and project ideas."],
  ["4. Check your fit", "Open Fit check, choose an analyzed job and click Check for fit. The score is an estimate, not your chance of being hired."],
  ["5. Prepare for interviews", "Open Interview prep, choose an analyzed job and click Get questions. Tap a question to see the tip."],
  ["6. Follow up", "Follow-ups lists applied or in-review jobs with no changes for 10 days, with a message you can copy."],
  ["Limits and privacy", "You get 10 AI requests per 24 hours. Your CV is sent to Google's Gemini, so remove your phone number, address and ID numbers. There is no password reset yet."],
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-3xl p-4 md:p-8">
      <GalaxyHeader title="How to use Hirecraft" text="From your CV to your interview, step by step." />
      <div className="space-y-3">
        {guide.map(([title, text]) => (
          <section key={title} className="rounded-xl bg-white p-4 text-slate-900 shadow-sm">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
import ReportEditor from "@/components/admin/ReportEditor";
import { requireAdminProfile } from "@/lib/auth";
import { getReport } from "@/lib/report";

export const dynamic = "force-dynamic";
export const metadata = { title: "Report | Brainstory" };

export default async function AppReportPage() {
  await requireAdminProfile();
  const report = await getReport();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black">Report</h1>
        <p className="text-sm text-slate-500 mt-1">Edit the wording of the Forum report shown on the public Report page.</p>
      </div>
      {report ? <ReportEditor initialSections={report.sections} /> : <p>The report has not been loaded into the database yet.</p>}
    </div>
  );
}

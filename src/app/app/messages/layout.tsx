import { requireAdminProfile } from "@/lib/auth";

export default async function AppMessagesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireAdminProfile();
  return <>{children}</>;
}

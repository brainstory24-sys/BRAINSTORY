import { requireAdminProfile } from "@/lib/auth";

export default async function AppSubscribersLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await requireAdminProfile();
  return <>{children}</>;
}

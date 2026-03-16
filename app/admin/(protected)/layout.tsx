import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/sidebar";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return (
    <div className="flex min-h-screen bg-gradient-to-br from-rev-gray-50 via-rev-white to-rev-gray-100">
      <AdminSidebar />
      <div className="flex-1 p-6 lg:pl-8">{children}</div>
    </div>
  );
}

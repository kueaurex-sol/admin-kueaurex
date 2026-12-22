import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import AdminShell from "./AdminShell";

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <AdminShell />;
}

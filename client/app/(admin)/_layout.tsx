import { Redirect, Stack } from "expo-router";
import { useAuth } from "@/contexts/auth-context";

// Staff pages. The server checks every request too; this keeps visitors and
// residents from landing on pages that could only show errors.
export default function AdminLayout() {
  const { isAdmin, loading } = useAuth();

  if (loading) return null;
  if (!isAdmin) return <Redirect href="/login" />;

  return <Stack screenOptions={{ headerShown: false }} />;
}

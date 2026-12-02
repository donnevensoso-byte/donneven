import { getCurrentUser } from "@/lib/auth";
import { BottomNavLinks } from "./BottomNavLinks";

export async function BottomNav() {
  const user = await getCurrentUser();
  return <BottomNavLinks isProvider={Boolean(user?.isProvider)} />;
}

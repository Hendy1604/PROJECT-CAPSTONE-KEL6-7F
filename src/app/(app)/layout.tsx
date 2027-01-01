import { logoutAction } from "@/app/(auth)/actions";
import { AppNav } from "@/components/app/app-nav";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppNav logout={logoutAction} />
      {children}
    </>
  );
}

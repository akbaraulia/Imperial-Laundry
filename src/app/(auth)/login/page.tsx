import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { Card, CardContent } from "@/components/ui/Card";
import { getCurrentUser } from "@/lib/auth/current-user";
import { APP_NAME } from "@/lib/constants";
import { BusinessProfileService } from "@/services/BusinessProfileService";

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  const profile = await new BusinessProfileService().getProfile();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <Card className="w-full max-w-md">
        <CardContent className="grid gap-6">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-blue-600 text-lg font-bold text-white">
              {profile.logoPath ? "L" : "LMS"}
            </div>
            <h1 className="mt-4 text-2xl font-semibold text-slate-950">{profile.businessName || APP_NAME}</h1>
            <p className="mt-1 text-sm text-slate-500">{profile.tagline || "Sistem operasional internal laundry"}</p>
          </div>
          <LoginForm />
        </CardContent>
      </Card>
    </main>
  );
}

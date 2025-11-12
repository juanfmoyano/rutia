import { SignOutButton } from "@/components/auth/sign-out-button";
import { requireAuth } from "@/modules/auth/use-cases/require-auth";

export default async function DashboardPage() {
  const session = await requireAuth();

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <SignOutButton />
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Welcome back!</h2>
          <div className="space-y-2">
            <p>
              <strong>Name:</strong> {session.user.name}
            </p>
            <p>
              <strong>Email:</strong> {session.user.email}
            </p>
            <p>
              <strong>Email Verified:</strong>{" "}
              {session.user.emailVerified ? "Yes" : "No"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

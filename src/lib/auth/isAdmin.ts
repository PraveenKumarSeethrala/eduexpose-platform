import { currentUser } from "@clerk/nextjs/server";

// This is the real authorization boundary for /admin. Clerk
// middleware only confirms "someone is signed in" — this
// function confirms "this specific signed-in person is allowed
// to see leads." Add every trusted email to ADMIN_EMAILS in
// your environment variables (comma-separated).
export async function getAdminOrNull() {
  const user = await currentUser();
  if (!user) return null;

  const email = user.emailAddresses.find(
    (e) => e.id === user.primaryEmailAddressId
  )?.emailAddress;

  if (!email) return null;

  const allowList = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  if (!allowList.includes(email.toLowerCase())) return null;

  return { clerkUserId: user.id, email, fullName: user.fullName ?? email };
}

export async function requireAdmin() {
  const admin = await getAdminOrNull();
  if (!admin) throw new Error("UNAUTHORIZED");
  return admin;
}

import { SignIn } from "@clerk/nextjs";

// No sign-up route exists anywhere in this app on purpose — Clerk's
// "Allow sign-ups" setting should also be turned OFF in the Clerk
// dashboard (see README) so this is enforced server-side too, not just
// by omission of a /sign-up page.
export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-4">
      <SignIn
        appearance={{
          elements: {
            rootBox: "mx-auto",
            card: "shadow-2xl rounded-2xl",
          },
        }}
      />
    </div>
  );
}

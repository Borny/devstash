import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { auth } from "@/auth";
import { ChangePasswordForm } from "@/components/profile/change-password-form";
import { DeleteAccountDialog } from "@/components/profile/delete-account-dialog";
import { UsageStats } from "@/components/profile/usage-stats";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { UserAvatar } from "@/components/user-avatar";
import { getCollectionStats } from "@/lib/db/collections";
import { getItemStats, getSystemItemTypes } from "@/lib/db/items";
import { getAccountDetails } from "@/lib/db/users";
import { formatFullDate } from "@/lib/format";

export const metadata: Metadata = { title: "Profile | DevStash" };

export default async function ProfilePage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/sign-in?callbackUrl=/profile");

  const [account, itemStats, collectionStats, itemTypes] = await Promise.all([
    getAccountDetails(userId),
    getItemStats(userId),
    getCollectionStats(userId),
    getSystemItemTypes(userId),
  ]);
  // The account was deleted after the session was issued.
  if (!account) redirect("/sign-in");

  return (
    <main className="mx-auto w-full max-w-3xl space-y-6 p-4 md:p-8">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to dashboard
      </Link>

      <Card>
        <CardContent className="flex items-center gap-4">
          <UserAvatar
            name={account.name ?? account.email}
            image={account.image}
            className="size-16 text-lg"
          />
          <div className="min-w-0 space-y-0.5">
            <h1 className="truncate text-xl font-semibold">{account.name ?? "Your account"}</h1>
            <p className="truncate text-sm text-muted-foreground">{account.email}</p>
            <p className="text-sm text-muted-foreground">
              Member since {formatFullDate(account.createdAt)}
            </p>
          </div>
        </CardContent>
      </Card>

      <UsageStats
        totalItems={itemStats.total}
        totalCollections={collectionStats.total}
        itemTypes={itemTypes}
      />

      {account.hasPassword && (
        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
            <CardDescription>Other signed-in devices stay signed in.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>
      )}

      <Card className="ring-destructive/30">
        <CardHeader>
          <CardTitle>Delete account</CardTitle>
          <CardDescription>
            Permanently delete your account and everything in it.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DeleteAccountDialog email={account.email} />
        </CardContent>
      </Card>
    </main>
  );
}

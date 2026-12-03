import "dotenv/config";

import { prisma } from "../src/lib/prisma";

// Deletes every user and everything they own (items, collections, tags,
// custom item types, accounts, sessions), plus all verification tokens.
// System item types are kept. Run `npx prisma db seed` afterwards to restore the demo user.
//
// Dry run by default; pass --confirm to actually delete.

const confirmed = process.argv.includes("--confirm");

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to delete users with NODE_ENV=production");
  }

  const [users, items, tokens] = await Promise.all([
    prisma.user.findMany({ select: { email: true }, orderBy: { createdAt: "asc" } }),
    prisma.item.count(),
    prisma.verificationToken.count(),
  ]);

  console.log(`Users (${users.length}):`);
  for (const { email } of users) console.log(`  - ${email}`);
  console.log(`Items: ${items}, verification tokens: ${tokens}`);

  if (!confirmed) {
    console.log("\nDry run: nothing deleted. Re-run with -- --confirm to delete.");
    return;
  }

  // Items go first: their item type relation is RESTRICT, so cascading from the
  // user could fail while a custom type is removed before its items.
  const [deletedItems, deletedTokens, deletedUsers] = await prisma.$transaction([
    prisma.item.deleteMany(),
    prisma.verificationToken.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  console.log(
    `\n✓ Deleted ${deletedUsers.count} users, ${deletedItems.count} items, ${deletedTokens.count} verification tokens`,
  );
}

main()
  .catch((error: unknown) => {
    console.error("✗ Delete failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

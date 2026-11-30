import "dotenv/config";

import { prisma } from "../src/lib/prisma";

interface ServerInfo {
  now: Date;
  version: string;
  database: string;
}

async function checkConnection() {
  const [info] = await prisma.$queryRaw<ServerInfo[]>`
    SELECT now() AS now, version() AS version, current_database()::text AS database
  `;
  console.log("✓ Connected to database:", info.database);
  console.log("  Server time:", info.now.toISOString());
  console.log("  Version:", info.version.split(",")[0]);
}

async function printCounts() {
  const [users, itemTypes, items, collections, tags] = await Promise.all([
    prisma.user.count(),
    prisma.itemType.count(),
    prisma.item.count(),
    prisma.collection.count(),
    prisma.tag.count(),
  ]);
  console.log("\nRow counts:");
  console.table({ users, itemTypes, items, collections, tags });
}

async function printSystemItemTypes() {
  const types = await prisma.itemType.findMany({
    where: { isSystem: true },
    select: { name: true, slug: true, icon: true, color: true },
    orderBy: { name: "asc" },
  });

  if (types.length === 0) {
    console.log("\nNo system item types found. Run `npx prisma db seed`.");
    return;
  }

  console.log(`\nSystem item types (${types.length}):`);
  console.table(types);
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Check your .env file.");
  }

  await checkConnection();
  await printCounts();
  await printSystemItemTypes();
}

main()
  .catch((error: unknown) => {
    console.error("✗ Database test failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

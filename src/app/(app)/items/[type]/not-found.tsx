import Link from "next/link";

export default function ItemTypeNotFound() {
  return (
    <div className="space-y-2 py-12 text-center">
      <h1 className="text-xl font-semibold">Item type not found</h1>
      <p className="text-sm text-muted-foreground">
        That item type doesn&apos;t exist.{" "}
        <Link href="/dashboard" className="underline hover:text-foreground">
          Back to dashboard
        </Link>
      </p>
    </div>
  );
}

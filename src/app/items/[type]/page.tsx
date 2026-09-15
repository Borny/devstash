export default async function ItemTypePage({
  params,
}: PageProps<"/items/[type]">) {
  const { type } = await params;
  return <h1 className="p-4 capitalize">{type}</h1>;
}

import { redirect } from "next/navigation";

type LegacyEndpointDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export default async function LegacyEndpointDetailsPage({ params }: LegacyEndpointDetailsPageProps) {
  const { id } = await params;
  redirect(`/dashboard/endpoints/${id}`);
}

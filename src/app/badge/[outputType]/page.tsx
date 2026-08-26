import { BadgeLandingClient } from "./BadgeLandingClient";

export function generateStaticParams() {
  return [{ outputType: "og" }, { outputType: "qr" }, { outputType: "screenshot" }, { outputType: "pdf" }];
}

export default async function BadgeLandingPage({
  params,
}: {
  params: Promise<{ outputType: string }>;
}) {
  const { outputType } = await params;
  return <BadgeLandingClient outputType={outputType} />;
}

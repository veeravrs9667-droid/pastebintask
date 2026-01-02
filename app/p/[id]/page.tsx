import { redis } from "@/lib/redis";

export default async function PastePage({
  params,
}: {
  params: { id: string };
}) {
  const paste = await redis.hgetall<any>(`paste:${params.id}`);

  if (!paste) {
    return <h1>404 – Paste not found</h1>;
  }

  return (
    <main style={{ padding: "20px" }}>
      <pre style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
        {paste.content}
      </pre>
    </main>
  );
}

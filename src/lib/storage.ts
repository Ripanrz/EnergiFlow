import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";

const configured = Boolean(process.env.S3_ENDPOINT && process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY);
const client = configured ? new S3Client({
  region: process.env.S3_REGION || "auto",
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
}) : null;
export function cloudStorageEnabled() { return Boolean(client); }
export async function putEvidence(key: string, bytes: Buffer, contentType: string) {
  if (!client) throw new Error("Cloud storage is not configured");
  await client.send(new PutObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: `inspection-evidence/${key}`, Body: bytes, ContentType: contentType }));
}
export async function getEvidence(key: string): Promise<Buffer> {
  if (!client) throw new Error("Cloud storage is not configured");
  const result = await client.send(new GetObjectCommand({ Bucket: process.env.S3_BUCKET!, Key: `inspection-evidence/${key}` }));
  if (!result.Body) throw new Error("Object body is empty");
  const chunks: Buffer[] = [];
  for await (const chunk of result.Body as AsyncIterable<Uint8Array>) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

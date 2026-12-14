import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { configDotenv } from "dotenv";

configDotenv();
const r2 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

export const uploadToR2 = async (fileBuffer, fileName, mimeType) => {
  if (!fileBuffer?.length) throw new Error("File is empty, upload cancelled");

  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: fileName,
      Body: fileBuffer,
      ContentType: mimeType,
    })
  );
  return `${process.env.R2_PUBLIC_URL}/${fileName}`;
};

export const deleteFromR2 = async (fileUrl) => {
  if (!fileUrl) return false;
  try {
    await r2.send(
      new DeleteObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: fileUrl.replace(`${process.env.R2_PUBLIC_URL}/`, ""),
      })
    );
    return true;
  } catch (error) {
    console.error("deleteFromR2:", error.message);
    return false;
  }
};

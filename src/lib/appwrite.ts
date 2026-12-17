import { Client, TablesDB, Storage, ID, Query } from "appwrite";

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!);

export const tablesDB = new TablesDB(client);
export const storage = new Storage(client);
export { ID, Query };

export const APPWRITE_CONFIG = {
  databaseId: process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!,
  tableId: process.env.NEXT_PUBLIC_APPWRITE_TABLE_ID!,
  bucketId: process.env.NEXT_PUBLIC_APPWRITE_BUCKET_ID!,
};

export function getPaperViewUrl(fileId: string): string {
  return storage.getFileView(APPWRITE_CONFIG.bucketId, fileId).toString();
}

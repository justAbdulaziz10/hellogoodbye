import { google, type gmail_v1 } from "googleapis";
import { adminDb } from "@/lib/firebase/admin";
import { decrypt } from "@/lib/crypto";
import { oauthClient } from "@/lib/google-oauth";

export interface InboxMessage {
  id: string;
  threadId: string;
  from: string;
  subject: string;
  snippet: string;
  date: number;
  unread: boolean;
}

async function gmailFor(uid: string): Promise<gmail_v1.Gmail> {
  const snap = await adminDb().collection("users").doc(uid).get();
  const data = snap.data();
  const ciphertext = data?.gmail?.refreshTokenCiphertext as string | undefined;
  if (!ciphertext) throw new Error("Gmail not connected.");

  const refreshToken = decrypt(ciphertext);
  const client = oauthClient();
  client.setCredentials({ refresh_token: refreshToken });
  return google.gmail({ version: "v1", auth: client });
}

function header(headers: gmail_v1.Schema$MessagePartHeader[] | undefined, name: string): string {
  return headers?.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value ?? "";
}

export async function fetchRecentMessages(uid: string, max = 25): Promise<InboxMessage[]> {
  const gmail = await gmailFor(uid);
  const list = await gmail.users.messages.list({
    userId: "me",
    maxResults: max,
    q: "in:inbox newer_than:1d",
  });
  const ids = list.data.messages?.map((m) => m.id).filter((id): id is string => !!id) ?? [];
  if (ids.length === 0) return [];

  const messages = await Promise.all(
    ids.map((id) =>
      gmail.users.messages.get({
        userId: "me",
        id,
        format: "metadata",
        metadataHeaders: ["From", "Subject", "Date"],
      }),
    ),
  );

  return messages.map((m): InboxMessage => {
    const headers = m.data.payload?.headers;
    return {
      id: m.data.id ?? "",
      threadId: m.data.threadId ?? "",
      from: header(headers, "From"),
      subject: header(headers, "Subject"),
      snippet: m.data.snippet ?? "",
      date: Number(m.data.internalDate ?? 0),
      unread: (m.data.labelIds ?? []).includes("UNREAD"),
    };
  });
}

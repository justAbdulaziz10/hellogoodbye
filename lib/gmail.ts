import { google, type gmail_v1 } from "googleapis";
import { adminDb } from "@/lib/firebase/admin";
import { decrypt } from "@/lib/crypto";
import { oauthClient } from "@/lib/google-oauth";

export interface InboxMessage {
  id: string;
  threadId: string;
  from: string;
  to: string;
  subject: string;
  snippet: string;
  date: number;
  unread: boolean;
  messageIdHeader: string;
  references: string;
}

export interface SentSample {
  to: string;
  subject: string;
  body: string;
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

function decodeBody(payload: gmail_v1.Schema$MessagePart | undefined): string {
  if (!payload) return "";
  if (payload.body?.data) {
    return Buffer.from(payload.body.data, "base64url").toString("utf8");
  }
  for (const part of payload.parts ?? []) {
    if (part.mimeType === "text/plain" && part.body?.data) {
      return Buffer.from(part.body.data, "base64url").toString("utf8");
    }
  }
  for (const part of payload.parts ?? []) {
    const nested = decodeBody(part);
    if (nested) return nested;
  }
  return "";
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
        metadataHeaders: ["From", "To", "Subject", "Date", "Message-ID", "References"],
      }),
    ),
  );

  return messages.map((m): InboxMessage => {
    const headers = m.data.payload?.headers;
    return {
      id: m.data.id ?? "",
      threadId: m.data.threadId ?? "",
      from: header(headers, "From"),
      to: header(headers, "To"),
      subject: header(headers, "Subject"),
      snippet: m.data.snippet ?? "",
      date: Number(m.data.internalDate ?? 0),
      unread: (m.data.labelIds ?? []).includes("UNREAD"),
      messageIdHeader: header(headers, "Message-ID"),
      references: header(headers, "References"),
    };
  });
}

export async function fetchSentSamples(uid: string, max = 30): Promise<SentSample[]> {
  const gmail = await gmailFor(uid);
  const list = await gmail.users.messages.list({
    userId: "me",
    maxResults: max,
    q: "in:sent -from:noreply -from:no-reply newer_than:180d",
  });
  const ids = list.data.messages?.map((m) => m.id).filter((id): id is string => !!id) ?? [];
  if (ids.length === 0) return [];

  const messages = await Promise.all(
    ids.map((id) => gmail.users.messages.get({ userId: "me", id, format: "full" })),
  );

  return messages
    .map((m): SentSample => {
      const headers = m.data.payload?.headers;
      return {
        to: header(headers, "To"),
        subject: header(headers, "Subject"),
        body: decodeBody(m.data.payload).slice(0, 2000),
      };
    })
    .filter((s) => s.body.length > 20 && s.body.length < 4000);
}

export async function sendReply(
  uid: string,
  opts: {
    threadId: string;
    inReplyTo: string;
    references: string;
    to: string;
    subject: string;
    body: string;
  },
): Promise<void> {
  const gmail = await gmailFor(uid);
  const subject = opts.subject.toLowerCase().startsWith("re:")
    ? opts.subject
    : `Re: ${opts.subject}`;

  const lines = [
    `To: ${opts.to}`,
    `Subject: ${subject}`,
    `In-Reply-To: ${opts.inReplyTo}`,
    `References: ${opts.references ? `${opts.references} ${opts.inReplyTo}` : opts.inReplyTo}`,
    "Content-Type: text/plain; charset=UTF-8",
    "MIME-Version: 1.0",
    "",
    opts.body,
  ];
  const raw = Buffer.from(lines.join("\r\n"), "utf8").toString("base64url");

  await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw, threadId: opts.threadId },
  });
}

export async function archiveMessage(uid: string, messageId: string): Promise<void> {
  const gmail = await gmailFor(uid);
  await gmail.users.messages.modify({
    userId: "me",
    id: messageId,
    requestBody: { removeLabelIds: ["INBOX", "UNREAD"] },
  });
}

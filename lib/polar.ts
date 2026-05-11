import { Polar } from "@polar-sh/sdk";

let client: Polar | null = null;

export function polar(): Polar {
  if (client) return client;
  const accessToken = process.env.POLAR_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error("POLAR_ACCESS_TOKEN is not set on the server.");
  }
  client = new Polar({ accessToken });
  return client;
}

export const POLAR_PRODUCT_ID_PRO = process.env.POLAR_PRODUCT_ID_PRO;

import { setTimeout as delay } from "node:timers/promises";
import { createNonaClient, NonaClientError } from "nona-client";

const { NONA_BASE_URL: baseUrl, NONA_API_KEY: apiKey } = process.env;
if (!baseUrl || !apiKey) {
  console.error("Set NONA_BASE_URL and NONA_API_KEY before starting.");
  process.exit(1);
}

const nona = createNonaClient({
  baseUrl,
  apiKey,
  environmentId: "production",
  cacheTtlMs: 0,
});

const parameters = [
  { key: "Features:Checkout", type: "boolean" },
  { key: "App:BannerText", type: "text" },
];
const previousValues = new Map();

async function pollParameter({ key, type }) {
  let result;
  try {
    result = await nona.getConfigValue(key, { signal: AbortSignal.timeout(2000) });
  } catch (error) {
    const status = error instanceof NonaClientError && error.status;
    console.error(status ? `Could not read ${key} (HTTP ${status}).` : `Could not read ${key}.`);
    return;
  }

  if (result.contentType !== type) {
    console.error(`${key} must have type ${type}.`);
    return;
  }

  const value = type === "boolean" ? result.value === "true" : result.value;
  if (previousValues.get(key) !== value) {
    console.log(`${key} = ${JSON.stringify(value)}`);
    previousValues.set(key, value);
  }
}

while (true) {
  await Promise.all([delay(2000), ...parameters.map(pollParameter)]);
}

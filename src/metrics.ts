import { DEFAULT_REQUEST_HEADERS, SDK_FLAVOR, SDK_VERSION } from "./common";

export async function sendSdkInfo(heartbeatEndpoint: string, serverId: string) {
  const infoUrl = `http://${heartbeatEndpoint}/v1/metrics/${serverId}/gsdkinfo`;
  const response = await fetch(infoUrl, {
    method: 'POST',
    headers: DEFAULT_REQUEST_HEADERS,
    body: JSON.stringify({
      Flavor: SDK_FLAVOR,
      Version: SDK_VERSION
    })
  });

  if (!response.ok) {
    throw new Error(`Failed to send GSDK info: ${response.status}`);
  }
}

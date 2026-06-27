import type { GSDKConfig } from "./config";
import { DEFAULT_REQUEST_HEADERS, SDK_FLAVOR, SDK_VERSION } from "./common";

export async function sendSdkInfo(sdkConfig: GSDKConfig) {
  const infoUrl = `http://${sdkConfig.heartbeatEndpoint}/v1/metrics/${sdkConfig.sessionHostId}/gsdkinfo`;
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
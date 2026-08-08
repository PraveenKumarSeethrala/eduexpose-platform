export interface DeviceInfo {
  deviceType: "mobile" | "tablet" | "desktop";
}

export function detectDevice(userAgent: string | null): DeviceInfo["deviceType"] {
  if (!userAgent) return "desktop";
  const ua = userAgent.toLowerCase();
  if (/tablet|ipad/.test(ua)) return "tablet";
  if (/mobile|android|iphone/.test(ua)) return "mobile";
  return "desktop";
}

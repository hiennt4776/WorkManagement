export function encodeBase64(value: string) {
  return Buffer.from(value, "utf8").toString("base64")
}

export function decodeBase64(value: string) {
  return Buffer.from(value, "base64").toString("utf8")
}

export function encodeURL(value: string) {
  return encodeURIComponent(value)
}

export function decodeURL(value: string) {
  return decodeURIComponent(value)
}

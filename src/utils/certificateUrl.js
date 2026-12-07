export function certificateVerificationPath(code) {
  return `/verify?code=${encodeURIComponent(code)}`
}

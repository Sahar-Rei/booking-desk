/** Uzbekistan numbers: +998 followed by 9 digits, displayed as +998 XX XXX XX XX. */

const E164 = /^\+998\d{9}$/

/** Reduce any typed or pasted text to the (max 9) digits after +998. */
export function toLocalDigits(input = '') {
  let digits = String(input).replace(/\D/g, '')
  const hasCountryCode = String(input).trim().startsWith('+') || digits.length >= 12
  if (hasCountryCode && digits.startsWith('998')) digits = digits.slice(3)
  return digits.slice(0, 9)
}

/** "901234567" -> "90 123 45 67" (works for partial input too). */
export function formatLocal(digits = '') {
  return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)]
    .filter(Boolean)
    .join(' ')
}

/** Strict validation. Returns "+998XXXXXXXXX" or null. */
export function normalizePhone(input = '') {
  const raw = String(input).trim()
  if (!/^[+\d\s()-]+$/.test(raw)) return null
  let digits = raw.replace(/\D/g, '')
  if (digits.length === 9) digits = `998${digits}`
  const value = `+${digits}`
  return E164.test(value) ? value : null
}

export function formatPhone(phone) {
  const normalized = normalizePhone(phone)
  return normalized ? `+998 ${formatLocal(normalized.slice(4))}` : String(phone ?? '')
}

const ADMIN_ROLE_SET = new Set([
  "ROLE_ADMIN",
  "ADMIN",
  "SUPER_ADMIN",
  "ROLE_SUPER_ADMIN",
  "ADMINISTRATOR",
])

/**
 * Extracts normalized uppercase role names from a user object.
 */
export function getNormalizedUserRoles(user) {
  if (!user) return []
  const collected = []
  if (Array.isArray(user.roles)) {
    for (const r of user.roles) {
      if (r) collected.push(String(r).trim().toUpperCase())
    }
  }
  if (user.role) {
    collected.push(String(user.role).trim().toUpperCase())
  }
  return Array.from(new Set(collected))
}

/**
 * Returns true if the user holds an administrator role.
 */
export function isAdminUser(user) {
  const userRoles = getNormalizedUserRoles(user)
  return userRoles.some((r) => ADMIN_ROLE_SET.has(r))
}

/**
 * Checks whether the user has at least one of the allowed roles.
 */
export function hasAnyRole(user, allowedRoles) {
  if (!allowedRoles || allowedRoles.length === 0) return true
  const userRoles = getNormalizedUserRoles(user)
  if (userRoles.length === 0) return false

  const normalizedAllowed = allowedRoles.map((r) => String(r).trim().toUpperCase())
  const allowsAdmin = normalizedAllowed.some((r) => ADMIN_ROLE_SET.has(r))
  if (allowsAdmin && isAdminUser(user)) {
    return true
  }

  return userRoles.some((r) => normalizedAllowed.includes(r))
}

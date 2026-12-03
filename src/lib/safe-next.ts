/** Where to go after login. Only admin pages, so a crafted link can't send you off-site. */
export function safeNext(value: string | string[] | undefined) {
  const next = Array.isArray(value) ? value[0] : value;
  return next?.startsWith("/admin") && !next.startsWith("/admin/login")
    ? next
    : "/admin";
}

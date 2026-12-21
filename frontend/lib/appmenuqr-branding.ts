/**
 * Pie "Menú creado con appmenuqr.com": solo se muestra en cartas del plan Free.
 * - showAppMenuQrBranding (boolean): lo envía el backend público según el plan del tenant.
 * - tenantPlan: respaldo para vistas previas del admin / editor visual.
 * - Sin ningún dato de plan (demos estáticas o borradores de prueba) se muestra, como hasta ahora.
 */
export function shouldShowAppMenuQrBranding(restaurant: unknown): boolean {
  if (!restaurant || typeof restaurant !== 'object') return true;
  const r = restaurant as { showAppMenuQrBranding?: unknown; tenantPlan?: unknown };
  if (typeof r.showAppMenuQrBranding === 'boolean') return r.showAppMenuQrBranding;
  if (typeof r.tenantPlan === 'string' && r.tenantPlan.trim()) {
    const raw = r.tenantPlan.trim().toLowerCase().replace(/[\s-]+/g, '_');
    const paid = ['basic', 'starter', 'pro', 'premium', 'proteam', 'pro_team', 'pro__team'];
    return !paid.includes(raw);
  }
  return true;
}

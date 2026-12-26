// ==================== TASAS DE CAMBIO CENTRALIZADAS ====================
// Ajusta estos valores cuando cambie la tasa del día:
export const EXCHANGE_RATES = {
  USD: 1,
  USD_TO_VES: 48.50,
  USD_TO_COP: 4350
};

export function formatUSD(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

export function formatVES(amountUSD) {
  const ves = (Number(amountUSD) || 0) * EXCHANGE_RATES.USD_TO_VES;
  return `Bs. ${ves.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatCOP(amountUSD) {
  const cop = Math.round((Number(amountUSD) || 0) * EXCHANGE_RATES.USD_TO_COP);
  return `$${cop.toLocaleString('es-CO')} COP`;
}

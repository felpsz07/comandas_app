// ENUM de grupos de funcionários
// Ajuste os valores conforme os definidos na sua API
export const GRUPO_FUNCIONARIO = {
  1: { label: 'Administrador', color: '#7c3aed', bg: '#ede9fe' },
  2: { label: 'Gerente',       color: '#0369a1', bg: '#e0f2fe' },
  3: { label: 'Atendente',     color: '#065f46', bg: '#d1fae5' },
  4: { label: 'Cozinheiro',    color: '#b45309', bg: '#fef3c7' },
  5: { label: 'Entregador',    color: '#be123c', bg: '#ffe4e6' },
};

export const GRUPO_OPTIONS = Object.entries(GRUPO_FUNCIONARIO).map(([value, { label }]) => ({
  value: Number(value),
  label,
}));
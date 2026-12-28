// Mensagem de fim de ano: de 30/12/2026 a 05/01/2027.
export function noPeriodoAgradecimento(data = new Date()): boolean {
  return data >= new Date(2026, 11, 30) && data < new Date(2027, 0, 6);
}

// Selo "Feliz 2027!" no logo: de 01/01 a 05/01/2027.
export function noPeriodoBandeira(data = new Date()): boolean {
  return data >= new Date(2027, 0, 1) && data < new Date(2027, 0, 6);
}

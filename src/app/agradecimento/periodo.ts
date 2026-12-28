// Mensagem de fim de ano: de 30/12/2026 a 05/01/2027.
export function noPeriodoAgradecimento(data = new Date()): boolean {
  return data >= new Date(2026, 11, 30) && data < new Date(2027, 0, 6);
}

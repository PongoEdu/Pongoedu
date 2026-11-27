/**
 * Formatação de datas e horas no padrão brasileiro.
 *
 * A API devolve datas em ISO (AAAA-MM-DD), horas com segundos (HH:mm:ss) e data/hora como
 * AAAA-MM-DDTHH:mm:ss. Aqui os valores são tratados como texto (sem `new Date`) para não sofrer
 * deslocamento de fuso: "2026-12-04" nunca vira "03/12/2026".
 */

const VAZIO = "—";

/** "2026-12-04" ou "2026-12-04T14:00:00" -> "04/12/2026". */
export function formatarData(iso: string | null | undefined): string {
  if (!iso) return VAZIO;
  const [ano, mes, dia] = iso.slice(0, 10).split("-");
  if (!ano || !mes || !dia) return iso;
  return `${dia}/${mes}/${ano}`;
}

/** "14:00:00" -> "14:00". */
export function formatarHora(hora: string | null | undefined): string {
  if (!hora) return VAZIO;
  return hora.slice(0, 5);
}

/** "2026-12-04T14:05:09" -> "04/12/2026 14:05". Sem a parte da hora, devolve só a data. */
export function formatarDataHora(iso: string | null | undefined): string {
  if (!iso) return VAZIO;
  const [data, hora] = iso.split("T");
  return hora ? `${formatarData(data)} ${formatarHora(hora)}` : formatarData(data);
}

/** "2026-12-04" + "2026-12-06" -> "04/12/2026 – 06/12/2026". */
export function formatarPeriodo(inicio: string | null | undefined, fim: string | null | undefined): string {
  return `${formatarData(inicio)} – ${formatarData(fim)}`;
}

/** "14:00:00" + "14:50:00" -> "14:00 – 14:50". */
export function formatarIntervaloHoras(inicio: string | null | undefined, fim: string | null | undefined): string {
  return `${formatarHora(inicio)} – ${formatarHora(fim)}`;
}

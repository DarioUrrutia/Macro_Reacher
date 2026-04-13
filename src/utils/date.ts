import { format, parseISO, isToday, isYesterday } from 'date-fns';
import { es } from 'date-fns/locale';

export function getTodayString(): string {
  return format(new Date(), 'yyyy-MM-dd');
}

export function formatDateDisplay(dateString: string): string {
  const date = parseISO(dateString);
  if (isToday(date)) return 'Hoy';
  if (isYesterday(date)) return 'Ayer';
  return format(date, "EEEE d 'de' MMMM", { locale: es });
}

export function formatTime(isoString: string): string {
  return format(parseISO(isoString), 'HH:mm');
}

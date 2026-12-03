/**
 * Horloges du bureau : barre de menus (heure de l'appareil du visiteur) et widget (heure à
 * Troyes). Le HTML statique ne peut pas connaître l'heure : chaque `<time data-clock>` reste
 * masqué jusqu'au premier remplissage.
 *
 * - `data-clock="menubar"` : jour, date courte et heure (« ven. 13 nov. 14:32 »)
 * - `data-clock="time"` : heure seule (« 14:32 », sans AM / PM en anglais)
 * - `data-clock="date"` : jour et date longue (« vendredi 13 novembre »)
 * - `data-clock-zone` : fuseau IANA (par défaut, celui de l'appareil)
 */

import { onScopeLoad } from './scope';

type ClockFormat = 'menubar' | 'time' | 'date';

const OPTIONS: Record<ClockFormat, Intl.DateTimeFormatOptions> = {
  menubar: {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  },
  time: { hour: '2-digit', minute: '2-digit' },
  date: { weekday: 'long', day: 'numeric', month: 'long' },
};

function isFormat(value: string | undefined): value is ClockFormat {
  return value === 'menubar' || value === 'time' || value === 'date';
}

/**
 * Heure seule sans « AM / PM » (anglais) : comme sur l'iPhone, les chiffres suffisent, et le
 * widget comme l'écran de verrouillage gardent leur taille.
 */
function withoutDayPeriod(formatter: Intl.DateTimeFormat, now: Date): string {
  return formatter
    .formatToParts(now)
    .filter((part) => part.type !== 'dayPeriod')
    .map((part) => part.value)
    .join('')
    .trim();
}

function render(clocks: readonly HTMLTimeElement[], now: Date): void {
  const locale = document.documentElement.lang || undefined;
  for (const clock of clocks) {
    const format = clock.dataset.clock;
    if (!isFormat(format)) continue;
    const zone = clock.dataset.clockZone;
    const formatter = new Intl.DateTimeFormat(locale, {
      ...OPTIONS[format],
      ...(zone ? { timeZone: zone } : {}),
    });
    clock.textContent =
      format === 'time'
        ? withoutDayPeriod(formatter, now)
        : formatter.format(now).replace(/\.$/, '');
    clock.dateTime = now.toISOString();
    clock.hidden = false;
  }
}

function clocksIn(root: ParentNode): HTMLTimeElement[] {
  return [...root.querySelectorAll<HTMLTimeElement>('time[data-clock]')];
}

/**
 * Remplit toutes les horloges du document chaque minute ; celles d'une fenêtre ajoutée ensuite
 * (Réglages) sont remplies dès son montage.
 */
export function initClocks(): void {
  const tick = (): void => {
    const now = new Date();
    render(clocksIn(document), now);
    // Prochaine mise à jour au début de la minute suivante.
    window.setTimeout(tick, 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50);
  };
  tick();
  onScopeLoad(({ root }) => {
    render(clocksIn(root), new Date());
  });
}

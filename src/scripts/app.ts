// Point d'entrée client commun à toutes les pages.
import { initAccessibility } from './desktop/accessibility';
import { initClocks } from './desktop/clock';
import { initCreations } from './desktop/creations';
import { initDesktopIcons } from './desktop/desktop-icons';
import { initDockOrder } from './desktop/dock-order';
import { initLockScreen } from './desktop/lock-screen';
import { initNotifications } from './desktop/notifications';
import { initOverlays } from './desktop/overlays';
import { initPreferences } from './desktop/preferences';
import { initSpotlight } from './desktop/spotlight';
import { initWallpaper } from './desktop/wallpaper';
import { initWelcome } from './desktop/welcome';
import { initWindowManager } from './desktop/window-manager';
import { initQuality } from './motion/quality';
import { initSoundToggle } from './sound/sound-toggle';
import { initSounds } from './sound/sounds';

initPreferences();
initSounds();
initQuality();
initClocks();
initWindowManager();
initWelcome();
initNotifications();
initDesktopIcons();
initDockOrder();
initLockScreen();
initOverlays();
initSpotlight();
initAccessibility();
initSoundToggle();
initWallpaper();
initCreations();

if (new URLSearchParams(window.location.search).has('perf')) {
  void import('./dev/perf-hud').then(({ mountPerfHud }) => mountPerfHud());
}

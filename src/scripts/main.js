// Entry point. Imports every feature module in the same
// execution order as the former single app.js bundle.
import './modules/01-x-theme.js';
import './modules/02-history.js';
import './modules/03-x-widgets.js';
import './modules/04-boot.js';
import './modules/05-reveal.js';
import './modules/06-film-rail.js';
import './modules/07-recommended.js';
import './modules/08-image-guard.js';
import './modules/09-motion.js';
import './modules/10-core.js';
import './modules/11-perf.js';
import './modules/12-perf-bar.js';
import './modules/14-guide-view.js';
import './modules/15-x-fallback.js';
import './modules/16-video-fallback.js';
import './modules/17-consent-banner.js';
import './modules/18-analytics.js';
import './modules/19-error-report.js';

// Deferred warm-up prefetch (13-connection) is not needed for the first
// paint; load it after the window load event so the initial bundle stays
// small. It no-ops on Save-Data / 2G connections by itself.
if (typeof window !== 'undefined') {
  window.addEventListener('load', function(){ import('./modules/13-connection.js'); });
}

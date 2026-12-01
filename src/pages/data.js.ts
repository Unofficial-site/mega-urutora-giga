import HISTORY_ITEMS from '../data/history.json';
import CATEGORIES from '../data/categories.json';

export const prerender = true;

// Serves the same contract as the former static data.js:
// window.HISTORY_ITEMS / window.CATEGORIES for the client modules.
export function GET() {
  const body =
    'window.HISTORY_ITEMS = ' + JSON.stringify(HISTORY_ITEMS) + ';\n' +
    'window.CATEGORIES = ' + JSON.stringify(CATEGORIES) + ';\n';
  return new Response(body, {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8' },
  });
}

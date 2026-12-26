# PWA install UX — research note
DailySarvam · 26 Dec 2026 · scope: install entry points on Android Chrome and iOS Safari

## How install works
### Android / Chrome (promptable)
Chrome fires `beforeinstallprompt` on `window` once the app is installable; the event's `prompt()` opens the native install dialog. Criteria Chrome checks first: served over HTTPS (or localhost); manifest with `name` or `short_name`, `icons` including a 192px and a 512px icon, `start_url`, a `display` of standalone / minimal-ui / fullscreen / window-controls-overlay, and `prefer_related_applications` absent or false. On top of that the app must not already be installed, and the user must have tapped the page at least once and spent ~30s on it. Users can still install from the browser menu when these are not met — the prompt is a promotion, not a gate.

### iOS / Safari
No `beforeinstallprompt`, no programmatic install, no in-page prompt. Install is manual only: Share sheet → "Add to Home Screen", so it needs a written instruction in the UI. Safari reads the manifest for name/icons/start_url; exact iOS version support for each member is not verified in this note.

## DailySarvam today
- manifest.json: display standalone, start_url /dashboard.html, theme #0F766E.
- Service worker registered.
- Icons: present; whether 192px and 512px are both declared is not stated in the brief — verify manifest.json.
- Install affordance: a text hint on the "More" page only.

## What is missing
- No `beforeinstallprompt` listener and no install button: the event is never captured, so Android users fall back to the browser menu.
- No iOS instructions (Share → Add to Home Screen) anywhere in the app.

## Snippet idea (vanilla JS)
```js
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();        // suppress Chrome's mini-infobar
  deferredPrompt = e;        // stash it for later
  document.getElementById('installBtn').hidden = false;
});
document.getElementById('installBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  const { outcome } = await deferredPrompt.userChoice; // 'accepted' | 'dismissed'
  deferredPrompt = null;     // a prompt can only be used once
  document.getElementById('installBtn').hidden = true;
});
window.addEventListener('appinstalled', () => { deferredPrompt = null; });
```
Button starts `hidden`; iOS never fires the event, so show static iOS instructions there instead.
## Test plan
1. Deploy over HTTPS; DevTools → Application → Manifest: no installability errors, 192 + 512 icons resolve.
2. Android Chrome, fresh profile: tap page, wait ~30s → event fires, button appears.
3. Tap button → native dialog → Install: `appinstalled` fires, button hides, app opens standalone at /dashboard.html.
4. Tap button → Cancel: `deferredPrompt` cleared, button hidden, no console errors.
5. Re-visit after install: event must not re-fire; button stays hidden.
6. iOS Safari: no button, iOS instructions visible; Share → Add to Home Screen works, icon and title correct.

# Shift2App features, one by one

Every example is safe in a normal browser. `s2a` is the helper from `assets/shift2app-helper.js`. "Switch" means: in the Shift2App dashboard, then build the app again.

## Contents
Sharing, Storage, Who is signed in, Reminders, QR scanner, Contacts and calendar, Fingerprint, Ads, Files and photos, Permissions, Back button, Screen, Safe area, App Links and sign-in, Receive shares, How the app was opened, Google Play, Offline files, Which websites may call

## Sharing

```js
shareButton.onclick = () => s2a.share({ title: document.title, text: "Look at this", url: location.href })
  .then((how) => { if (how === "copied") s2a.toast("Link copied"); })
  .catch(() => {});                       // the person closed the share sheet
```

`navigator.share` takes text and links, not files. For a picture: `Shift2AppJS.shareImageWithText(base64, text, title)` with the plain base64 (no `data:` part).

## Storage

`saveData` / `getData` keep text on the phone and survive restarts. `getData` answers `""` when nothing is saved. Store objects with `JSON.stringify`. For tokens use the encrypted pair: `secureSave(key, value)` answers `true` when saved, `secureGet(key)` answers `null` when missing. Data saved this way is not on the server, so never keep the only copy of something important there.

## Who is signed in

Set the cookie `shift2app_user_id` when someone signs in, so your server can send a push to that person. See `push-and-user-ids.md`. When they sign out, remove it and unlink the phone:

```js
function signOutOnPhone() {
  document.cookie = "shift2app_user_id=; path=/; max-age=0";
  if (s2a.has("unregisterFCMToken")) Shift2AppJS.unregisterFCMToken();
}
```

## Reminders

Switch: App Functions, Reminders. Arrives within about 10 minutes of its time, also when the app is closed. Up to 50 at once and a year ahead.

```js
async function remind(order) {
  try {
    const ask = await s2a.call("requestPermission", "notifications");
    if (ask.state !== "granted") return false;
    await s2a.call("scheduleNotification", {
      id: "order-" + order.id,            // the same id replaces the earlier one
      title: "Your table is ready", body: "Show this at the counter",
      at: order.time,                     // milliseconds, or inMinutes: 30
      url: location.origin + "/orders/" + order.id
    });
    return true;
  } catch (e) { return false; }           // no_app, off, no_permission, bad_time, too_many ...
}
```

Cancel with `cancelScheduledNotification(id)`.

## QR scanner

Switch: App Functions, QR scanner. It is Google's own scanner screen, so no camera permission is needed.

```js
async function scan() {
  const code = await s2a.call("scanQRCode");   // { ok, text, format }
  const own = code.text.startsWith(location.origin + "/");
  if (own) location.href = code.text;          // open only your own addresses by themselves
  else result.textContent = code.text;
}
```

## Google Sign-In

Switch: the Google Sign-In module, with the web client ID of the user's Google project, then a new build. The phone shows its own Google accounts; the page gets an ID token.

```js
async function signInWithGoogle() {
  const g = await s2a.call("googleSignIn");    // { ok, idToken, email, name, picture }
  const r = await fetch("/login/google", { method: "POST", body: new URLSearchParams({ credential: g.idToken }) });
  if (r.ok) location.reload();
}
googleButton.hidden = !(s2a.has("isGoogleSignInReady") && Shift2AppJS.isGoogleSignInReady());
```

The server must verify the token with Google's library (signature, audience = the web client ID, expiry) and find the user by `sub`. Never sign anyone in from `email` sent by the page. Optional: `{ nonce }`, passed to Google unchanged. Call `googleSignOut()` after signing out. Error codes: `cancelled`, `no_account`, `setup` (client ID, package name or SHA-1 do not match), `rebuild`, `off`. Firebase and Supabase examples: https://shift2app.com/docs/google-sign-in

## Login codes from an SMS

Switch: the SMS Code Autofill module, then a new build. The person taps Allow in Android's own window and the app fills the code field by itself. Write the field so that it is found:

```html
<input name="otp" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6">
```

No call is needed. To go on without a button, listen for `s2a:smscode` and submit when `detail.ok && detail.filled`. A page without a real field calls `readSmsCode` before the server sends the SMS:

```js
try { const m = await s2a.call("readSmsCode"); checkCode(m.code); } catch (e) { /* cancelled, timeout, off: the person types the code */ }
```

The field must be in the main page of the app's own website, not in a frame. SMS only, not email or WhatsApp. Always keep the field usable by hand. The server checks the code, as before.

## The person's own phone number

Switch: App Functions, Phone number fill, then a new build. A tap on an empty phone field opens Google's window with the phone's number, and one tap fills it in:

```html
<input name="phone" type="tel" autocomplete="tel">
```

No call is needed. A page with its own button calls `pickPhoneNumber`:

```js
try { const p = await s2a.call("pickPhoneNumber"); field.value = p.number; } catch (e) { /* cancelled, not_available, off: the person types */ }
```

`number` is the whole number (`+919876543210`), `country` and `national` are its two parts. Main page of the app's own website only. It does not prove that the number is theirs: send a code when that matters.

## Bottom menu

Set up in the dashboard, not in code: App Functions, Bottom menu, 2 to 5 entries with an icon, a name and a page. One build, then changes arrive without a build. If the website has its own bar at the bottom for phones, hide that bar in the app (`if (window.Shift2AppJS)`), so that there is only one. With AdMob banners, put the banner at the top: Google advises against an ad right above a menu.

```js
if (s2a.has("setMenuBadge")) Shift2AppJS.setMenuBadge(3, cart.length); // the third entry; 0 removes the number
if (s2a.has("setMenuVisible")) Shift2AppJS.setMenuVisible(false);      // this page only, for example a checkout
```

Both answer `false` when the app has no menu or the page is not on the app's own website.

## Contacts and calendar

`pickContact` (Switch: App Functions, Contacts) answers `{ name, phone }` of the one contact the person picks. `addToCalendar` needs no switch:

```js
s2a.call("addToCalendar", { title: "Dinner", start: Date.parse("2027-01-15T20:00"), end: Date.parse("2027-01-15T22:00"), location: "Main Street 5" });
```

## Fingerprint

Switch: Biometrics module. The answer goes to a global function whose name you pass.

```js
window.onPayCheck = (ok, message) => { if (ok) sendPayment(); else showPasswordForm(message); };
function confirmPay() {
  if (s2a.has("authenticate") && Shift2AppJS.isBiometricEnabled() && Shift2AppJS.isBiometricAvailable()) Shift2AppJS.authenticate("onPayCheck");
  else showPasswordForm("");
}
```

This protects the screen only. The server must still check who the person is: page code can be changed by its user.

## Ads

Switch: AdMob module. These functions take **no values**; the app calls global functions with fixed names.

```js
window.onInterstitialAdClosed = (shown) => goToNextLevel();
function levelDone() {
  if (s2a.has("isInterstitialAdReady") && Shift2AppJS.isInterstitialAdReady()) Shift2AppJS.showInterstitialAd();
  else goToNextLevel();                    // never make people wait for an ad
}
window.onRewardEarned = (success, amount, type) => { if (success) addCoins(amount); };
function watchForCoins() {
  if (s2a.has("isRewardedAdReady") && Shift2AppJS.isRewardedAdReady()) Shift2AppJS.showRewardedAd();
  else s2a.toast("No video right now. Try again later.");
}
```

`onRewardEarned` is not called when the person closes the video too early, so do not lock the page while you wait. Hide ads on checkout pages with `hideBannerAd()` and `hideNativeAd()`. `showNativeAd("bottom")` shows a small native ad card (or "top", or "" for the position from the AdMob page); then `s2a:nativead` comes with `detail.shown`.

Consent in Europe: the app shows Google's own question at the start when the owner has published a message in AdMob (Privacy & messaging). Do not build a consent banner for the app's ads yourself. Do add a small footer link that is hidden unless `isAdPrivacyNeeded()` is true, calls `showAdPrivacy()`, and follows the event `s2a:adprivacy` (`detail.needed`).

## Files and photos

An ordinary `<input type="file" accept="image/*">` offers the camera and the photos; `capture` opens the camera at once. Download links save into Downloads. For files made in the page:

```js
function saveCsv(csv) {
  const base64 = btoa(String.fromCharCode(...new TextEncoder().encode(csv)));
  if (s2a.has("saveBlobData")) { Shift2AppJS.saveBlobData(base64, "report.csv", "text/csv"); return; }
  const a = document.createElement("a");
  a.href = "data:text/csv;base64," + base64; a.download = "report.csv"; a.click();
}
```

`saveImageToGallery(url)` puts a picture (up to 20 MB) into the gallery and answers with `s2a:gallery`.

## Permissions

Ask at the moment the person needs it, and say why on the page. `navigator.geolocation` and camera inputs ask by themselves. States: `granted`, `denied`, `denied_forever` (only the phone's settings help: `openAppSettings()`), `not_asked`, `unavailable` (switched off for this app under App Permissions).

```js
const answer = await s2a.call("requestPermission", "camera");   // camera, microphone, location, bluetooth, notifications
if (answer.state === "denied_forever") settingsButton.hidden = false;
```

## Back button

By default Back goes one page back, or leaves the app on the first page. While a menu or dialog is open, let the page decide. It lasts until the next page loads.

```js
function openMenu()  { menu.hidden = false; if (s2a.has("handleBack")) Shift2AppJS.handleBack(true); }
function closeMenu() { menu.hidden = true;  if (s2a.has("handleBack")) Shift2AppJS.handleBack(false); }
s2a.on("back", (d) => { if (d.pageHandles) closeMenu(); });
```

## Screen

`keepScreenOn(true)` for recipes and tickets, `setBrightness(1)` for a QR code (give it back with `-1`), `setSecureScreen(true)` against screenshots of the open page, `setOrientation("landscape")` (back with `"default"`), `setFullScreen(true)`, `setStatusBarColor("#0f172a", false)` (the second value: dark icons).

## Safe area

```js
if (s2a.has("getSafeArea")) {
  const a = JSON.parse(Shift2AppJS.getSafeArea());
  document.documentElement.style.setProperty("--safe-bottom", a.bottom + "px");
}
```

```css
.bottom-bar { padding-bottom: var(--safe-bottom, env(safe-area-inset-bottom, 0px)); }
```

## App Links and sign-in

Switch: App Functions, "Open website links in the app". The website must be https and carry the file the dashboard makes: `/.well-known/assetlinks.json`, served as JSON without a redirect. Do not write this file yourself; the user downloads it.

Google does not show its sign-in page inside apps. With App Links on, a sign-in that **redirects** to Google opens in the phone's browser and comes back into the app. Requirements: the return address is on the user's own website, and the page does not wait for a small window. Email and password forms work without any of this.

Addresses such as `upi://`, `tel:`, `mailto:`, `intent:` and `whatsapp:` open the phone's own apps from an ordinary link.

## Receive shares

Text and links shared into the app arrive in the address of the chosen page (`?title=...&text=...&url=...`). A picture arrives as an event:

```js
s2a.on("shared", (d) => {
  if (d.type === "image") preview.src = "data:image/*;base64," + Shift2AppJS.getSharedImage();
  else if (d.text) form.message.value = d.text;
});
```

## How the app was opened

```js
if (s2a.has("getLaunchSource")) {
  const from = JSON.parse(Shift2AppJS.getLaunchSource());   // source: icon, notification, share, link, shortcut
  if (from.source === "notification") track("opened from a notification");
}
```

`isFirstLaunch()` is true only on the very first open, for a welcome tour.

## Google Play

`requestReview()` after something went well, never on the first screen; Google decides whether the dialog appears. `checkForUpdate()` and `startUpdate("flexible" | "immediate")` work only in a copy installed from Google Play.

## Offline files

Files uploaded under Offline Files are inside the app at `https://appassets.androidplatform.net/<path>`. That address exists only in the app, so link to it only when `s2a.inApp`. A file named `offline.html` at the top is shown when there is no internet. Every app also has pages for no internet, page not found and other errors (dashboard: Offline & Error Pages); the user can upload one .html file up to 1 MB for each, with everything inside it, and its buttons can call `retryLoading()`, `goBack()` and `goHome()`. New files and new error pages reach installed apps by themselves, usually within an hour or two of using the app; files show the next time the app opens (apps built before 29 December 2026 need one new build first). Allowed: up to 50 MB zipped, 4,000 files; no server files such as PHP.

## Which websites may call

The app's own website, its subdomains and the files inside the app may call everything. Other websites opened in the app get `not_allowed` until the user adds them under App Settings, "Websites that can use every app function". A frame counts as the page around it, so embed only content you trust.

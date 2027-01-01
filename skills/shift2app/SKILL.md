---
name: shift2app
description: Write website code that also works as a Shift2App Android app. Use when the user builds, edits or reviews a website or web app that will be, or already is, turned into an Android app with Shift2App (shift2app.com), or mentions Shift2App, Shift2AppJS, the JavaScript bridge, or wants phone features in such an app from their web pages, such as push notifications, the shift2app_user_id cookie, vibration, sharing, QR scanning, reminders, login codes from an SMS, filling in the phone number, a bottom menu, fingerprint, ads, offline files, App Links or a safe area.
license: Apache-2.0
metadata:
  version: "1.1"
  bridge-version: "9"
  website: https://shift2app.com
---

# Shift2App

Shift2App turns a website, or a ZIP of HTML, CSS and JavaScript files, into a native Android app. The pages run in the app's web view. Inside the app the page gets an object, `window.Shift2AppJS`, with more than 160 phone functions. The same pages also stay open in normal browsers, where that object does not exist.

Your job with this skill: write pages that work in both places, and use the phone where it helps.

## Rules that always apply

1. **Check before every use.** `Shift2AppJS` is missing in normal browsers, so unguarded code breaks the website for everyone else. Use the helper below or `if (window.Shift2AppJS) { ... }`. Give every phone feature a browser fallback, or hide its button.
2. **Use only functions in [references/functions.md](references/functions.md).** Do not invent names. Pass exactly the listed number of values: a call with too many or too few throws an error. Older apps lack newer functions, so also check `Shift2AppJS.has("name")`.
3. **Values are text, numbers or booleans.** Functions marked "JSON" return text: use `JSON.parse`. Functions that take JSON need `JSON.stringify`. (`Shift2App.call` does both for you.)
4. **Secrets stay on the server.** An API key (`s2a_live_...`) or the User ID signing secret must never be in a page, in page scripts, or in files put inside the app.
5. **Never show or run text from a notification, a share, a link or a QR code as HTML.** Use `textContent`. Check a scanned or shared address before you open it.
6. **Some features need a switch in the Shift2App dashboard and a new build.** The page cannot switch them on. Always tell the user which switch (see the table below).
7. **Android only.** Do not promise an iPhone app.
8. **Some modules (push notifications, ads) belong to the Pro plan.** Say so when you use them; the plans are at https://shift2app.com/#pricing.
9. **Do not guess about the dashboard, prices or limits.** Point to https://shift2app.com/docs/ instead.

## The helper

Copy [assets/shift2app-helper.js](assets/shift2app-helper.js) into the website and load it before your own scripts. It works in the app and in every browser, needs nothing else, and gives:

```js
s2a.inApp                                  // true inside the app
s2a.has("scanQRCode")                      // this app has the function
await s2a.call("getDeviceInfo")            // a Promise for any function, JSON already read
s2a.toast("Saved"); s2a.copy("CODE10"); s2a.vibrate(50);
await s2a.share({ title, text, url });     // the phone's share sheet, or the browser's, or copies the link
s2a.save("theme", "dark"); s2a.load("theme");
s2a.on("resume", refreshCart);             // app events; never fires in a browser
```

`s2a.call` rejects with an `Error` that has a `code`: `no_app` (normal browser), `unknown` (older app, no such function), `off` (switch is off), `not_allowed` (this website may not call it), `cancelled`, `timeout` and others. Handle it:

```js
scanButton.hidden = !s2a.has("scanQRCode");
scanButton.onclick = async () => {
  try {
    const code = await s2a.call("scanQRCode");
    input.value = code.text;
  } catch (e) {
    if (e.code !== "cancelled") message.textContent = "The scanner is not available. Type the code.";
  }
};
```

Server side, the app can be recognised by `Shift2App` in the User-Agent header. Use that only for layout, never for security.

## Pick the feature

| The user wants | Use | Dashboard switch (then build again) |
|---|---|---|
| Short message, vibration, copy | `showToast`, `vibrate`, `copyToClipboard` | none |
| Share a page or text | `navigator.share` or `share`, `shareUrl` | none |
| Remember something on the phone | `saveData` / `getData`; private values `secureSave` / `secureGet` | none |
| Push to one person or everyone | cookie `shift2app_user_id` + the Notifications API from the server, see [references/push-and-user-ids.md](references/push-and-user-ids.md) | Push Notifications module, with the user's own Firebase project |
| Reminder later on this phone | `scheduleNotification` | App Functions, Reminders |
| Scan a QR code or barcode | `scanQRCode` | App Functions, QR scanner |
| Sign in with Google | `googleSignIn`; the server verifies the token | Google Sign-In module, with the user's web client ID |
| Fill in a login code from an SMS | nothing but `autocomplete="one-time-code"` on the code field; custom pages `readSmsCode` | SMS Code Autofill module |
| Fill in the person's own phone number | nothing but `type="tel" autocomplete="tel"` on the field; custom pages `pickPhoneNumber` | App Functions, Phone number fill |
| A menu at the bottom of the app | set in the dashboard, no code; a page can call `setMenuBadge`, `setMenuVisible` | App Functions, Bottom menu |
| Pick a contact | `pickContact` | App Functions, Contacts |
| Add to calendar, open maps, print | `addToCalendar`, `openMaps`, `getDirections`, `window.print()` | none |
| Fingerprint or face before a page or action | `authenticate("callbackName")` | Biometrics module |
| Ads | `showBannerAd`, `showNativeAd`, `showInterstitialAd`, `showRewardedAd` | AdMob module |
| Camera, photos, files | an ordinary `<input type="file">` (add `capture` for the camera) | none |
| Location | `navigator.geolocation` | App Permissions, Location Services |
| Save a file | an ordinary download link; made in the page: `saveBlobData` | none |
| Back button closes a menu | `handleBack(true)` + the `s2a:back` event | none |
| Ticket or QR page | `setBrightness(1)`, `keepScreenOn(true)` | none |
| Website links open the app | App Links | App Functions, plus a file on the website |
| Content from other apps | the `s2a:shared` event | App Functions, Receive shares (on at the start) |
| Ask for a Google Play review | `requestReview` | none |
| Pages without internet | Offline Files, or an app made from files | Offline Files module |

How each one works, with tested examples: [references/features.md](references/features.md).

## App events

Listen on `window`; the details are in `event.detail`: `s2a:review`, `s2a:contact`, `s2a:permission`, `s2a:scan`, `s2a:gallery`, `s2a:update`, `s2a:cookies`, `s2a:referrer`, `s2a:nativead`, `s2a:adprivacy`, `s2a:google`, `s2a:googleout`, `s2a:smscode`, `s2a:phonenumber`, `s2a:resume`, `s2a:pause`, `s2a:online`, `s2a:offline`, `s2a:back`, `s2a:shared`.

`s2a:pause` and `s2a:resume` (app left the screen, came back), `s2a:online` and `s2a:offline`, `s2a:back` (Back was pressed) and `s2a:shared` come by themselves. The others answer a function you called, and `s2a.call` waits for them for you.

## Pages that feel right in an app

- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, and no sideways scrolling at 360 px wide.
- Buttons and links at least 48 px high. Text fields with 16 px text or larger, with the right `type` and `inputmode`.
- No feature that only works with a mouse pointer over it.
- Use ordinary links with `href`. Pages of the website stay in the app.
- Hide what makes no sense inside the app: "Get our app" banners, install prompts for the website.
- Sign-in must use a redirect to the provider and back, not a small window that the page waits for. Google sign-in needs either App Links (redirect) or the Google Sign-In module (`googleSignIn`).
- Keep people signed in with a normal long-lived cookie that is `Secure`, `HttpOnly` and `SameSite=Lax`.
- In a single page app, call the phone functions after the view is drawn, and remove listeners when the view goes away.
- Selling digital goods inside an app from Google Play falls under Google Play's payment rules. Tell the user to check them.

## Apps made from files (no website)

`index.html` at the top of the ZIP, relative links, exact file names (capital letters count), built output rather than source code, hash links for pages made by a script. No server code runs inside the app; call an online API with `fetch` over https. Changed files reach phones by themselves after a new ZIP is uploaded (apps built before 29 December 2026 need one new build first).

## How to work

1. Read the project first. Find where scripts are loaded, how sign-in works and which framework is used. Follow its style.
2. Add the helper once. Add only the features the user asked for.
3. For TypeScript, copy [references/shift2app.d.ts](references/shift2app.d.ts) into the project and reference it.
4. Check your own code: every phone call guarded, every name in `functions.md`, right number of values, no secrets in pages, a working page in a normal browser.
5. Finish by telling the user, in this order: what you changed, which dashboard switches to turn on, whether a new build is needed, and how to test it.

## Testing

- **Normal browser:** the page must work without `Shift2AppJS` and without errors in the console.
- **On a phone:** website changes show at once in the installed app; a new build is needed only for some switches and for the app's name or icon. Phone functions can be tried at https://shift2app.com/docs/playground opened in the app.
- You cannot run the app yourself, so say which parts you did not test.

# Every phone function of a Shift2App app

Made from the app generator: bridgeVersion 9. Call them on `window.Shift2AppJS`, or with `Shift2App.call(name, ...)` / `s2a.call(name, ...)` for a Promise.
Pass exactly the values shown. "Event" means the answer comes later as that event, not as a return value. "Switch" must be on in the Shift2App dashboard before the app is built.
All functions with examples: `shift2app.d.ts` beside this file, or https://shift2app.com/docs/shift2app.d.ts

## App

- `getAppInfo(): string`: Returns basic information about the app including name, version, and package. Answers: String - JSON object with app information.
- `getAppName(): string`: The name of the app, as you set it in the dashboard.
- `getAppVersion(): string`: Returns the app version string. Answers: String - Version like "1.2.3".
- `getConfig(): string`: Returns the complete app configuration including permissions, UI settings, and module settings. Answers: String - JSON object with full configuration.
- `getPackageName(): string`: The package name of the app. It is also the ID in its Google Play address.

## Messages and feedback

- `copyToClipboard(text: string): void`: Copies text to the device clipboard. Values: `text` String - Text to copy.
- `getClipboard(): string`: Gets text from the device clipboard. Answers: String - Clipboard contents.
- `isTTSSpeaking(): boolean`: Whether the phone is reading aloud now. Reading starts a moment after speak(), so the answer can be false at first.
- `showToast(message: string): void`: Displays a native Android toast message at the bottom of the screen. Values: `message` String - The message to display.
- `showToastLong(message: string): void`: Shows the same short message as showToast(), but for longer. Values: `message` String - Text to display.
- `speak(text: string, lang: string): void`: Reads text aloud with the voice of the phone. A new call stops the text before it. Values: `text` The text to read; `lang` The language of the text, for example "en-IN", "hi-IN" or "es".
- `stopTTS(): void`: Stops reading aloud.
- `vibrate(milliseconds: number): void`: Vibrates the device for the specified duration. Values: `duration` Number - Duration in milliseconds.

## Storage

- `clearAllData(): void`: Removes all stored data.
- `clearCache(): void`: Clears the pages and files the app has cached, and the history the Back button uses. Values saved with saveData() and localStorage stay.
- `clearCookies(): void`: Remove every cookie of the app (a clean sign-out); then the s2a:cookies event. **Event:** `s2a:cookies`.
- `getAllKeys(): string`: Returns an array of all stored keys. Answers: String - JSON array of keys.
- `getCookieNames(): string`: The names of the open page's cookies as a JSON array, never their values. Answers: String - JSON array of names.
- `getData(key: string): string`: Retrieves the value stored with the specified key. Values: `key` String - Key to look up. Answers: String - The stored value, or empty string if not found.
- `removeData(key: string): void`: Removes the value stored with the specified key. Values: `key` String - Key to remove.
- `saveData(key: string, value: string): void`: Stores a value with the specified key. Values are stored as strings. Values: `key` String - Unique identifier for the data; `value` String - Data to store (use JSON.stringify for objects).
- `secureGet(key: string): string | null`: Read an encrypted value (null when missing). Values: `key` The name you saved it under. Answers: String, or null when missing.
- `secureRemove(key: string): boolean`: Delete an encrypted value. Values: `key` The name you saved it under.
- `secureSave(key: string, value: string): boolean`: Save a value encrypted with a key kept in the phone's secure hardware (true when saved). Values: `key` A name of up to 100 characters; `value` Text of up to 64 KB.

## Device

- `getBatteryStatus(): string`: Returns the battery level and whether the phone is charging, as a JSON string. Answers: String - JSON with level (0 to 100, or -1 when unknown), isCharging (true or false) and percentage (for example "75%").
- `getDeviceInfo(): string`: Returns detailed information about the device. Answers: String - JSON object with device details.
- `getLocale(): string`: The phone's language and region, for example "hi-IN".
- `getNetworkStatus(): string`: Returns the current network connection type. Answers: String - "wifi", "mobile", or "none".
- `getStorageInfo(): string`: Free and total space on the phone, in bytes. Answers: String - JSON with freeBytes and totalBytes.
- `getTimezone(): string`: The phone's time zone, for example "Asia/Kolkata".
- `isAppInstalled(packageName: string): boolean`: Whether another app is on the phone. Only apps with an icon can be found. Values: `packageName` The package name, from the app's Google Play address.
- `isDarkMode(): boolean`: Whether the phone is set to dark mode.
- `isLocationEnabled(): boolean`: Tells you whether location is switched on on the phone. To read the position itself, use the standard navigator.geolocation of the browser; it works inside the app once the Location permission is enabled for your app. Answers: Boolean - true when GPS or network location is on.
- `isOnline(): boolean`: Checks if device has internet connection. Answers: Boolean - true if connected.

## Pages and navigation

- `canGoBack(): boolean`: Checks if there is history to go back to. Answers: Boolean - true if can go back.
- `canGoForward(): boolean`: Checks if there is a page to go forward to. Answers: Boolean - true if can go forward.
- `closeScreen(): void`: Closes a screen that was opened with openInNewScreen(). On the first screen of the app it does nothing.
- `exitApp(): void`: Closes the app.
- `getCurrentUrl(): string`: The address of the page that is open in the app.
- `getPageTitle(): string`: The title of the page that is open in the app.
- `goBack(): boolean`: Navigates back in the WebView history. Answers: Boolean - true if there was a page to go to.
- `goForward(): boolean`: Goes forward one page, after going back. Answers: Boolean - true if there was a page to go to.
- `goHome(): void`: Opens the start page of the app: the website address from the dashboard.
- `loadUrl(url: string): void`: Opens an address on the screen that is open now. Values: `url` String - The full address to open.
- `minimizeApp(): void`: Shows the home screen of the phone. The app stays open in the background.
- `openAsTab(url: string): void`: Opens an address on the same screen, for a menu of your own at the bottom of the page. If the open page has the same ?page= value, it is only refreshed. Values: `url` String - The full address to open.
- `openInNewScreen(url: string): void`: Opens an address inside your app on a new screen, on top of the current page. The back button returns to where the person was. To go to an address in the current screen, use loadUrl(url). Values: `url` String - Address to open.
- `reload(): void`: Reloads the current page.
- `retryLoading(): void`: Loads the address of the open page again. If no page is open, it opens the start page of the app.

## Other apps

- `makeCall(phoneNumber: string): void`: Opens the phone app with the number filled in. The person starts the call. Values: `phoneNumber` The number, with the country code.
- `openApp(packageName: string): boolean`: Opens another app. If it is not found, the person sees "App not found" and your page gets false. Values: `packageName` The package name, from the app's Google Play address. Answers: Boolean - true if the app was opened.
- `openBrowser(url: string): void`: Opens an address outside your app: in the browser, or in the app that handles it (maps, the Play Store, email, the dialler). Values: `url` String - Address to open.
- `openPlayStore(): void`: Opens the page of your app on Google Play. Your app must be published there.
- `openPlayStoreFor(packageName: string): void`: Opens the page of another app on Google Play. Values: `packageName` The package name, from the app's Google Play address.
- `sendEmail(to: string, subject: string, body: string): void`: Opens an email app with everything filled in. The person sends it. Values: `to` The email address; `subject` The subject; `body` The text of the email.
- `sendSMS(phoneNumber: string, message: string): void`: Opens the messages app with the number and the text filled in. The person sends it. Values: `phoneNumber` The number, with the country code; `message` The text of the message.

## Sharing

- `share(text: string): void`: Opens the share sheet of the phone with your text. Values: `text` String - The text to share.
- `shareCurrentPage(): void`: Shares the title and the address of the open page.
- `shareImageWithText(base64Image: string, text: string, title: string): void`: Shares a picture with a caption through the share sheet. The picture is passed as base64 data (without the "data:image/png;base64," prefix), not as an address. Values: `base64Image` String - The picture as base64; `text` String - Caption shared with the picture; `title` String - Title of the share sheet.
- `shareUrl(url: string, title: string): void`: Opens the share sheet of the phone with a link and a title. To share plain text, use shareWithTitle(text, title) or share(text). shareCurrentPage() shares the page that is open. Values: `url` String - Link to share; `title` String - Title shown with the link.
- `shareWithTitle(text: string, title: string): void`: Shares text with a title. Email apps use the title as the subject. Values: `text` String - The text to share; `title` String - The title.

## Receive shares

- `clearSharedContent(): void`: Forget what was shared in.
- `getSharedImage(): string`: The picture shared into your app. Answers: String - the picture as base64, "" when none.
- `getSharedSource(): string`: Which app it came from. Answers: String - the other app's package name, for example "com.whatsapp".
- `getSharedText(): string`: The text shared into your app. Answers: String - "" when nothing was shared.
- `hasSharedContent(): boolean`: Whether something was shared into your app.

## Files

- `downloadDataUrl(dataUrl: string, fileName: string): void`: Save a data: address as a file in Downloads. Values: `dataUrl` A data: address, for example from canvas.toDataURL(); `fileName` The name to save it as.
- `downloadUrl(url: string, fileName: string, referer: string): void`: Download any web address into the phone's Downloads (empty fileName: the server's name). Values: `url` The file's https address; `fileName` The name to save it as, or ""; `referer` The page it comes from, usually location.href.
- `saveBlobData(base64Data: string, fileName: string, mimeType: string): void`: Saves a file your page made itself (a generated PDF, a CSV, a picture from a canvas) to the Downloads folder. For a file that has an address, a normal download link is all you need. Values: `base64Data` String - The file as base64; `fileName` String - Name to save it under; `mimeType` String - For example "text/csv" or "application/pdf".
- `saveImageToGallery(url: string): void`: Save an image (web or data: address) into the phone's gallery; then s2a:gallery. Values: `url` An https address of an image, or a data:image address. **Event:** `s2a:gallery`.

## Notifications

- `cancelNotifications(): void`: Clears all notifications of the app from the notification tray. **Switch:** Push Notifications module.
- `getFCMToken(): string`: Returns the current device FCM token for custom server implementations. Answers: String - The FCM token or empty string. **Switch:** Push Notifications module.
- `registerFCMToken(userId: string): void`: Associates the device FCM token with a user ID. Call this after user logs in. Values: `userId` String - Your unique identifier for this user. **Switch:** Push Notifications module.
- `requestNotificationPermission(): void`: Asks the person to allow notifications (Android 13 and newer). The answer comes as s2a:permission. Answers: Nothing; the answer comes as the s2a:permission event.
- `showNotification(title: string, message: string): void`: Displays a local notification on the device. Values: `title` String - Notification title; `message` String - Notification body. **Switch:** Push Notifications module.
- `unregisterFCMToken(): void`: Removes the FCM token association. Call this when user logs out.

## Permissions and settings

- `getPermissionState(name: string): string`: granted, denied, denied_forever, not_asked or unavailable. Values: `name` "camera", "microphone", "location", "bluetooth" or "notifications".
- `hasPermission(permission: string): boolean`: Whether the person has allowed a permission. Values: `permission` "camera", "microphone", "location", "bluetooth" or "notifications".
- `openAppSettings(): void`: Open the settings page of this app.
- `openBluetoothSettings(): void`: Opens the Bluetooth settings, for example to connect a printer.
- `openLocationSettings(): void`: Opens the location settings, to switch location on for the whole phone.
- `openSettings(): void`: Opens the settings of the phone.
- `openWifiSettings(): void`: Opens the Wi-Fi settings.
- `requestBluetoothPermission(): void`: Asks the person for Bluetooth. The same as requestPermission("bluetooth"). Answers: Nothing; the answer comes as the s2a:permission event. **Switch:** App Permissions, Bluetooth.
- `requestCameraPermission(): void`: Asks the person for the camera. The same as requestPermission("camera"). Answers: Nothing; the answer comes as the s2a:permission event.
- `requestLocationPermission(): void`: Asks the person for their location. The same as requestPermission("location"). Answers: Nothing; the answer comes as the s2a:permission event. **Switch:** App Permissions, Location Services.
- `requestMicPermission(): void`: Asks the person for the microphone. The same as requestPermission("microphone"). Answers: Nothing; the answer comes as the s2a:permission event.
- `requestPermission(permission: string): void`: Asks the person for a permission; the answer comes as s2a:permission. Values: `permission` "camera", "microphone", "location", "bluetooth" or "notifications". **Event:** `s2a:permission`.

## Biometric sign-in

- `authenticate(callbackName: string): void`: Shows the biometric authentication dialog. User can use fingerprint, face, or PIN depending on device. Values: `callbackName` String - Global function to receive authentication result. **Switch:** Biometrics module.
- `isBiometricAvailable(): boolean`: Checks if biometric authentication is available on the device. Answers: Boolean - true if device has biometric capability.
- `isBiometricEnabled(): boolean`: Whether the app lock is on for this app: when the app opens, or for protected pages. authenticate() works only when it is.

## Ads

- `hideBannerAd(): void`: Hides the banner ad.
- `hideNativeAd(): void`: Takes the native ad off the screen.
- `isAdMobEnabled(): boolean`: Whether ads are switched on for this app.
- `isAdPrivacyNeeded(): boolean`: Whether this visitor must be able to change the choice about ads. The app knows it a moment after the start; if the answer changes, the page gets the event s2a:adprivacy.
- `isInterstitialAdReady(): boolean`: Checks if an interstitial ad is loaded and ready. Answers: Boolean - true if ready.
- `isRewardedAdReady(): boolean`: Checks if a rewarded ad is loaded and ready. Answers: Boolean - true if ready.
- `showAdPrivacy(): void`: Opens the window where the visitor can change the choice about ads. When it closes, the page gets the event s2a:adprivacy, with detail.needed true or false. **Event:** `s2a:adprivacy`.
- `showBannerAd(): void`: Displays banner ad at configured position (top or bottom). **Switch:** AdMob module.
- `showInterstitialAd(): void`: Shows a full-screen ad. When it closes, or when no ad was ready, the app calls your global function onInterstitialAdClosed(shown). **Switch:** AdMob module.
- `showNativeAd(position: string | null): void`: Shows the native ad at the "top" or the "bottom" of the screen. With an empty text it uses the position from the AdMob page. The page then gets the event s2a:nativead, with detail.shown true or false. Values: `position` "top", "bottom" or "" (the position from the AdMob page). **Event:** `s2a:nativead`. **Switch:** AdMob module.
- `showRewardedAd(): void`: Shows a rewarded video ad. When the person has earned the reward, the app calls your global function onRewardEarned(success, amount, type). Closing the ad too early calls nothing. **Switch:** AdMob module.

## Launch and app events

- `backDefault(): void`: Do what Back normally does: go back a page, or leave the app on the first page.
- `getInstallInfo(): string`: When the app was installed and last updated, and its version. Answers: String - JSON with installedAt and updatedAt (milliseconds, like Date.now()), firstLaunchAfterUpdate, versionName and versionCode.
- `getLaunchCount(): number`: How many times the app has been opened on this phone.
- `getLaunchSource(): string`: How the app was opened this time: from its icon, a notification (with its data), a shared item, a link or an app shortcut. Answers: String - JSON with source ("icon", "notification", "share", "link" or "shortcut") and data.
- `handleBack(on: boolean): void`: Let your page decide what Back does (true), or give Back its usual job again (false). Values: `on` true while your page has a menu or a dialog open.
- `isFirstLaunch(): boolean`: True only on the very first open after the app is installed.
- `isFirstLaunchOfVersion(): boolean`: True once after each update of the app, for a "What's new" message.

## Screen

- `getSafeArea(): string`: The space the status bar, the navigation bar and the camera cut-out take, in pixels of your page. Answers: String - JSON with top, bottom, left and right.
- `keepScreenOn(on: boolean): void`: Keep the screen from turning off while your page is open (true), or let it turn off again (false). Values: `on` true or false.
- `setBrightness(level: number): void`: Screen brightness from 0 to 1 for this app; -1 gives the phone its own brightness back. Values: `level` 0 (darkest) to 1 (brightest), or -1.
- `setFullScreen(on: boolean): void`: Hide the status and navigation bars (true), or show them again (false). Values: `on` true or false.
- `setOrientation(mode: string): void`: Turn the screen: portrait, landscape, auto or default (the app setting). Values: `mode` "portrait", "landscape", "auto" or "default".
- `setSecureScreen(on: boolean): void`: Block screenshots and screen recording of the open page, until the next page loads. Values: `on` true to block, false to allow again.
- `setStatusBarColor(color: string, darkIcons: boolean): boolean`: The colour behind the status bar, with dark or light icons on it. Values: `color` A colour such as "#0f172a"; `darkIcons` true for dark icons (on a light colour), false for light icons. Answers: Boolean - false when the colour is not valid.

## Quick actions

- `addToCalendar(json: string): string`: Opens the calendar app with an event filled in; the person saves it there. Values: `json` JSON text with title, start and end (milliseconds), and optionally location, description and allDay. Answers: String - JSON with ok.
- `getDirections(lat: number, lng: number): void`: Opens directions to a place in the maps app, from where the phone is. Values: `lat` Latitude; `lng` Longitude.
- `openMaps(lat: number, lng: number, label: string): void`: Shows a place in the maps app. Values: `lat` Latitude; `lng` Longitude; `label` The name shown on the pin.
- `pickContact(): void`: Opens the phone's contact picker; the person picks one contact and your page gets its name and number with s2a:contact. No contacts permission is needed. Switch on Contacts in your dashboard, App Functions. **Event:** `s2a:contact`. **Switch:** App Functions, Contacts.
- `print(): void`: Opens Android's print screen for the open page, with Save as PDF.
- `setBadgeCount(count: number): void`: The number Android attaches to the app's next notifications (0 removes it). Values: `count` A number, 0 or more.

## Google Sign-In

- `googleSignIn(json?: string): void`: Google's account list; the s2a:google event gets the ID token for your server (switch on Google Sign-In in Modules). Values: `json` Optional: JSON text with nonce, up to 500 characters. **Event:** `s2a:google`.
- `googleSignOut(): void`: After signing out on your website: Google forgets the choice and asks again next time (s2a:googleout). **Event:** `s2a:googleout`.
- `isGoogleSignInReady(): boolean`: Whether googleSignIn() can be used here: the module is on, set up and in this build.

## SMS Code Autofill

- `isSmsCodeReady(): boolean`: Whether codes can be read here: the module is on and in this build, and this is your own website.
- `readSmsCode(): void`: Waits up to 5 minutes for an SMS with a code; after Allow the s2a:smscode event brings it (switch on SMS Code Autofill in Modules). **Event:** `s2a:smscode`.

## Phone Number Fill

- `isPhoneNumberReady(): boolean`: Whether pickPhoneNumber() can be used here: the switch is on and in this build, and this is your own website.
- `pickPhoneNumber(): void`: Google's window offers the phone's number; the s2a:phonenumber event brings the one the person chose (switch on Phone number fill in App Functions). **Event:** `s2a:phonenumber`.

## Bottom Menu

- `setMenuBadge(entry: number, count: number): boolean`: A small number on an entry of the bottom menu, such as the things in the cart; 1 is the first entry, 0 as the count removes the number. Values: `entry` 1 to 5, counted from the first entry; `count` The number; 0 removes it. Answers: Boolean: false when the app has no menu or no such entry, or this is not your own website.
- `setMenuVisible(on: boolean): boolean`: Hide the bottom menu on this page with false, show it again with true (set up the menu in App Functions). Values: `on` false hides the menu until the next page is loaded, true shows it again. Answers: Boolean: false when the app has no menu or this is not your own website.

## Google Play

- `checkForUpdate(): void`: Asks Google Play whether a newer version exists; the answer comes as s2a:update with step "check", available, flexibleAllowed and immediateAllowed. **Event:** `s2a:update`.
- `completeUpdate(): void`: Restart into a flexible update once it is downloaded. **Event:** `s2a:update`.
- `getInstallReferrer(): void`: Tells which ad or link led to the install: add &referrer=utm_source%3Dinstagram%26utm_campaign%3Ddiwali to your Google Play link. Switch on Install source in your dashboard, App Functions, then rebuild (off by default; off answers "off"). The answer is kept, so later calls answer at once. If you connect it to ads or people, say so in Google Play's data safety form. **Event:** `s2a:referrer`. **Switch:** App Functions, Install source.
- `requestReview(): void`: Asks Google Play to show its rating dialog over your app. Google decides whether it appears (it limits how often a person sees it) and never tells the app whether the person rated. When the request ends, your page gets s2a:review. Ask after something went well, for example a finished order, not on the first screen. **Event:** `s2a:review`.
- `startUpdate(type: string): void`: Starts the update: "flexible" (downloads while the app is used) or "immediate" (Google Play's full-screen update). Values: `type` "flexible" or "immediate". **Event:** `s2a:update`.

## QR scanner and reminders

- `cancelScheduledNotification(id: string): boolean`: Cancel one reminder (true when it existed). Values: `id` The id you gave, or the one scheduleNotification answered.
- `getScheduledNotifications(): string`: The reminders still to come as a JSON array, soonest first. Answers: String - JSON array of {id, at, title, body, url}.
- `scanQRCode(): void`: Google's scanner screen; the s2a:scan event gets the text and kind (switch on QR scanner in App Functions). **Event:** `s2a:scan`. **Switch:** App Functions, QR scanner.
- `scheduleNotification(json: string): string`: A notification later, within about 10 minutes of the time; answers {ok, id, at} (switch on Reminders). Values: `json` JSON text with title, body, at (milliseconds) or inMinutes, url (opened on tap) and id. Answers: String - JSON with ok, id and at, or ok false with code no_permission, bad_input, bad_time, bad_url, too_many or off. **Switch:** App Functions, Reminders.

## Checks

- `bridgeVersion(): number`: A number that goes up when functions are added (8 = the latest).
- `has(name: string): boolean`: Whether this app has a function, for example has("requestReview"). Values: `name` A function name.
- `isPageAllowed(): boolean`: Whether this page may use every function (see Which websites can call).

## Debugging

- `log(message: string): void`: Writes a line to the Android log. Read it in Android Studio (Logcat) with the tag Shift2AppJS; the line starts with "JS:". Values: `message` The text to write.
- `logError(message: string): void`: Writes an error to the Android log, with the same tag. Values: `message` The text to write.

## Older names: do not use in new code

`cancelAllNotifications`, `deleteData`, `goToHome`, `loadData`, `logMessage`, `navigateTo`, `openExternal`, `openInBrowser`, `reloadPage`, `setToast`, `shareText`. They still work; the entry in `shift2app.d.ts` names the current one.

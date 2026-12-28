# Push notifications and user IDs

The website says who is signed in with a cookie; the website's **server** sends the message with an API key. Never call this API from a page: the key would be public.

## Notifications API

`POST https://shift2app.com/site/apis/v1/notifications.php`

Requirements: the app is on the Pro plan (every new app starts on Pro free for its first year, the launch offer), the Push Notifications module is on, and a Firebase project is connected in the dashboard (Push Notifications, Configure). API keys are made in the dashboard under Developers, API Keys; a key is shown once, works for one app, and starts with `s2a_live_`. Up to 10 active keys per app.

### Authentication

Send `Authorization: Bearer s2a_live_...` or `X-Api-Key: s2a_live_...`. Call it from a server only; there are no CORS headers.

### Request body (JSON)

| Field | Type | Rules |
|---|---|---|
| title | string | Required, up to 100 characters |
| body | string | Required, up to 400 characters |
| to | "all", {"user_ids": [...]} or {"group": "name"} | Required. Up to 1000 IDs; not empty and not "0". Groups are saved on the Send Notifications page of the dashboard |
| send_at | string or integer | Optional. Send later: ISO 8601 with zone, or seconds since 1970; one minute to 90 days ahead |
| repeat | "day", "week" or "month" | Optional, with send_at. Again at the same clock time until cancelled |
| time_zone | string | Optional, with repeat, for example Europe/Berlin. Default UTC |
| link | string | Optional http(s) address opened on tap, up to 400 characters |
| image | string | Optional http(s) image address |
| buttons | array | Optional, up to 3 of {"title", "url"}; title up to 40 characters |
| dry_run | boolean | Optional. true checks and counts without sending or saving |

The body can be at most 32 KB.

Planned messages: `GET https://shift2app.com/site/apis/v1/notifications.php` lists what is waiting, `DELETE https://shift2app.com/site/apis/v1/notifications.php?scheduled_id=12` cancels one.

### Success (HTTP 200)

```json
{"ok": true, "status": "sent", "id": 634, "total": 3, "sent": 3, "failed": 0, "removed": 0, "message": "Delivered to 3 of 3 devices."}
```

- `sent`: Delivered to every device.
- `partial`: Delivered to some devices; the rest refused it.
- `no_devices`: Nobody to send to. Nothing was sent.
- `dry_run`: Dry run passed. Nothing was sent.
- `scheduled`: Planned for later (send_at). The answer carries its scheduled_id.
- `listed`: The planned messages that are waiting.
- `cancelled`: The planned message was cancelled.

`removed` counts phones that no longer have the app; they are dropped from the list. Do not retry a 200, even `partial`.

### Errors

```json
{"ok": false, "error": {"code": "invalid_request", "message": "Enter a title."}}
```

| HTTP | code | Meaning | What to do |
|---|---|---|---|
| 400 | invalid_json | The body is not a JSON object. | Send Content-Type: application/json and check the quoting. |
| 400 | invalid_request | A field is missing or wrong. The message says which. | Fix the field named in the message. |
| 401 | unauthorized | No key, an unknown key, or a revoked key. | Check the header. Make a new key under API Keys if it was revoked. |
| 403 | module_off | Push Notifications is off, or the app is not on Pro. | Upgrade the app or switch the module on. |
| 404 | app_not_found | The app this key belongs to was deleted. | Use a key of an existing app. |
| 404 | not_found | No planned message with this scheduled_id is waiting. | GET the endpoint to see what is waiting. |
| 405 | method_not_allowed | Only POST, GET and DELETE are accepted. | POST to send, GET to list planned messages, DELETE to cancel one. |
| 409 | not_configured | Firebase is not set up for this app. | Connect Firebase under Push Notifications, Configure. |
| 409 | key_missing | The Firebase key file is gone from the server. | Upload it again under Push Notifications, Configure. |
| 409 | key_rejected | Google refused the Firebase service account key. | Create a new key in Firebase and upload it under Configure. |
| 413 | payload_too_large | The body is over 32 KB, or the message is too big for a push. | Shorten the text, links or buttons. |
| 429 | rate_limited | More than 60 calls a minute with one key (or 120 from one address). | Wait the seconds in the Retry-After header, then retry. |
| 500 | server_error | Something went wrong on the Shift2App side. | Check the Request Log to see whether it was sent, then retry once. |
| 502 | all_failed | Every device refused the message. | Read the reason in the message. Often the Firebase project does not match the app. |
| 503 | not_ready | The API is not switched on on this server. | Contact support. |

### Limits

- 60 requests a minute per key, 120 per IP address; 429 comes with `Retry-After` (seconds).
- Retry 429 after Retry-After, and network errors or 5xx once or twice. Do not retry other 4xx.

### Examples

#### curl

```bash
curl -X POST https://shift2app.com/site/apis/v1/notifications.php \
  -H "Authorization: Bearer $S2A_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Order shipped",
    "body": "Your order #1042 is on its way.",
    "link": "https://example.com/orders/1042",
    "to": {"user_ids": ["42"]}
  }'
```

#### PHP

```php
$ch = curl_init("https://shift2app.com/site/apis/v1/notifications.php");
curl_setopt_array($ch, [
    CURLOPT_POST => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER => [
        "Authorization: Bearer " . getenv("S2A_API_KEY"),
        "Content-Type: application/json",
    ],
    CURLOPT_POSTFIELDS => json_encode([
        "title" => "Order shipped",
        "body"  => "Your order #1042 is on its way.",
        "to"    => ["user_ids" => ["42"]],
    ]),
]);
$result = json_decode(curl_exec($ch), true);
if (empty($result["ok"])) {
    error_log("Push failed: " . $result["error"]["code"]);
}
```

#### Node.js

```javascript
const res = await fetch("https://shift2app.com/site/apis/v1/notifications.php", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${process.env.S2A_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    title: "Order shipped",
    body: "Your order #1042 is on its way.",
    to: { user_ids: ["42"] },
  }),
});
const result = await res.json();
if (!result.ok) console.error("Push failed:", result.error.code);
```

#### Python

```python
import os, requests

r = requests.post(
    "https://shift2app.com/site/apis/v1/notifications.php",
    headers={"Authorization": f"Bearer {os.environ['S2A_API_KEY']}"},
    json={
        "title": "Order shipped",
        "body": "Your order #1042 is on its way.",
        "to": {"user_ids": ["42"]},
    },
    timeout=30,
)
result = r.json()
if not result["ok"]:
    print("Push failed:", result["error"]["code"])
```

## User IDs

A user ID is the ID the website already uses for a person (for example a customer number). Shift2App links each phone to it so `"to": {"user_ids": ["42"]}` reaches that person's phones.

How it works: the website sets the cookie `shift2app_user_id` to the person's ID after sign-in. When a page finishes loading inside the app, the app reads the cookie with JavaScript and registers the phone under that ID. Phones join the app's list only when the website gives an ID, so set `0` for visitors who are not signed in; they then receive notifications sent to "all".

Rules: the cookie must not be HttpOnly; set it with path=/ on the domain the app opens; use letters, digits, - and _ (the value is sent unencoded, so +, & and spaces break it); one person can have several phones (each ID keeps its 10 most recent; a phone belongs to one ID at a time); IDs are compared as text.

### Server code

#### PHP

```
// After the password is checked, and on later visits while signed in.
setcookie("shift2app_user_id", (string)$user->id, [
    "expires"  => time() + 31536000,
    "path"     => "/",
    "samesite" => "Lax",
    "httponly" => false,   // the app reads it with JavaScript
]);
```

#### Laravel

```
// 1. Laravel encrypts cookies. The app needs the plain value, so leave this one out:
//    Laravel 11+: bootstrap/app.php
//      ->withMiddleware(fn ($m) => $m->encryptCookies(except: ['shift2app_user_id']))
//    Laravel 10 and older: app/Http/Middleware/EncryptCookies.php
//      protected $except = ['shift2app_user_id'];

// 2. After login. The last argument turns HttpOnly off so the app can read it.
Cookie::queue(cookie('shift2app_user_id', (string) auth()->id(), 525600, '/', null, null, false));
```

#### Node.js (Express)

```
// In your login route, after the password is checked.
res.cookie("shift2app_user_id", String(user.id), {
  path: "/",
  maxAge: 365 * 24 * 60 * 60 * 1000,
  sameSite: "lax",
  httpOnly: false, // the app reads it with JavaScript
});
```

#### Django

```
# In your login view, after login(request, user).
response.set_cookie(
    "shift2app_user_id", str(request.user.id),
    max_age=365 * 24 * 60 * 60, path="/", samesite="Lax",
    httponly=False,  # the app reads it with JavaScript
)
```

#### Ruby on Rails

```
# In your sessions controller, after signing the user in.
cookies[:shift2app_user_id] = {
  value: current_user.id.to_s,
  expires: 1.year,
  path: "/",
  same_site: :lax,
  httponly: false # the app reads it with JavaScript
}
```

#### ASP.NET Core

```
// After SignInAsync succeeds.
Response.Cookies.Append("shift2app_user_id", user.Id.ToString(), new CookieOptions
{
    Path = "/",
    MaxAge = TimeSpan.FromDays(365),
    SameSite = SameSiteMode.Lax,
    HttpOnly = false // the app reads it with JavaScript
});
```

### In the page, WordPress, Shopify, Google Tag Manager

#### JavaScript

```
// In the page, after sign-in and on later pages while signed in.
// user.id is the ID your site already has for this person.
document.cookie = "shift2app_user_id=" + user.id + "; path=/; max-age=31536000; SameSite=Lax";
```

#### WordPress

```
// In your theme's functions.php or a small plugin.
add_action("wp_login", function ($login, $user) {
    setcookie("shift2app_user_id", (string)$user->ID, time() + 31536000, "/");
}, 10, 2);

add_action("wp_logout", function () {
    setcookie("shift2app_user_id", "", time() - 3600, "/");
});
```

#### Shopify

```
{% comment %} In theme.liquid, just before </body>. {% endcomment %}
{% if customer %}
<script>
  document.cookie = "shift2app_user_id={{ customer.id }}; path=/; max-age=31536000; SameSite=Lax";
</script>
{% endif %}
```

#### Google Tag Manager

```
<!-- A Custom HTML tag that fires on pages where the person is signed in.
     {{User ID}} is a GTM variable holding your site's ID for them,
     for example a Data Layer variable named userId. -->
<script>
  document.cookie = "shift2app_user_id=" + {{User ID}} + "; path=/; max-age=31536000; SameSite=Lax";
</script>
```

### Straight away through the app (window.Shift2AppJS)

```javascript
// Inside the app this links the phone straight away. In a normal browser
// window.Shift2AppJS does not exist, so nothing happens.
if (window.Shift2AppJS && window.Shift2AppJS.registerFCMToken) {
  window.Shift2AppJS.registerFCMToken(String(user.id));
}
```

### Visitors not signed in

Apps built since December 2026 register such phones by themselves once notifications are allowed. For older apps:

```javascript
// When nobody is signed in. "0" means "this phone, no particular person".
if (!document.cookie.includes("shift2app_user_id=")) {
  document.cookie = "shift2app_user_id=0; path=/; max-age=31536000; SameSite=Lax";
}
```

### Signing out

The phone goes back to "not signed in" and still gets notifications sent to everyone. iOS apps built before 12 November 2026 only forget the ID on the phone; rebuild the app to get the same behaviour.

```javascript
// 1. Remove the cookie, or the next page links the phone to them again.
document.cookie = "shift2app_user_id=; path=/; max-age=0";

// 2. Unlink the phone from this person. It stays in the app as "signed out",
//    so it still gets messages sent to everyone.
if (window.Shift2AppJS && window.Shift2AppJS.unregisterFCMToken) {
  window.Shift2AppJS.unregisterFCMToken();
}
```

### Signed IDs (stop anyone posing as another user)

A plain ID can be guessed: someone could change the cookie to another ID and receive that person's notifications. To prevent this, sign the ID on the server. Copy the signing secret from the dashboard (Developers, User IDs, Keep IDs safe) to the server environment as S2A_UID_SECRET. Set the cookie to `<id>.<signature>`, where the signature is HMAC-SHA256 of the ID with the secret, as 64 lowercase hex characters. Then switch on "Accept signed IDs only" on the same dashboard page. Installed apps need no update. A phone that sends an unsigned or wrongly signed ID is then kept as not signed in (it still receives notifications sent to "all"). The guest ID `0` needs no signature. In a single page app, pass the signed value to `window.Shift2AppJS.registerFCMToken()`. Plain page JavaScript and Google Tag Manager cannot keep a secret, so the signature must come from a server (Shopify Liquid and WordPress can sign).

#### PHP

```
// Where you set the cookie today, add the signature after a dot.
$id  = (string)$user->id;
$sig = hash_hmac("sha256", $id, getenv("S2A_UID_SECRET"));

setcookie("shift2app_user_id", $id . "." . $sig, [
    "expires"  => time() + 31536000,
    "path"     => "/",
    "samesite" => "Lax",
    "httponly" => false,   // the app reads it with JavaScript
]);
```

#### Node.js

```
const crypto = require("crypto");

const id  = String(user.id);
const sig = crypto.createHmac("sha256", process.env.S2A_UID_SECRET).update(id).digest("hex");

res.cookie("shift2app_user_id", `${id}.${sig}`, {
  path: "/",
  maxAge: 365 * 24 * 60 * 60 * 1000,
  sameSite: "lax",
  httpOnly: false, // the app reads it with JavaScript
});
```

#### Python

```
import hashlib, hmac, os

uid = str(request.user.id)
sig = hmac.new(os.environ["S2A_UID_SECRET"].encode(), uid.encode(), hashlib.sha256).hexdigest()

response.set_cookie(
    "shift2app_user_id", f"{uid}.{sig}",
    max_age=365 * 24 * 60 * 60, path="/", samesite="Lax",
    httponly=False,  # the app reads it with JavaScript
)
```

#### Ruby

```
require "openssl"

id  = current_user.id.to_s
sig = OpenSSL::HMAC.hexdigest("SHA256", ENV["S2A_UID_SECRET"], id)

cookies[:shift2app_user_id] = {
  value: "#{id}.#{sig}", expires: 1.year, path: "/",
  same_site: :lax, httponly: false # the app reads it with JavaScript
}
```

#### WordPress

```
// In functions.php or a small plugin. Put the secret in wp-config.php:
//   define("S2A_UID_SECRET", "s2a_uid_...");
add_action("wp_login", function ($login, $user) {
    $id  = (string)$user->ID;
    $sig = hash_hmac("sha256", $id, S2A_UID_SECRET);
    setcookie("shift2app_user_id", $id . "." . $sig, time() + 31536000, "/");
}, 10, 2);
```

#### Shopify

```
{% comment %}
  In theme.liquid, just before </body>. Liquid runs on Shopify's servers, so the
  secret in this file is not sent to the browser. Replace s2a_uid_... with yours.
{% endcomment %}
{% if customer %}
{% assign s2a_id = customer.id | append: "" %}
<script>
  document.cookie = "shift2app_user_id={{ s2a_id }}.{{ s2a_id | hmac_sha256: 's2a_uid_...' }}; path=/; max-age=31536000; SameSite=Lax";
</script>
{% endif %}
```

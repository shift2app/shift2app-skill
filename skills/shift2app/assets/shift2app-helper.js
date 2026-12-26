/* Shift2App helper: one safe way to use phone functions. Works in apps made with Shift2App and in every browser.
   Load it before your own scripts:  <script src="/shift2app-helper.js"></script>   Docs: https://shift2app.com/docs/
   Copyright 2026 Whizzybase Technologies. SPDX-License-Identifier: Apache-2.0 */
(function () {
  'use strict';
  var app = window.Shift2AppJS || null;

  function fail(code, message) { var e = new Error(message); e.code = code; return e; }

  function has(name) {
    if (!app) return false;
    try { return typeof app.has === 'function' ? !!app.has(name) : typeof app[name] === 'function'; } catch (e) { return false; }
  }

  // A Promise for any phone function. JSON answers are read; {"ok":false,...} answers reject with their code.
  function call(name) {
    var args = Array.prototype.slice.call(arguments, 1);
    if (!app) return Promise.reject(fail('no_app', 'This page is not open in the app.'));
    if (!has(name)) return Promise.reject(fail('unknown', 'This app does not have ' + name + '. Build the app again.'));
    if (window.Shift2App && window.Shift2App.call) {
      return window.Shift2App.call.apply(window.Shift2App, [name].concat(args)).catch(function (e) {
        throw e instanceof Error ? e : fail((e && e.code) || 'failed', (e && e.message) || 'The app could not do this.');
      });
    }
    // Apps built before December 2026: the plain call. Functions that answer with an event resolve at once there.
    return new Promise(function (resolve, reject) {
      var v = app[name].apply(app, args.map(function (a) { return a && typeof a === 'object' ? JSON.stringify(a) : a; }));
      if (typeof v === 'string' && /^\s*[\[{]/.test(v)) { try { v = JSON.parse(v); } catch (e) { /* plain text */ } }
      if (v && v.ok === false) reject(fail(v.code || 'failed', v.message || 'The app could not do this.')); else resolve(v);
    });
  }

  // Runs a phone function when there is one; says whether it ran.
  function tell(name) {
    if (!has(name)) return false;
    try { app[name].apply(app, Array.prototype.slice.call(arguments, 1)); return true; } catch (e) { return false; }
  }

  function toast(text) {
    if (tell('showToast', String(text))) return;
    var d = document.createElement('div');
    d.textContent = text;
    d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);max-width:90vw;padding:12px 18px;border-radius:10px;background:#1f2937;color:#fff;font:16px/1.4 system-ui,sans-serif;z-index:2147483000';
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 2500);
  }

  function copy(text) {
    if (tell('copyToClipboard', String(text))) return Promise.resolve();
    return navigator.clipboard ? navigator.clipboard.writeText(String(text)) : Promise.reject(fail('failed', 'Copying is not available.'));
  }

  // data: { title, text, url }. Resolves with 'shared' or, where nothing can share, 'copied'.
  function share(data) {
    var line = [data.text, data.url].filter(Boolean).join(' ');
    if (navigator.share) return navigator.share(data).then(function () { return 'shared'; });
    if (tell('shareWithTitle', line, data.title || '')) return Promise.resolve('shared');
    return copy(data.url || line).then(function () { return 'copied'; });
  }

  function save(key, value) {
    if (tell('saveData', String(key), String(value))) return;
    try { localStorage.setItem(key, value); } catch (e) { /* storage is blocked */ }
  }
  function load(key) {
    if (has('getData')) return app.getData(String(key)) || '';
    try { return localStorage.getItem(key) || ''; } catch (e) { return ''; }
  }

  // App events: on('resume', fn). Returns a function that stops listening.
  function on(name, fn) {
    var ev = 's2a:' + name, h = function (e) { fn(e.detail || {}); };
    window.addEventListener(ev, h);
    return function () { window.removeEventListener(ev, h); };
  }

  window.s2a = {
    inApp: !!app, has: has, call: call, toast: toast, copy: copy, share: share, save: save, load: load, on: on,
    vibrate: function (ms) { if (!tell('vibrate', ms | 0) && navigator.vibrate) navigator.vibrate(ms | 0); }
  };
})();

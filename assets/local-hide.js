/* local test only: hides dead account/purchase UI in this offline copy.
   Remove this file and the <script src="/assets/local-hide.js"> line from index.html to restore. */
(function () {
  var PATTERNS = [
    /^Sign In$/i,
    /^Sign Up$/i,
    /^Sign up\b/i,
    /^Get \d+ free analysis$/i,
    /^Sign up to start analyzing/i,
    /^View Sheet Music$/i,
    /^Subscription Required$/i,
    /^(Upgrade|Subscribe|See Plans|See plans|Go Pro|Get Pro)\b/i,
    /^Free trial$/i,
    /^Unlock Maqam Analyzer Pro$/i,
    /^Subscribe for unlimited analyses$/i,
    /^Subscription expired$/i,
    /^Renew to keep unlimited analyses$/i,
    /^Resubscribe for unlimited analyses$/i
  ];
  function matches(t) { for (var i = 0; i < PATTERNS.length; i++) if (PATTERNS[i].test(t)) return true; return false; }
  function hide(el, why) {
    if (!el || el.dataset.localHidden) return;
    el.dataset.localHidden = why;
    el.style.setProperty('display', 'none', 'important');
  }
  function bannerCard(el) {
    var p = el;
    for (var i = 0; i < 5 && p; i++) {
      var c = (p.className || '').toString();
      if (/rounded-2xl/.test(c) && /mx-4/.test(c)) return p;
      p = p.parentElement;
    }
    return el;
  }
  function sweep() {
    var root = document.getElementById('root');
    if (!root) return;
    var nodes = root.querySelectorAll('button,a,span,div,p');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var t = (el.innerText || '').trim();
      if (!t || t.length > 60 || !matches(t)) continue;
      if (el.children.length && el.querySelector('button,a')) continue;
      var target = el;
      var btn = el.closest ? el.closest('button,a') : null;
      if (btn) target = btn;
      if (/^Get \d+ free analysis$/i.test(t) || /^Sign up to start analyzing/i.test(t)) target = bannerCard(el);
      hide(target, 'account-or-purchase');
    }
    var btns = root.querySelectorAll('button');
    for (var j = 0; j < btns.length; j++) {
      if (btns[j].querySelector('svg[class*="crown"]')) hide(btns[j], 'upgrade-icon');
      if (!(btns[j].innerText || '').trim() && btns[j].querySelector('svg[class*="settings"]')) hide(btns[j], 'account-settings-icon');
    }
  }
  var pending = false;
  function schedule() { if (pending) return; pending = true; setTimeout(function () { pending = false; sweep(); }, 60); }
  try { new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true }); } catch (e) {}
  ['pushState', 'replaceState'].forEach(function (k) {
    var orig = history[k];
    history[k] = function () { var r = orig.apply(this, arguments); schedule(); return r; };
  });
  window.addEventListener('popstate', schedule);
  document.addEventListener('DOMContentLoaded', sweep);
  setInterval(sweep, 1200);
  sweep();
})();

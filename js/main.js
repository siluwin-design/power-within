/* Learn to Use the Power Within — small, progressive enhancements.
   The site works without JavaScript; this adds a mobile menu,
   worksheet auto-save (on this device only), and form checks. */
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      toggle.querySelector(".label").textContent = open ? "Close" : "Menu";
    };
    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Worksheets: save on this device ---------- */
  var storageOK = (function () {
    try { localStorage.setItem("__t", "1"); localStorage.removeItem("__t"); return true; }
    catch (e) { return false; }
  })();

  document.querySelectorAll("form.worksheet-form").forEach(function (form) {
    var key = "ltupw-" + form.id;
    var status = form.querySelector(".save-status");
    var timer;

    function announce(msg) { if (status) status.textContent = msg; }

    function collect() {
      var data = {};
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name) return;
        if (el.type === "checkbox") {
          data[el.name] = data[el.name] || [];
          if (el.checked) data[el.name].push(el.value);
        } else if (el.type === "radio") {
          if (el.checked) data[el.name] = el.value;
        } else if (el.tagName !== "BUTTON") {
          data[el.name] = el.value;
        }
      });
      return data;
    }

    function restore() {
      if (!storageOK) return;
      var raw = localStorage.getItem(key);
      if (!raw) return;
      try {
        var data = JSON.parse(raw);
        Array.prototype.forEach.call(form.elements, function (el) {
          if (!el.name || !(el.name in data)) return;
          if (el.type === "checkbox") el.checked = data[el.name].indexOf(el.value) !== -1;
          else if (el.type === "radio") el.checked = data[el.name] === el.value;
          else if (el.tagName !== "BUTTON") el.value = data[el.name];
        });
        announce("Welcome back — your earlier answers were restored from this device.");
      } catch (e) { /* ignore corrupted data */ }
    }

    function save() {
      if (!storageOK) { announce("Saving isn't available in this browser. You can print your answers instead."); return; }
      localStorage.setItem(key, JSON.stringify(collect()));
      announce("Saved on this device.");
    }

    form.addEventListener("input", function () {
      clearTimeout(timer);
      timer = setTimeout(save, 700);
    });
    form.addEventListener("submit", function (e) { e.preventDefault(); save(); });

    var printBtn = form.querySelector("[data-action='print']");
    if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

    var clearBtn = form.querySelector("[data-action='clear']");
    if (clearBtn) clearBtn.addEventListener("click", function () {
      if (!window.confirm("Clear all answers in this worksheet? This can't be undone.")) return;
      form.reset();
      if (storageOK) localStorage.removeItem(key);
      announce("Answers cleared. You can start fresh whenever you're ready.");
    });

    restore();
  });

  /* ---------- Contact form ---------- */
  var contact = document.getElementById("contact-form");
  if (contact) {
    var formStatus = document.getElementById("form-status");

    function showError(field, msg) {
      var err = document.getElementById(field.id + "-error");
      field.setAttribute("aria-invalid", msg ? "true" : "false");
      if (err) { err.textContent = msg; err.hidden = !msg; }
    }

    function validate() {
      var firstBad = null;
      var name = contact.querySelector("#c-name");
      var email = contact.querySelector("#c-email");
      var topic = contact.querySelector("#c-topic");
      var msg = contact.querySelector("#c-message");

      var checks = [
        [name, name.value.trim() ? "" : "Please tell us what to call you. A first name or nickname is fine."],
        [email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? "" : "Please enter an email address like name@example.com so we can reply."],
        [topic, topic.value ? "" : "Please choose a topic."],
        [msg, msg.value.trim().length >= 10 ? "" : "Please write a short message (at least 10 characters)."]
      ];
      checks.forEach(function (c) {
        showError(c[0], c[1]);
        if (c[1] && !firstBad) firstBad = c[0];
      });
      return firstBad;
    }

    contact.addEventListener("submit", function (e) {
      var bad = validate();
      var endpoint = contact.getAttribute("action");
      if (bad) {
        e.preventDefault();
        formStatus.textContent = "Please check the highlighted fields.";
        bad.focus();
        return;
      }
      /* Until a real form service is connected, don't send anywhere. */
      if (!endpoint || endpoint === "#") {
        e.preventDefault();
        formStatus.textContent =
          "Thank you for writing. (Note for the site owner: this form isn't connected to a message service yet, so nothing was sent. See the comment in about.html.)";
        contact.reset();
      }
    });
  }
})();

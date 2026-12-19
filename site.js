(function () {
  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  function setupMenu() {
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.getElementById("mobile-nav");
    if (!toggle || !nav) return;
    toggle.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    });
  }

  function setupDocsSearch() {
    var input = document.getElementById("docs-search");
    var status = document.querySelector(".search-status");
    if (!input || !status) return;

    var sections = Array.prototype.slice.call(document.querySelectorAll(".doc-section"));
    var article = document.querySelector(".docs-article");
    var empty = document.querySelector(".empty-search");

    function sectionText(section) {
      return (section.textContent || "").toLowerCase();
    }

    function setLinkVisibility(link, visible) {
      link.hidden = !visible;
      link.style.display = visible ? "" : "none";
    }

    function apply() {
      var query = input.value.trim();
      var needle = query.toLowerCase();
      var visible = 0;

      sections.forEach(function (section) {
        var match = !needle || sectionText(section).indexOf(needle) !== -1;
        section.hidden = !match;
        section.style.display = match ? "" : "none";
        if (match) visible += 1;
      });

      document.querySelectorAll('.docs-sidebar a[href^="#"], .jump-menu a[href^="#"]').forEach(function (link) {
        var id = decodeURIComponent((link.getAttribute("href") || "").slice(1));
        var section = document.getElementById(id);
        var match = !section || !section.hidden;
        setLinkVisibility(link, match);
      });

      document.querySelectorAll(".toc-group").forEach(function (group) {
        var links = group.querySelectorAll('a[href^="#"]');
        var any = Array.prototype.some.call(links, function (link) {
          return !link.hidden;
        });
        group.hidden = links.length > 0 && !any;
      });

      if (!query) {
        status.textContent = "Search updates as you type. Results stay on this page.";
      } else {
        status.textContent =
          visible +
          " " +
          (visible === 1 ? "section" : "sections") +
          " match “" +
          query +
          "”.";
      }

      if (article) {
        if (visible === 0) {
          if (!empty) {
            empty = document.createElement("div");
            empty.className = "empty-search";
            empty.innerHTML = "<h2>No matching sections</h2><p>Try a shorter term, such as cart, filters, favicon, or gift card.</p>";
            article.appendChild(empty);
          }
          empty.hidden = false;
        } else if (empty) {
          empty.hidden = true;
        }
      }
    }

    input.addEventListener("input", apply);
    apply();
  }

  function setupCopyButtons() {
    document.querySelectorAll("button").forEach(function (button) {
      if ((button.textContent || "").trim() !== "Copy email") return;
      button.addEventListener("click", function () {
        var value = "support@stylezwin.com";
        var status = button.parentElement && button.parentElement.querySelector(".copy-status");
        function showCopied() {
          button.textContent = "Copied";
          if (status) status.textContent = "Copied to the clipboard.";
          window.setTimeout(function () {
            button.textContent = "Copy email";
            if (status) status.textContent = "";
          }, 2000);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(value).then(showCopied).catch(function () {});
        }
      });
    });
  }

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isStoreUrl(value) {
    var trimmed = value.trim();
    if (!trimmed) return false;
    try {
      var url = new URL(trimmed.indexOf("://") === -1 ? "https://" + trimmed : trimmed);
      return Boolean(url.hostname.indexOf(".") !== -1);
    } catch (error) {
      return false;
    }
  }

  function setupSupportForm() {
    var form = document.querySelector("form.form-grid");
    if (!form) return;

    function field(id) {
      return document.getElementById(id);
    }

    function setError(input, message) {
      var wrap = input.closest(".field");
      if (!wrap) return;
      var existing = wrap.querySelector(".error");
      if (!message) {
        if (existing) existing.remove();
        input.removeAttribute("aria-invalid");
        return;
      }
      input.setAttribute("aria-invalid", "true");
      if (!existing) {
        existing = document.createElement("p");
        existing.className = "error";
        wrap.appendChild(existing);
      }
      existing.textContent = message;
    }

    function showSummary(summary, mailto) {
      var box = form.querySelector(".summary-box");
      if (!box) {
        box = document.createElement("div");
        box.className = "summary-box";
        box.innerHTML =
          "<h3>Your message is ready</h3>" +
          "<p>Your email app should open with this request addressed to support@stylezwin.com. If it does not, copy the summary and send it yourself.</p>" +
          "<pre></pre>" +
          '<div class="form-actions"><a class="button" href="#">Open email again</a></div>';
        form.appendChild(box);
      }
      box.querySelector("pre").textContent = summary;
      box.querySelector("a").setAttribute("href", mailto);
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var name = field("support-name");
      var email = field("support-email");
      var store = field("support-store");
      var version = field("support-version");
      var topic = field("support-topic");
      var message = field("support-message");
      var valid = true;

      if (!name.value.trim()) {
        setError(name, "Enter your name.");
        valid = false;
      } else setError(name, "");

      if (!isEmail(email.value.trim())) {
        setError(email, "Enter a valid email address.");
        valid = false;
      } else setError(email, "");

      if (!isStoreUrl(store.value)) {
        setError(store, "Enter your store URL, for example your-store.myshopify.com.");
        valid = false;
      } else setError(store, "");

      if (!version.value.trim()) {
        setError(version, "Enter the theme version.");
        valid = false;
      } else setError(version, "");

      if (!topic.value) {
        setError(topic, "Choose a topic.");
        valid = false;
      } else setError(topic, "");

      if (message.value.trim().length < 20) {
        setError(message, "Describe the question in at least 20 characters.");
        valid = false;
      } else setError(message, "");

      var existingSummary = form.querySelector(".summary-box");
      if (!valid) {
        if (existingSummary) existingSummary.remove();
        return;
      }

      var summary = [
        "Name: " + name.value.trim(),
        "Email: " + email.value.trim(),
        "Store URL: " + store.value.trim(),
        "Theme: Percale",
        "Theme version: " + version.value.trim(),
        "Topic: " + topic.value,
        "",
        message.value.trim(),
        "",
        "If you have screenshots, attach them to this email before sending.",
      ].join("\n");
      var subject = "Percale " + version.value.trim() + ": " + topic.value;
      var mailto =
        "mailto:support@stylezwin.com?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(summary);
      showSummary(summary, mailto);
      window.location.href = mailto;
    });
  }

  ready(function () {
    setupMenu();
    setupDocsSearch();
    setupCopyButtons();
    setupSupportForm();
  });
})();

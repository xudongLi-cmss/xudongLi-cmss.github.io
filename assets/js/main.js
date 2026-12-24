/* 全站脚本：年份、导航高亮、外链处理、主题切换、滚动显现、
   阅读进度、页头状态。零依赖、无构建。 */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 0. 小工具 ---------- */

  function rafThrottle(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        fn();
      });
    };
  }

  /* ---------- 1. 页脚年份 ---------- */

  var yearEls = document.querySelectorAll("[data-year]");
  var year = String(new Date().getFullYear());
  for (var i = 0; i < yearEls.length; i++) yearEls[i].textContent = year;

  /* ---------- 2. 当前页导航高亮（HTML 未写 aria-current 时的兜底） ---------- */

  var path = location.pathname.replace(/index\.html$/, "");
  if (path === "") path = "/";
  var links = document.querySelectorAll(".nav a[href]");
  for (var j = 0; j < links.length; j++) {
    var link = links[j];
    if (link.hasAttribute("aria-current")) continue;
    var href = link.getAttribute("href");
    if (!href || href.charAt(0) === "#" || /^https?:/i.test(href)) continue;
    var target = href.replace(/index\.html$/, "");
    var isHome = target === "../" || target === "./" || target === "/";
    var active = isHome
      ? path === "/" || path === "/index.html"
      : path.indexOf(target.replace(/^\.\.\//, "/")) !== -1;
    if (active) link.setAttribute("aria-current", "page");
  }

  /* 文章页归到「文章」导航项 */
  if (path.indexOf("/posts/") === 0) {
    for (var m = 0; m < links.length; m++) {
      var h = links[m].getAttribute("href") || "";
      if (h.indexOf("blog.html") !== -1 && !links[m].hasAttribute("aria-current")) {
        links[m].setAttribute("aria-current", "page");
      }
    }
  }

  /* ---------- 3. 站外链接新窗口打开 ---------- */

  var anchors = document.querySelectorAll("a[href^='http']");
  for (var k = 0; k < anchors.length; k++) {
    var a = anchors[k];
    if (a.hostname && a.hostname !== location.hostname) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
  }

  /* ---------- 4. 主题切换 ---------- */

  var toggle = document.querySelector("[data-theme-toggle]");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);

    /* 让浏览器地址栏/状态栏的颜色跟着手动切换走 */
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) {
      metas[i].parentNode.removeChild(metas[i]);
    }
    var meta = document.createElement("meta");
    meta.name = "theme-color";
    meta.content = theme === "dark" ? "#131411" : "#f7f3ec";
    document.head.appendChild(meta);

    if (toggle) {
      toggle.setAttribute(
        "aria-label",
        theme === "dark" ? "切换到浅色外观" : "切换到深色外观"
      );
    }
  }

  if (toggle) {
    applyTheme(root.getAttribute("data-theme") || "light");
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem("theme", next);
      } catch (e) {
        /* 忽略存储失败 */
      }
    });
  }

  /* 用户没手动选过时，跟随系统切换 */
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onSystemChange = function (e) {
      var saved = null;
      try {
        saved = localStorage.getItem("theme");
      } catch (err) {
        /* ignore */
      }
      if (saved !== "dark" && saved !== "light") {
        applyTheme(e.matches ? "dark" : "light");
      }
    };
    if (mq.addEventListener) mq.addEventListener("change", onSystemChange);
    else if (mq.addListener) mq.addListener(onSystemChange);
  }

  /* ---------- 5. 页头在滚动后出现细线 ---------- */

  var header = document.querySelector(".site-header");

  function updateHeader() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  /* ---------- 6. 滚动显现 ---------- */

  var io = null;

  if (!reduceMotion && "IntersectionObserver" in window) {
    io = new IntersectionObserver(
      function (entries) {
        for (var n = 0; n < entries.length; n++) {
          if (entries[n].isIntersecting) {
            entries[n].target.classList.add("is-visible");
            io.unobserve(entries[n].target);
          }
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
    );

    var groups = [
      [".wrap > h1", false],
      [".wrap > .lead", false],
      [".section-head", false],
      [".section > p", false],
      [".section > .hero-actions", false],
      [".grid .card", true],
      [".section > .card", false],
      [".post-list li", true],
      [".post-header", false],
      [".post-body", false],
      [".post-footer", false],
      [".center-page > div", false]
    ];

    for (var g = 0; g < groups.length; g++) {
      var selector = groups[g][0];
      var stagger = groups[g][1];
      var els = document.querySelectorAll(selector);
      for (var e = 0; e < els.length; e++) {
        var el = els[e];
        el.classList.add("reveal");
        if (stagger) {
          var idx = 0;
          var sib = el.parentNode ? el.parentNode.firstElementChild : null;
          while (sib && sib !== el) {
            if (sib.matches && sib.matches(selector)) idx++;
            sib = sib.nextElementSibling;
          }
          el.style.setProperty("--d", Math.min(idx, 6) * 70 + "ms");
        }
        io.observe(el);
      }
    }
  }

  /* ---------- 7. 文章阅读进度条 ---------- */

  if (document.querySelector(".post-body")) {
    var bar = document.createElement("div");
    bar.className = "read-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    var updateBar = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      bar.style.transform = "scaleX(" + p + ")";
    };

    var onScroll = rafThrottle(function () {
      updateHeader();
      updateBar();
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", rafThrottle(updateBar));
    updateBar();
  } else {
    window.addEventListener(
      "scroll",
      rafThrottle(updateHeader),
      { passive: true }
    );
  }

  updateHeader();
})();

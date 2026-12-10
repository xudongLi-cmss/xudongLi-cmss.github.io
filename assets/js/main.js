/* 全站脚本：年份、导航高亮、外链处理。无任何依赖。 */
(function () {
  "use strict";

  // 1. 页脚年份
  var yearEls = document.querySelectorAll("[data-year]");
  var year = String(new Date().getFullYear());
  for (var i = 0; i < yearEls.length; i++) yearEls[i].textContent = year;

  // 2. 当前页导航高亮（HTML 里没写 aria-current 时的兜底）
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

  // 3. 站外链接新窗口打开 + 安全属性
  var anchors = document.querySelectorAll("a[href^='http']");
  for (var k = 0; k < anchors.length; k++) {
    var a = anchors[k];
    if (a.hostname && a.hostname !== location.hostname) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
  }
})();

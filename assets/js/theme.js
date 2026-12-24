/* 尽早执行（放在 <head> 里，阻塞加载）：在首次绘制前决定浅色/深色，
   避免页面闪烁。主色值请见 assets/css/style.css 的 :root。 */
(function () {
  var root = document.documentElement;
  root.classList.add("js");

  var saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (e) {
    /* 隐私模式下 localStorage 不可用，忽略 */
  }

  var prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  root.setAttribute(
    "data-theme",
    saved === "dark" || saved === "light" ? saved : prefersDark ? "dark" : "light"
  );
})();

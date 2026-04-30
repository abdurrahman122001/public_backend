/*
 * Chatbot widget embed script
 *
 * İstifadə (müştəri saytında):
 *   <script>
 *     window.ChatbotConfig = { apiKey: "site_abcdef", apiUrl: "https://your-chatbot.com" };
 *   </script>
 *   <script src="https://your-chatbot.com/widget-embed.js" async></script>
 *
 * Bu script iframe-lə widget-i hər hansı sayta embed edir.
 * Shadow DOM / CSS izolyasiya iframe ilə avtomatik təmin olunur.
 */
(function () {
  "use strict";
  if (window.__ChatbotWidgetLoaded) return;
  window.__ChatbotWidgetLoaded = true;

  var cfg = window.ChatbotConfig || {};
  var apiKey = cfg.apiKey;
  if (!apiKey) {
    console.warn("[Chatbot] window.ChatbotConfig.apiKey təyin edilməyib.");
    return;
  }
  var apiUrl = (cfg.apiUrl || "").replace(/\/$/, "");

  // Detect the origin of this script (where widget-embed.js is hosted)
  var scriptOrigin = "";
  var scripts = document.getElementsByTagName("script");
  for (var i = 0; i < scripts.length; i++) {
    var src = scripts[i].src || "";
    if (src.indexOf("widget-embed.js") !== -1) {
      scriptOrigin = new URL(src).origin;
      break;
    }
  }

  // If no apiUrl configured, fall back to script origin
  if (!apiUrl) apiUrl = scriptOrigin || window.location.origin;

  // embed.html is ALWAYS loaded from the script's own origin (scriptOrigin)
  // so it works cross-origin. apiUrl is passed as a param for API calls inside.
  var embedHost = scriptOrigin || window.location.origin;
  var embedSrc = embedHost + "/embed.html?apiKey=" + encodeURIComponent(apiKey) + "&apiUrl=" + encodeURIComponent(apiUrl);
  if (cfg.title) embedSrc += "&title=" + encodeURIComponent(cfg.title);
  if (cfg.subtitle) embedSrc += "&subtitle=" + encodeURIComponent(cfg.subtitle);

  function mount() {
    if (document.getElementById("__chatbot-widget-iframe")) return;
    var iframe = document.createElement("iframe");
    iframe.id = "__chatbot-widget-iframe";
    iframe.src = embedSrc;
    iframe.title = "Support chat";
    iframe.setAttribute("allow", "clipboard-write; microphone");
    iframe.style.cssText = [
      "position:fixed",
      "bottom:0",
      "right:0",
      "width:450px",
      "height:750px",
      "border:0",
      "z-index:2147483647",
      "background:none",
      "pointer-events:none", // Start non-blocking
      "overflow:hidden",
    ].join(";") + ";";
    iframe.setAttribute("allowtransparency", "true");

    var isOpen = false;
    window.addEventListener("message", function (event) {
      if (event.origin !== embedHost) return;
      if (event.data && event.data.type === "chatbot-state") {
        isOpen = !!event.data.isOpen;
      }
    });

    // Toggle pointer-events based on mouse/touch position to prevent blocking
    function updatePointerEvents(e) {
      var x = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      var y = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
      
      var w = window.innerWidth;
      var h = window.innerHeight;
      var isMobile = w < 600;

      var hitW = isOpen ? (isMobile ? w : 450) : 110;
      var hitH = isOpen ? (isMobile ? h : 750) : 110;

      var isOver = x > w - hitW && y > h - hitH;
      iframe.style.pointerEvents = isOver ? "auto" : "none";
    }

    document.addEventListener("mousemove", updatePointerEvents);
    document.addEventListener("touchstart", updatePointerEvents, { passive: true });

    document.body.appendChild(iframe);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();

(function () {
  var script = document.currentScript;
  if (!script) return;
  var type = script.getAttribute("data-type") || "link-preview";
  var apiKey = script.getAttribute("data-api-key") || "";
  var url = script.getAttribute("data-url") || "";
  var base = script.src.replace(/\/widget\.js.*$/, "");
  if (type === "link-preview" && url) {
    var iframe = document.createElement("iframe");
    iframe.src =
      base +
      "/embed/link-preview?url=" +
      encodeURIComponent(url) +
      (apiKey ? "&apiKey=" + encodeURIComponent(apiKey) : "");
    iframe.style.width = "100%";
    iframe.style.maxWidth = "420px";
    iframe.style.height = "280px";
    iframe.style.border = "0";
    iframe.loading = "lazy";
    script.parentNode.insertBefore(iframe, script.nextSibling);
  }
})();

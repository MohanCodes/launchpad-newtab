const q = "?";
if (location.search !== q && !location.href.includes(q)) {
  location.search = q;
} else {
  history.replaceState(null, "", location.pathname);
  document.getElementById("myInput").focus();
}

/* Runs before the page is drawn, so the saved theme never flashes and nothing hidden is shown twice. */
(function () {
  var root = document.documentElement;
  var theme = 'dark';
  try {
    if (localStorage.getItem('nadobro-theme') === 'light') theme = 'light';
  } catch (_) {
    /* storage is off: keep the dark theme */
  }
  root.dataset.theme = theme;
  if (theme === 'light') document.querySelector('meta[name="theme-color"]').content = '#fafafa';
  root.classList.add('js');
  // if the main script or the styles never arrive, show everything that was waiting for them
  setTimeout(function () {
    if (!root.classList.contains('up')) root.classList.remove('js');
  }, 4000);
})();

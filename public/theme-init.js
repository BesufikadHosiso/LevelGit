(function () {
  try {
    var isLanding = window.location.pathname === '/';
    var stored = window.localStorage.getItem('levelgit-theme');
    var systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var theme = isLanding
      ? (systemDark ? 'dark' : 'light')
      : stored === 'light' || stored === 'dark'
        ? stored
        : systemDark
          ? 'dark'
          : 'light';
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch {
    document.documentElement.dataset.theme = 'light';
    document.documentElement.style.colorScheme = 'light';
  }
})();

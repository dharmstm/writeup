// Apply the saved palette before the first paint.
try {
  if (localStorage.getItem('dharmstm:theme') === 'light') {
    document.documentElement.dataset.theme = 'light';
    document.querySelector('meta[name=theme-color]').content = '#f7fafc';
  }
} catch {
  /* Storage may be disabled. */
}

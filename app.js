function compareBuild(installed, release) {
  if (!/^[1-9]\d*$/.test(installed)) return null;
  const build = Number(installed);
  return Number.isSafeInteger(build) ? build - release.build : null;
}
async function loadRelease() {
  const button = document.getElementById('download');
  const detail = document.getElementById('download-detail');
  const banner = document.getElementById('version-check');
  try {
    const response = await fetch('latest.json', {cache:'no-store', credentials:'same-origin'});
    if (!response.ok) throw new Error('Release unavailable');
    const release = await response.json();
    const url = new URL(release.downloadURL);
    if (release.bundleIdentifier !== 'studio.poston.mac' || !Number.isSafeInteger(release.build) || release.build < 1 || !Number.isSafeInteger(release.size) || release.size < 1 || !/^[a-f0-9]{64}$/.test(release.sha256) || url.origin !== 'https://leolunelove.github.io' || !url.pathname.startsWith('/poston/releases/') || !url.pathname.endsWith('.zip')) throw new Error('Invalid release');
    button.href = url.href;
    button.removeAttribute('aria-disabled');
    document.querySelectorAll('[data-version]').forEach(el => el.textContent = 'Version ' + release.version);
    const published = document.getElementById('published');
    published.dateTime = release.published;
    published.textContent = new Date(release.published + 'T12:00:00Z').toLocaleDateString('en-GB', {day:'numeric',month:'long',year:'numeric'});
    detail.textContent = (release.size / 1048576).toFixed(1) + ' MB · Universal Mac app';
    document.getElementById('notes').replaceChildren(...release.notes.map(note => {
      const li = document.createElement('li');
      li.textContent = note;
      return li;
    }));
    const copy = document.getElementById('copy-hash');
    copy.disabled = false;
    copy.onclick = async () => {
      const status = document.getElementById('copy-status');
      try {await navigator.clipboard.writeText(release.sha256); status.textContent = 'Checksum copied';}
      catch {status.textContent = release.sha256; status.style.overflowWrap = 'anywhere';}
    };
    const params = new URLSearchParams(location.search);
    if (params.has('installed') || params.has('build')) {
      const difference = compareBuild(params.get('build') || '',release);
      const version = params.get('installed') || '';
      banner.hidden = false;
      if (!/^\d+(\.\d+){1,3}$/.test(version) || difference === null) banner.textContent = 'We couldn’t read your installed version. The latest release is poston ' + release.version + '.';
      else if (difference < 0) banner.textContent = 'An update is ready. This Mac has poston ' + version + '. Download version ' + release.version + ' below.';
      else if (difference === 0) banner.textContent = 'You’re up to date. This Mac has the latest published poston build, version ' + release.version + '.';
      else banner.textContent = 'This Mac has a newer build than the published release. You can keep using your installed version.';
    }
  } catch {
    button.setAttribute('aria-disabled','true');
    detail.textContent = 'Release details couldn’t load. Refresh this page to try again.';
    banner.hidden = false;
    banner.textContent = 'We couldn’t check for a release. Please refresh the page.';
  }
}
if (typeof document !== 'undefined') loadRelease();
if (typeof module !== 'undefined') module.exports = {compareBuild};

if (typeof document !== 'undefined') {
  const appearance = document.getElementById('appearance');
  const preview = document.getElementById('dark-preview');
  function renderAppearance() {
    const theme = document.documentElement.dataset.theme;
    appearance.value = theme;
    preview.media = theme === 'dark' ? 'all' : theme === 'light' ? 'not all' : '(prefers-color-scheme: dark)';
  }
  renderAppearance();
  appearance.addEventListener('change', () => {
    document.documentElement.dataset.theme = appearance.value;
    try { localStorage.setItem('poston-appearance',appearance.value); } catch {}
    renderAppearance();
  });
}

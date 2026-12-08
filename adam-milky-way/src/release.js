export const releaseVersion = '48';

// The sealed terminal payload is not edited or re-encrypted during a UI release.
// Only version the two local, reviewed entry assets when that payload is opened.
export function bustTerminalAssets(html, version = releaseVersion) {
  if (!/^\d{1,8}$/.test(version)) throw new Error('invalid release version');
  return html.replace(/(<script\b[^>]*?\ssrc\s*=\s*|<link\b[^>]*?\shref\s*=\s*)(["'])((?:\.\/)?src\/observatory\.(?:js|css))(?:\?v=\d+)?\2/gi,
    (_, attribute, quote, path) => attribute + quote + path + '?v=' + version + quote);
}

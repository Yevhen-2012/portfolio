import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const template = (await readFile(join(root, 'templates/site-footer.html'), 'utf8')).trimEnd();

export function renderFooter(homeUrl, theme = 'dark') {
  if (!['dark', 'light'].includes(theme)) throw new Error(`Unknown footer theme: ${theme}`);
  return template.replaceAll('{{homeUrl}}', homeUrl)
    .replace('class="site-footer"', `class="site-footer${theme === 'light' ? ' site-footer-light' : ''}"`);
}

export async function syncRootFooters(directory) {
  for (const file of ['index.html', 'projects.html', '404.html']) {
    const target = join(directory, file);
    const html = await readFile(target, 'utf8');
    const homeUrl = file === 'index.html' ? '#top' : file === '404.html' ? '/portfolio/index.html' : 'index.html';
    const pattern = /<footer\b[^>]*>[\s\S]*?<\/footer>/g;
    if ((html.match(pattern) ?? []).length !== 1) throw new Error(`${file}: expected exactly one footer`);
    const theme = file === 'index.html' ? 'dark' : 'light';
    await writeFile(target, html.replace(pattern, renderFooter(homeUrl, theme)));
  }
}

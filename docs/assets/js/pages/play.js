import { h, icon } from '../core/dom.js';
import { t, L, tx } from '../core/i18n.js';
import { BASE, url, workUrl } from '../core/base.js';
import { getCatalog, waitForData } from '../data/catalog.js';
import { resolveExperience } from '../data/media.js';
import { coverNode } from '../components/cards.js';
import { initTheme, cycleTheme } from '../features/theme.js';
import { brandMark } from '../core/icons.js';
import { recordVisit } from '../features/favorites.js';

function spinner() { return h('span', { class: 'spinner', 'aria-hidden': 'true' }, icon('loader', 26)); }

function loaderNode(work, exp) {
  const loader = h('div', { class: 'theater-loader', role: 'status' }, spinner(), h('strong', {}, t('loadingDemo')), h('span', {}, t('loadingDemoHint')), exp.launchUrl ? h('a', { class: 'btn btn-ghost btn-sm', href: exp.launchUrl, target: '_blank', rel: 'noopener noreferrer' }, icon('external', 14), t('openInNewTab')) : null);
  return loader;
}

function watchLoader(iframe, loader, stage) {
  let settled = false;
  const done = () => { if (settled) return; settled = true; loader.classList.add('is-done'); setTimeout(() => loader.remove(), 300); stage.classList.add('is-ready'); };
  iframe.addEventListener('load', done, { once: true });
  const timer = setTimeout(() => { if (!settled) { loader.classList.add('is-slow'); const note = loader.querySelector('[data-slow-note]') || h('span', { class: 'loader-slow', 'data-slow-note': '' }, t('slowDemo')); loader.appendChild(note); } }, 12000);
  return () => clearTimeout(timer);
}

function buildHosted(work, exp) {
  const stage = h('div', { class: 'theater-stage' });
  const loader = loaderNode(work, exp);
  const iframe = h('iframe', { class: 'theater-frame', src: exp.embedUrl, title: L(work, 'title'), sandbox: 'allow-scripts allow-forms allow-pointer-lock allow-modals allow-popups', referrerpolicy: 'no-referrer', allow: 'fullscreen; autoplay' });
  stage.append(loader, iframe);
  watchLoader(iframe, loader, stage);
  return { stage, isFrame: true, openUrl: exp.launchUrl };
}

function buildFacade(work, exp) {
  const stage = h('div', { class: 'theater-stage is-facade' });
  let loaded = false;
  const facade = h('div', { class: 'facade' }, coverNode(work, { eager: true }),
    h('div', { class: 'facade-body' }, h('p', { class: 'eyebrow' }, tx('视频演示', 'VIDEO SHOWCASE')), h('h2', { class: 'panel-title' }, L(work, 'title')), h('p', { class: 'panel-copy' }, t('videoFacadeNote'))),
    h('button', { class: 'facade-play', type: 'button', 'aria-label': t('clickToPlay') }, icon('play', 28), h('span', {}, t('clickToPlay')))
  );
  stage.appendChild(facade);
  facade.addEventListener('click', () => {
    if (loaded) return; loaded = true;
    const loader = loaderNode(work, exp);
    const iframe = h('iframe', { class: 'theater-frame', src: exp.embedUrl, title: L(work, 'title'), allow: 'autoplay; fullscreen; encrypted-media; picture-in-picture', allowfullscreen: '', referrerpolicy: 'strict-origin-when-cross-origin', sandbox: 'allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox' });
    facade.replaceWith(loader); loader.after(iframe);
    watchLoader(iframe, loader, stage);
    stage.classList.add('is-ready');
  });
  return { stage, isFrame: false, openUrl: exp.launchUrl };
}

function buildLaunch(work, exp) {
  const stage = h('div', { class: 'theater-stage is-launch' },
    h('div', { class: 'launch-card' },
      h('div', { class: 'launch-icon' }, icon(exp.kind === 'video' ? 'video' : 'external', 34)),
      h('h2', {}, exp.kind === 'video' ? t('platformNoEmbed') : t('externalLaunchTitle')),
      h('p', {}, exp.kind === 'video' ? t('externalLaunchBody') : t('externalLaunchBody')),
      exp.launchUrl ? h('a', { class: 'btn btn-primary btn-lg', href: exp.launchUrl, target: '_blank', rel: 'noopener noreferrer' }, icon('arrow-up-right', 18), t('openOriginal')) : h('p', { class: 'muted' }, t('noExperience')),
      h('a', { class: 'text-link', href: workUrl(work.id) }, icon('arrow-left', 14), t('backToWork'))
    )
  );
  return { stage, isFrame: false, openUrl: exp.launchUrl };
}

async function main() {
  initTheme();
  document.body.classList.add('theater-page');
  await waitForData();
  const catalog = getCatalog();
  const id = new URLSearchParams(location.search).get('id') || '';
  const work = catalog.works.find(w => w.id === id);
  const root = document.getElementById('main') || document.body;
  if (!work) {
    root.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('notFoundTitle')), h('p', {}, t('notFoundBody')), h('a', { class: 'btn btn-primary', href: url('works.html') }, t('works'))));
    return;
  }
  recordVisit(work.id);
  const exp = resolveExperience(work, BASE);
  document.title = L(work, 'title') + ' — ' + t('theaterTitle') + ' · ModelAtlas';

  let built;
  if (exp.kind === 'hosted' && exp.embedUrl) built = buildHosted(work, exp);
  else if ((exp.kind === 'video' || exp.kind === 'embed') && exp.embeddable && exp.embedUrl) built = buildFacade(work, exp);
  else built = buildLaunch(work, exp);

  const back = h('a', { class: 'theater-back', href: workUrl(work.id) }, icon('arrow-left', 16), h('span', {}, t('backToWork')));
  const brand = h('a', { class: 'brand brand-sm', href: url('index.html'), 'aria-label': 'ModelAtlas' }, brandMark(24));
  const titleEl = h('div', { class: 'theater-title' }, h('strong', {}, L(work, 'title')), h('small', {}, work.author ? L(work.author, 'name') : ''));
  const actions = h('div', { class: 'theater-actions' });
  if (built.openUrl) actions.appendChild(h('a', { class: 'btn btn-ghost btn-sm', href: built.openUrl, target: '_blank', rel: 'noopener noreferrer' }, icon('external', 15), h('span', {}, t('openNewTab'))));
  if (built.isFrame) {
    const fsBtn = h('button', { class: 'btn btn-ghost btn-sm', type: 'button' }, icon('maximize', 15), h('span', {}, t('fullscreen')));
    fsBtn.addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await built.stage.requestFullscreen(); } catch { /* ignore */ } });
    document.addEventListener('fullscreenchange', () => { fsBtn.replaceChildren(icon(document.fullscreenElement ? 'minimize' : 'maximize', 15), h('span', {}, document.fullscreenElement ? t('exitFullscreen') : t('fullscreen'))); });
    actions.appendChild(fsBtn);
  }
  actions.appendChild(h('button', { class: 'icon-btn', type: 'button', 'aria-label': t('theme'), onclick: cycleTheme }, icon('sun', 17)));

  const topbar = h('header', { class: 'theater-top' }, h('div', { class: 'theater-top-left' }, brand, back), titleEl, actions);
  const shell = h('div', { class: 'theater-shell' }, topbar, built.stage, h('footer', { class: 'theater-foot' }, h('span', {}, t('sandboxNote')), exp.kind === 'hosted' ? h('span', {}, tx('站内静态 Demo · 在沙箱中运行', 'Static demo hosted here · runs in a sandbox')) : h('span', {}, t('videoFacadeNote'))));
  root.replaceChildren(shell);
}

main().catch(error => { console.error(error); const root = document.getElementById('main') || document.body; root.replaceChildren(h('div', { class: 'container page-error' }, h('h1', {}, t('errorTitle')), h('p', {}, t('errorBody')))); });

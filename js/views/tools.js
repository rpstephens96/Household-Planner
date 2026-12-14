'use strict';
/* ---------- 6.7 OTHER TOOLS ---------- */
function renderTools() {
  const list = SECTIONS.filter(x => inTools(x.id));
  return `
  <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
    <p class="text-sm text-slate-500">Occasional sections, kept out of the main menu.</p>
    <a href="#/settings" class="inline-flex items-center gap-1 text-sm text-teal-700 hover:underline">${icon('settings-2')}Choose what goes here</a>
  </div>
  ${list.length ? `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
    ${list.map(t => `<div class="${CARD} p-5 hover:border-teal-300 transition flex flex-col gap-3 relative">
      <div class="flex items-center gap-3"><span class="w-11 h-11 rounded-xl ${t.tone} flex items-center justify-center shrink-0">${icon(t.icon, 'w-5 h-5')}</span>
        <h3 class="font-semibold text-slate-900"><a href="#/${t.id}" class="after:absolute after:inset-0">${t.title}</a></h3></div>
      <p class="text-sm text-slate-500">${t.desc}</p>
      <div class="flex items-center justify-between gap-2 mt-auto">
        <p class="text-xs font-medium text-teal-700">${esc(t.status())}</p>
        <button type="button" data-action="menu-place" data-id="${t.id}" data-val="main" class="relative z-10 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-teal-700">${icon('arrow-up-left', 'w-3.5 h-3.5')}Main menu</button>
      </div></div>`).join('')}
  </div>`
  : `<div class="${CARD}">${emptyBox('layout-grid', 'Nothing here right now', 'Every section is in the main menu. Move ones you rarely use here from Settings → Menu layout.', `<a href="#/settings" class="${BTN_SOFT}">${icon('settings-2')}Menu layout</a>`)}</div>`}`;
}

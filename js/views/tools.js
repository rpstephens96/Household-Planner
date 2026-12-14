'use strict';
/* ---------- 6.7 OTHER TOOLS (shown as "More" on the phone bar) ---------- */
function sectionCard(t, moveBtn) {
  return `<div class="${CARD} p-5 hover:border-teal-300 transition flex flex-col gap-3 relative">
    <div class="flex items-center gap-3"><span class="w-11 h-11 rounded-xl ${t.tone} flex items-center justify-center shrink-0">${icon(t.icon, 'w-5 h-5')}</span>
      <h3 class="font-semibold text-slate-900"><a href="#/${t.id}" class="after:absolute after:inset-0">${t.title}</a></h3></div>
    <p class="text-sm text-slate-500">${t.desc}</p>
    <div class="flex items-center justify-between gap-2 mt-auto">
      <p class="text-xs font-medium text-teal-700">${esc(t.status())}</p>
      ${moveBtn ? `<button type="button" data-action="menu-place" data-id="${t.id}" data-val="main" class="relative z-10 inline-flex items-center gap-1 text-xs text-slate-500 hover:text-teal-700">${icon('arrow-up-left', 'w-3.5 h-3.5')}Main menu</button>` : ''}
    </div></div>`;
}

function renderTools() {
  const tools = orderedSections().filter(x => inTools(x.id)), { overflow } = mainSections();
  const grid = items => `<div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">${items.join('')}</div>`;
  const heading = text => `<h3 class="text-sm font-semibold text-slate-700 mb-3">${text}</h3>`;
  // Phones only: main-menu sections that didn't fit on the bottom bar (on desktop they're in the sidebar).
  const more = overflow.length ? `<section class="md:hidden mb-6">
      ${heading('Main menu')}${grid(overflow.map(t => sectionCard(t, false)))}
      <p class="text-xs text-slate-500 mt-2">Only ${PHONE_BAR_SLOTS} sections fit on the phone's bottom bar – reorder them in <a href="#/settings" class="text-teal-700 hover:underline">Settings</a>.</p>
    </section>` : '';
  const empty = `<div class="${CARD} ${overflow.length ? 'hidden md:block' : ''}">${emptyBox('layout-grid', 'Nothing in Other tools', 'Every section is in the main menu. Move ones you rarely use here from Settings → Menu layout.', `<a href="#/settings" class="${BTN_SOFT}">${icon('settings-2')}Menu layout</a>`)}</div>`;
  return `
  ${more}
  <section>
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      ${overflow.length && tools.length ? `<h3 class="text-sm font-semibold text-slate-700 md:hidden">Other tools</h3>` : ''}
      <p class="text-sm text-slate-500 ${overflow.length ? 'hidden md:block' : ''}">Occasional sections, kept out of the main menu.</p>
      <a href="#/settings" class="inline-flex items-center gap-1 text-sm text-teal-700 hover:underline">${icon('settings-2')}Choose what goes here</a>
    </div>
    ${tools.length ? grid(tools.map(t => sectionCard(t, true))) : empty}
  </section>`;
}

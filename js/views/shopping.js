'use strict';
/* ---------- 6.9 SHOPPING LIST ---------- */
function renderShopping() {
  const all = state.shopping.items, open = all.filter(i => !i.done), done = all.filter(i => i.done);
  const isFood = i => !!shopCat(i.cat).food;
  const filters = { all: () => true, food: isFood, other: i => !isFood(i) };
  const shown = open.filter(filters[ui.shopFilter] || filters.all);
  const again = shopBuyAgain();

  return `
  <form data-form="shop-add" class="${CARD} p-3 md:p-4 mb-4">
    <div class="flex gap-2">
      <input name="name" required autocomplete="off" list="shop-suggest" enterkeyhint="done" placeholder="Add an item… e.g. 2 milk" class="${INPUT} flex-1" data-focus-key="shop-add">
      <button type="submit" class="${BTN_PRIMARY} shrink-0">${icon('plus')}<span class="hidden sm:inline">Add</span></button>
    </div>
    <div class="mt-2">${sel('cat', [['auto', 'Category: automatic'], ...shopCats().map(c => [c.id, c.label])], 'auto').replace(INPUT, INPUT + ' !py-2')}</div>
    <datalist id="shop-suggest">${Object.values(state.shopping.history).map(h => `<option value="${esc(h.name)}">`).join('')}</datalist>
  </form>

  ${again.length ? `<div class="mb-4">
    <p class="text-xs font-medium text-slate-500 mb-2">Buy again</p>
    <div class="flex gap-2 overflow-x-auto no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 md:flex-wrap">
      ${again.map(([k, h]) => `<button type="button" data-action="shop-again" data-val="${esc(k)}" class="shrink-0 ${BTN_GHOST} !rounded-full !py-1.5 !text-xs">${icon('plus', 'w-3.5 h-3.5 text-teal-600')}${esc(h.name)}</button>`).join('')}
    </div></div>` : ''}

  <div class="flex flex-wrap items-center gap-2 mb-4">
    <div class="flex-1 min-w-0">${filterPills([['all', 'All', open.length], ['food', 'Food', open.filter(isFood).length], ['other', 'Other things', open.filter(i => !isFood(i)).length]], ui.shopFilter, 'shop-filter')}</div>
    <div class="flex gap-2 shrink-0">
      ${open.length ? `<button type="button" data-action="shop-share" class="${BTN_GHOST} !py-1.5 !text-xs">${icon('share-2', 'w-3.5 h-3.5')}Share</button>` : ''}
      <button type="button" data-action="shop-cats" class="${BTN_GHOST} !py-1.5 !text-xs">${icon('tags', 'w-3.5 h-3.5')}Categories</button>
    </div>
  </div>

  <section class="${CARD} px-3 md:px-4 py-2">
    ${shown.length ? shopCats().map(c => {
      const group = shown.filter(i => shopCat(i.cat).id === c.id);
      return group.length ? `<div class="py-2">
        <h3 class="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500 px-2 mb-1">${icon(c.icon, 'w-4 h-4 text-orange-500')}${esc(c.label)}<span class="font-normal text-slate-400">${group.length}</span></h3>
        <ul>${group.map(shopRow).join('')}</ul></div>` : '';
    }).join('')
    : emptyBox('shopping-cart', open.length ? 'Nothing in this filter' : 'Your list is empty', open.length ? 'Try another filter.' : 'Add things as you run out – they’ll sync to both phones.')}
  </section>

  ${done.length ? `<section class="${CARD} px-3 md:px-4 py-2 mt-4">
    <div class="flex items-center justify-between px-2 py-2">
      <h3 class="flex items-center gap-2 text-sm font-semibold text-slate-700">${icon('shopping-basket', 'w-4 h-4 text-teal-600')}In the trolley<span class="font-normal text-slate-400">${done.length}</span></h3>
      <button type="button" data-action="shop-clear-done" class="text-sm text-slate-500 hover:text-rose-600">Clear bought</button>
    </div>
    <ul>${done.map(shopRow).join('')}</ul>
  </section>` : ''}`;
}

function shopRow(i) {
  return `<li class="flex items-center gap-1">
    <button type="button" data-action="shop-toggle" data-id="${i.id}" aria-pressed="${i.done}" class="flex-1 min-w-0 flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-slate-50 text-left">
      <span class="w-6 h-6 shrink-0 rounded-full border-2 flex items-center justify-center transition ${i.done ? 'bg-teal-500 border-teal-500 text-white' : 'border-slate-300 text-transparent'}">${icon('check', 'w-3.5 h-3.5')}</span>
      <span class="min-w-0">
        <span class="text-sm ${i.done ? 'line-through text-slate-400' : 'text-slate-800 font-medium'} break-words">${esc(i.name)}</span>
        ${i.qty ? `<span class="ml-1 inline-block rounded-md bg-slate-100 px-1.5 text-xs ${i.done ? 'text-slate-400' : 'text-slate-600'}">${/^\d+$/.test(i.qty) ? '×' : ''}${esc(i.qty)}</span>` : ''}
        ${i.note ? `<span class="block text-xs text-slate-500 break-words">${esc(i.note)}</span>` : ''}
      </span>
    </button>
    <button type="button" data-action="shop-edit" data-id="${i.id}" class="${ICON_BTN}" aria-label="Edit ${esc(i.name)}">${icon('pencil')}</button>
    <button type="button" data-action="shop-delete" data-id="${i.id}" class="${ICON_BTN} hover:!text-rose-600" aria-label="Remove ${esc(i.name)}">${icon('x')}</button>
  </li>`;
}

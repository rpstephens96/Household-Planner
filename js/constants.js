'use strict';
/* =========================== 1. CONSTANTS =========================== */
const CFG = window.HOMEHUB_CONFIG || {};
const ALLOWED_EMAILS = (CFG.allowedEmails || []).map(e => String(e).trim().toLowerCase());
const HOUSEHOLD_ID_RE = /^[A-Za-z0-9_-]{6,64}$/;
const STORE_KEY  = 'homehub.data.v1';
const CLIENT_KEY = 'homehub.clientId';
const CLIENT_ID  = localStorage.getItem(CLIENT_KEY) || (() => {
  const id = 'c_' + Math.random().toString(36).slice(2, 10);
  localStorage.setItem(CLIENT_KEY, id);
  return id;
})();

const TITLES = { dashboard: 'Home', tasks: 'Tasks & Checklists', shopping: 'Shopping list', birthdays: 'Birthdays', christmas: 'Christmas Planner', vault: 'Household Vault', settings: 'Settings', tools: 'Other tools', finance: 'Finance planner' };

const PRIORITIES = {
  high:   { label: 'High',   cls: 'bg-rose-50 text-rose-700 ring-rose-200',    rank: 0 },
  medium: { label: 'Medium', cls: 'bg-amber-50 text-amber-700 ring-amber-200', rank: 1 },
  low:    { label: 'Low',    cls: 'bg-sky-50 text-sky-700 ring-sky-200',       rank: 2 }
};
const TASK_CATS = { general: 'General', household: 'Household', errands: 'Errands' };

const GIFT_STATUS = [
  { id: 'idea',    label: 'Idea only',       icon: 'lightbulb' },
  { id: 'ordered', label: 'Ordered',         icon: 'package' },
  { id: 'ready',   label: 'Wrapped / Ready', icon: 'gift' }
];

const XMAS_STATUS = [
  { id: 'notstarted', label: 'Not started', cls: 'bg-slate-100 text-slate-600 ring-slate-200' },
  { id: 'idea',       label: 'Idea',        cls: 'bg-sky-50 text-sky-700 ring-sky-200' },
  { id: 'purchased',  label: 'Purchased',   cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
  { id: 'delivered',  label: 'Delivered',   cls: 'bg-violet-50 text-violet-700 ring-violet-200' },
  { id: 'wrapped',    label: 'Wrapped',     cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' }
];
const XMAS_IDX = Object.fromEntries(XMAS_STATUS.map((s, i) => [s.id, i]));
const XMAS_BOUGHT_IDX = XMAS_IDX.purchased; // purchased or beyond counts as "spent"

/* ---- Category colours & icons (full Tailwind class names so the CDN generates them) ---- */
const COLOURS = {
  teal:    { bg: 'bg-teal-50',    fg: 'text-teal-600',    dot: 'bg-teal-500' },
  emerald: { bg: 'bg-emerald-50', fg: 'text-emerald-600', dot: 'bg-emerald-500' },
  sky:     { bg: 'bg-sky-50',     fg: 'text-sky-600',     dot: 'bg-sky-500' },
  indigo:  { bg: 'bg-indigo-50',  fg: 'text-indigo-600',  dot: 'bg-indigo-500' },
  violet:  { bg: 'bg-violet-50',  fg: 'text-violet-600',  dot: 'bg-violet-500' },
  fuchsia: { bg: 'bg-fuchsia-50', fg: 'text-fuchsia-600', dot: 'bg-fuchsia-500' },
  rose:    { bg: 'bg-rose-50',    fg: 'text-rose-600',    dot: 'bg-rose-500' },
  orange:  { bg: 'bg-orange-50',  fg: 'text-orange-600',  dot: 'bg-orange-500' },
  amber:   { bg: 'bg-amber-50',   fg: 'text-amber-600',   dot: 'bg-amber-500' },
  lime:    { bg: 'bg-lime-50',    fg: 'text-lime-700',    dot: 'bg-lime-500' },
  cyan:    { bg: 'bg-cyan-50',    fg: 'text-cyan-600',    dot: 'bg-cyan-500' },
  slate:   { bg: 'bg-slate-100',  fg: 'text-slate-600',   dot: 'bg-slate-500' }
};
const CAT_ICONS = ['landmark', 'house', 'car', 'heart-pulse', 'wifi', 'piggy-bank', 'folder', 'zap', 'flame', 'droplets', 'phone', 'tv',
  'shield', 'briefcase', 'graduation-cap', 'plane', 'dog', 'baby', 'stethoscope', 'receipt', 'credit-card', 'wallet', 'file-text', 'key-round',
  'building-2', 'bike', 'gem', 'umbrella', 'wrench', 'sprout', 'laptop', 'gift'];

/* ---- Household Vault categories: these are only the starting set – users can edit them (state.vaultCats) ---- */
const DEFAULT_VAULT_CATS = [
  { id: 'mortgage',    label: 'Mortgages',               icon: 'landmark',    colour: 'indigo' },
  { id: 'home',        label: 'Home Insurance',          icon: 'house',       colour: 'teal' },
  { id: 'car',         label: 'Car Insurance',           icon: 'car',         colour: 'sky' },
  { id: 'life',        label: 'Life / Health Insurance', icon: 'heart-pulse', colour: 'rose' },
  { id: 'utilities',   label: 'Utilities / Broadband',   icon: 'wifi',        colour: 'amber' },
  { id: 'investments', label: 'Investments / Savings',   icon: 'piggy-bank',  colour: 'emerald' },
  { id: 'other',       label: 'Other',                   icon: 'folder',      colour: 'slate' }   // 'other' is permanent (fallback)
];
function vcats() { return (state && Array.isArray(state.vaultCats) && state.vaultCats.length) ? state.vaultCats : DEFAULT_VAULT_CATS; }
/** Category lookup with colour classes; unknown/deleted ids fall back to "Other". */
function vcat(id) {
  const L = vcats();
  const c = L.find(x => x.id === id) || L.find(x => x.id === 'other') || DEFAULT_VAULT_CATS[DEFAULT_VAULT_CATS.length - 1];
  return { ...c, ...(COLOURS[c.colour] || COLOURS.slate) };
}

/* ---- Finance planner ---- */
const FIN_FREQ  = { monthly: 'Monthly', yearly: 'Yearly' };
const FIN_TYPES = { essential: 'Essential', discretionary: 'Discretionary' };
function defaultFinance() {
  return {
    incomeCats: [
      { id: 'salary', label: 'Salary' },
      { id: 'bonus', label: 'Bonus / overtime' },
      { id: 'benefits', label: 'Benefits' },
      { id: 'inc_other', label: 'Other income' }            // permanent fallback
    ],
    outCats: [
      { id: 'housing', label: 'Housing', essential: true },
      { id: 'utilities', label: 'Utilities & broadband', essential: true },
      { id: 'insurance', label: 'Insurance', essential: true },
      { id: 'transport', label: 'Transport', essential: true },
      { id: 'food', label: 'Food & groceries', essential: true },
      { id: 'childcare', label: 'Childcare', essential: true },
      { id: 'debt', label: 'Debt & credit', essential: true },
      { id: 'subscriptions', label: 'Subscriptions', essential: false },
      { id: 'leisure', label: 'Leisure & eating out', essential: false },
      { id: 'gifts', label: 'Gifts & occasions', essential: false },
      { id: 'out_other', label: 'Other', essential: false }   // permanent fallback
    ],
    incomes: [],     // { id, name, amount, frequency: monthly|yearly, categoryId, notes }
    outgoings: [],   // { id, name, amount, frequency, categoryId, type: essential|discretionary, dueDate, notes }
    pots: [],        // { id, name, mode: fixed|percent, value, target, balance, targetDate, notes }
    billsPot: { name: 'Annual bills pot (Monzo)', balance: 0 },
    csvProfiles: {}  // remembered column mappings per CSV layout (no transaction data)
  };
}

/* ---- Movable sections. Each can sit in the main menu or under "Other tools";
        the household's choice is stored in state.menuPlace (see menuPlace() in state.js).
        Add a new section here (and to TITLES / VIEWS). Home and Settings are always in the main menu. ---- */
const SECTIONS = [
  { id: 'tasks', label: 'Tasks', title: 'Tasks & checklists', icon: 'list-checks', tone: 'bg-sky-50 text-sky-600', place: 'main',
    desc: 'Household to-dos, errands and reusable checklists.',
    status: () => { const n = state.tasks.filter(t => !t.done).length; return `${n} open task${n === 1 ? '' : 's'}`; } },
  { id: 'shopping', label: 'Shopping', title: 'Shopping list', icon: 'shopping-cart', tone: 'bg-orange-50 text-orange-600', place: 'main',
    desc: 'Food shop and anything else you need to buy – add things as you run out.',
    status: () => { const n = state.shopping.items.filter(i => !i.done).length; return n ? `${n} item${n === 1 ? '' : 's'} to buy` : 'Nothing on the list'; } },
  { id: 'birthdays', label: 'Birthdays', title: 'Birthdays', icon: 'cake', tone: 'bg-pink-50 text-pink-600', place: 'main',
    desc: 'Birthdays, gift ideas, cards and gift history for the people you buy for.',
    status: () => { const p = state.people.filter(x => x.dob).sort((a, b) => nextBirthday(a).days - nextBirthday(b).days)[0];
      return p ? `Next: ${p.name} in ${nextBirthday(p).days} day${nextBirthday(p).days === 1 ? '' : 's'}` : 'No birthdays added yet'; } },
  { id: 'christmas', label: 'Christmas', title: 'Christmas planner', icon: 'tree-pine', tone: 'bg-emerald-50 text-emerald-600', place: 'main',
    desc: 'Recipients, gift tracking and the Christmas budget.',
    status: () => { const x = xmasStats(); return `${x.days > 0 ? `${x.days} days to go · ` : ''}${x.done} of ${x.total} people sorted`; } },
  { id: 'vault', label: 'Vault', title: 'Household vault', icon: 'shield-check', tone: 'bg-amber-50 text-amber-600', place: 'tools',
    desc: 'Mortgage, insurance, utilities and accounts – where everything lives and when it renews.',
    status: () => { const n = state.vault.length; return `${n} entr${n === 1 ? 'y' : 'ies'}`; } },
  { id: 'finance', label: 'Finance', title: 'Finance planner', icon: 'wallet', tone: 'bg-emerald-50 text-emerald-600', place: 'tools',
    desc: 'Joint take-home budget, regular outgoings, annual bills pot and savings allocation – with a bank CSV regular-payment finder.',
    status: () => { const s = finStats(); return s.income ? `Left to spend: ${money(s.left)} a month` : 'Not set up yet'; } }
];


/* ---- Shopping list categories: the starting set – users can rename, reorder (to match the shop) and add (state.shopCats).
        `food` separates the food shop from other things to buy. ---- */
const DEFAULT_SHOP_CATS = [
  { id: 'fruitveg',   label: 'Fruit & veg',          icon: 'apple',         food: true },
  { id: 'bakery',     label: 'Bakery',               icon: 'croissant',     food: true },
  { id: 'meat',       label: 'Meat & fish',          icon: 'beef',          food: true },
  { id: 'dairy',      label: 'Dairy, eggs & chilled', icon: 'milk',         food: true },
  { id: 'cupboard',   label: 'Food cupboard',        icon: 'wheat',         food: true },
  { id: 'frozen',     label: 'Frozen',               icon: 'snowflake',     food: true },
  { id: 'drinks',     label: 'Drinks',               icon: 'cup-soda',      food: true },
  { id: 'household',  label: 'Household & cleaning', icon: 'spray-can',     food: false },
  { id: 'toiletries', label: 'Health & beauty',      icon: 'bath',          food: false },
  { id: 'other',      label: 'Other',                icon: 'shopping-bag',  food: false }   // 'other' is permanent (fallback)
];
const SHOP_ICONS = ['apple', 'croissant', 'beef', 'fish', 'milk', 'egg', 'wheat', 'snowflake', 'cup-soda', 'wine', 'cookie', 'candy', 'baby', 'dog', 'cat',
  'spray-can', 'bath', 'pill', 'shirt', 'gift', 'pen-line', 'hammer', 'lamp', 'flower', 'shopping-bag'];
/** Words used to guess a category for a new item (whole words, plurals allowed). Longest match wins; "frozen" always wins. */
const SHOP_KEYWORDS = {
  drinks: 'juice|squash|water|coke|cola|lemonade|beer|lager|cider|wine|gin|vodka|whisky|rum|prosecco|tea bags|tea|coffee|hot chocolate',
  household: 'toilet roll|loo roll|kitchen roll|bin bags|bin liners|washing up liquid|dishwasher tablets|laundry|washing powder|detergent|fabric conditioner|bleach|cleaner|sponges|sponge|foil|cling film|baking paper|light bulb|lightbulb|batteries|candles|matches|tissues|kitchen towel',
  toiletries: 'shampoo|conditioner|shower gel|body wash|soap|hand wash|toothpaste|toothbrush|mouthwash|deodorant|razor|razors|paracetamol|ibuprofen|plasters|sun cream|suncream|moisturiser|nappies|baby wipes|wipes|cotton buds|cotton wool|tampons|sanitary towels|vitamins',
  dairy: 'milk|butter|cheese|cheddar|mozzarella|parmesan|yoghurt|yogurt|cream|double cream|single cream|eggs|egg|creme fraiche|custard|margarine|houmous|hummus|coleslaw|quiche',
  meat: 'chicken|beef|mince|pork|lamb|bacon|sausages|sausage|ham|turkey|steak|salmon|cod|haddock|tuna|fish|prawns|gammon|chorizo|salami|pepperoni',
  bakery: 'bread|loaf|rolls|baguette|croissants|croissant|bagels|bagel|wraps|tortillas|pitta|naan|crumpets|muffins|teacakes|cake',
  fruitveg: 'apple|apples|banana|orange|lemon|lime|grapes|strawberries|raspberries|blueberries|berries|pear|peach|plum|melon|mango|pineapple|kiwi|avocado|tomato|potato|sweet potato|onion|red onion|spring onion|garlic|carrot|broccoli|cauliflower|cabbage|lettuce|salad|spinach|kale|cucumber|pepper|mushroom|courgette|aubergine|leek|celery|parsnip|sweetcorn|coriander|parsley|basil|ginger|chilli|squash|butternut squash|beetroot|swede|rocket|green beans|peas',
  cupboard: 'pasta|spaghetti|penne|rice|flour|sugar|cereal|oats|porridge|beans|baked beans|tinned tomatoes|chopped tomatoes|passata|stock|stock cubes|chicken stock|gravy|sauce|pasta sauce|ketchup|mayo|mayonnaise|oil|olive oil|vinegar|salt|black pepper|spices|noodles|soup|biscuits|crisps|chocolate|jam|honey|peanut butter|marmite|lentils|chickpeas|coconut milk|nuts|tinned tuna|cereal bars',
  frozen: 'frozen|ice cream|ice lollies|fish fingers|oven chips|ice cubes|frozen peas'
};
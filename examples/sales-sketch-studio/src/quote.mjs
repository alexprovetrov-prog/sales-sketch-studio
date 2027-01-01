// Pure, local commercial-proposal draft generator. Never sends client data.
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));
function unitCents(price) {
  if (!Number.isFinite(price) || price < 0) throw Error("Укажите неотрицательную цену.");
  const cents = Math.round((price + Number.EPSILON) * 100);
  if (!Number.isSafeInteger(cents)) throw Error("Сумма слишком велика.");
  return cents;
}
function lineCents(quantity, price) {
  if (!Number.isSafeInteger(quantity) || quantity < 1) throw Error("Укажите целое количество от 1.");
  const cents = unitCents(price) * quantity;
  if (!Number.isSafeInteger(cents)) throw Error("Сумма слишком велика.");
  return cents;
}
export function quoteTotal(quantity, price) {
  return lineCents(quantity, price) / 100;
}
export function quoteGrandTotal(items) {
  if (!Array.isArray(items) || !items.length) throw Error("Добавьте хотя бы одну строку.");
  const cents = items.reduce((sum, item) => {
    const next = sum + lineCents(item.quantity, item.price);
    if (!Number.isSafeInteger(next)) throw Error("Сумма слишком велика.");
    return next;
  }, 0);
  return cents / 100;
}
export function quoteHTML({client="", items, title, quantity, price, terms=""}, date = new Date()) {
  // Retain compatibility with the original single-line proposal.
  const lines = items ?? [{title, quantity, price}];
  const total = quoteGrandTotal(lines);
  if (lines.some(item => typeof item.title !== "string" || !item.title.trim()))
    throw Error("Укажите услугу или товар в каждой строке.");
  const money = n => new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB"}).format(n);
  const rows = lines.map((item, i) => '<tr><td>' + (i+1) + '</td><td>' + escapeHTML(item.title.trim()) +
    '</td><td>' + item.quantity + '</td><td>' + money(unitCents(item.price)/100) +
    '</td><td>' + money(quoteTotal(item.quantity,item.price)) + '</td></tr>').join("");
  return '<!doctype html><html lang="ru"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Коммерческое предложение</title><style>' +
    'body{font:16px/1.5 system-ui,sans-serif;color:#17263c;max-width:850px;margin:40px auto;padding:20px}' +
    'h1{line-height:1.2}table{border-collapse:collapse;width:100%;margin:24px 0}' +
    'th,td{border-bottom:1px solid #d6dee9;padding:10px;text-align:left}' +
    '.total{font-size:1.3em;font-weight:700}.terms{white-space:pre-wrap}' +
    '@media print{body{margin:0;max-width:none}tr{break-inside:avoid}}' +
    '</style></head><body><small>Черновик · ' + escapeHTML(date.toLocaleDateString("ru-RU")) + '</small>' +
    '<h1>Коммерческое предложение</h1>' +
    (client.trim() ? '<p>Для: ' + escapeHTML(client.trim()) + '</p>' : '') +
    '<table><thead><tr><th>№</th><th>Услуга / товар</th><th>Количество</th><th>Цена</th><th>Сумма</th></tr></thead>' +
    '<tbody>' + rows + '</tbody></table><p class="total">Итого: ' + money(total) + '</p>' +
    (terms.trim() ? '<h2>Условия</h2><p class="terms">' + escapeHTML(terms.trim()) + '</p>' : '') +
    '</body></html>';
}

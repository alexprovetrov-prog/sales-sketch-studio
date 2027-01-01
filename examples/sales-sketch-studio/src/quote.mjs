// Pure, local commercial-proposal draft generator. Never sends client data.
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[c]));
export function quoteTotal(quantity, price) {
  if (!Number.isSafeInteger(quantity) || quantity < 1 || !Number.isFinite(price) || price < 0)
    throw Error("Укажите целое количество от 1 и неотрицательную цену.");
  const kopecks = Math.round((price + Number.EPSILON) * 100);
  const total = kopecks * quantity;
  if (!Number.isSafeInteger(kopecks) || !Number.isSafeInteger(total))
    throw Error("Сумма слишком велика.");
  return total / 100;
}
export function quoteHTML({client="", title, quantity, price, terms=""}, date = new Date()) {
  if (typeof title !== "string" || !title.trim()) throw Error("Укажите услугу или товар.");
  const total = quoteTotal(quantity, price);
  const money = n => new Intl.NumberFormat("ru-RU",{style:"currency",currency:"RUB"}).format(n);
  const safe = escapeHTML;
  const dateText = date.toLocaleDateString("ru-RU");
  return '<!doctype html><html lang="ru"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>Коммерческое предложение</title><style>' +
    'body{font:16px/1.5 system-ui,sans-serif;color:#17263c;max-width:850px;margin:40px auto;padding:20px}' +
    'h1{line-height:1.2}table{border-collapse:collapse;width:100%;margin:24px 0}' +
    'th,td{border-bottom:1px solid #d6dee9;padding:10px;text-align:left}' +
    '.total{font-size:1.3em;font-weight:700}.terms{white-space:pre-wrap}' +
    '@media print{body{margin:0;max-width:none}}' +
    '</style></head><body><small>Черновик · ' + safe(dateText) + '</small>' +
    '<h1>Коммерческое предложение</h1>' +
    (client.trim() ? '<p>Для: ' + safe(client.trim()) + '</p>' : '') +
    '<table><thead><tr><th>Услуга / товар</th><th>Количество</th><th>Цена</th><th>Сумма</th></tr></thead>' +
    '<tbody><tr><td>' + safe(title.trim()) + '</td><td>' + quantity + '</td><td>' +
    money(Math.round((price + Number.EPSILON) * 100) / 100) + '</td><td>' + money(total) + '</td></tr></tbody></table>' +
    '<p class="total">Итого: ' + money(total) + '</p>' +
    (terms.trim() ? '<h2>Условия</h2><p class="terms">' + safe(terms.trim()) + '</p>' : '') +
    '</body></html>';
}

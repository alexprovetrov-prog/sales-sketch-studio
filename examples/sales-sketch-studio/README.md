# Sales Sketch Studio

An example extension for [Excalidraw](https://github.com/excalidraw/excalidraw), not an official Excalidraw product. The upstream repository and its MIT license remain intact. This standalone example embeds the published Excalidraw React component.

## What it adds

- B2B, freelance and agency funnel templates.
- Editable lead counts, conversion rates and average deal value.
- Expected deal count and revenue, calculated before drawing.
- Editable native Excalidraw shapes and arrows; export to a .excalidraw file.
- Responsive sidebar, local processing and no application backend.

## Sales demo and pilot offer

Open the [live demo](https://alexprovetrov-prog.github.io/sales-sketch-studio/) or download [demo.html](demo.html) and open it in a browser. The published page is served from the `sales-demo-pages` branch; update its `index.html` from the generated `demo.html` when releasing changes. It includes a three-step interactive calculation, printable proposal including the current funnel scenario and a separately editable service price and a local request draft. See [OFFER.ru.md](OFFER.ru.md) for the proposed pilot scope and personalized message. The 14,900 ₽ price is a hypothesis, not a license fee or a confirmed sale.

Regenerate the standalone demo after changing the product modules with `npm run build:landing`, then run `npm test`.

## Run

Node.js 20.19+ or 22.13+ and npm. This standalone example is excluded from the root pnpm workspace because it uses its own checked-in npm lockfile and the published React component, rather than the workspace packages. The dedicated Sales Sketch Studio workflow runs the locked install, tests and build independently; upstream workflows remain intact.

~~~sh
cd examples/sales-sketch-studio
npm ci
npm test
npm run dev
~~~

Open the localhost address printed by Vite. For a production bundle run `npm run build`. The default template is a hypothetical example, not a sales forecast. Fractional expected deals are retained for revenue calculation; actual deals are whole numbers.

Choose a template, adjust inputs, then select **Создать схему**. Replacing an existing scene requires confirmation. Use **Скачать .excalidraw** to save the editable scene. Export before closing: the example does not persist scenes automatically.

## Commercial proposal

Open **Коммерческое предложение** in the sidebar, add one or more line items with a service, quantity and unit price, review the total, then download the HTML draft. Open it in a browser and print to PDF. The proposal is generated locally; nothing is sent to the client. Client name and terms are optional.

## Attribution

Excalidraw is maintained by the Excalidraw contributors and distributed under the MIT license. See the root [LICENSE](../../LICENSE) and [upstream](https://github.com/excalidraw/excalidraw). The new example is distributed under the same MIT terms. Third-party dependencies retain their respective licenses.

## Tests

`npm test` checks conversion arithmetic, validation and scene structure. The UI uses the official `@excalidraw/excalidraw` 0.18.0 package.

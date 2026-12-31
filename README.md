# BuyOnce

[buyonce.site](https://buyonce.site) shows what a smart doorbell, security camera or smart ring still does after you stop paying for its subscription, and what the subscription adds up to. It covers 21 devices for the United States, in US dollars, from the makers' own documentation. No device was physically tested.

## Pages

| Path | What it does |
| --- | --- |
| `/devices`, `/devices/<slug>` | Directory with filters, and one page per device |
| `/doorbells-without-subscription` | Doorbells grouped by what they save without a plan |
| `/subscription-costs` | Plan prices per month, per year and over three and five years |
| `/calculator` | Cost over 1 to 10 years and per year of use; the result can be shared as a link |
| `/compare` | Two devices of the same category side by side |
| `/quiz` | Doorbell finder with four hard filters |
| `/methodology`, `/privacy` | How the records are made, how data is handled |

`/sitemap.xml` and `/llms.txt` are built from the same records.

## Data

`src/data/research.json` is the only source of facts. The app reads it through `src/lib/research.ts`.

- `devices`: one record per device with the maker's source links and a `reviewed` date.
- `plans`: subscription prices with source page and `checked`, the day the price was read there. `checked: null` means it was not read again. A device points to its plan with `plan_id`; the monthly and yearly price in the device record must be the same as in the plan.
- Unknown stays unknown. Do not write 0 for a price nobody looked up.

After a change, copy the file to `public/data/buyonce-research.json` and update the two CSV files next to it. The tests fail if the JSON copies differ.

Plan prices change without notice. Read them again every few months.

## Development

```sh
npm install
npm run dev
npm test          # vitest
npm run build     # Cloudflare Pages build in .output
```

Built with TanStack Start, React and Tailwind CSS. The site needs no keys or environment variables. The project is connected to Lovable; read `AGENTS.md` before changing it.

## Partner links

Device and comparison pages carry labelled Amazon search links. The tag is in `src/monetize.config.ts`; an empty tag removes the links.

## Licence of the data

The dataset summarises public documentation. The source texts remain the property of their publishers. Please credit BuyOnce.

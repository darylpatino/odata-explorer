# OData Explorer

A web-based tool for exploring any OData v4 API visually. Enter a service URL, browse its entities, and query data without writing URLs by hand.

## Features

- Connect to any OData v4 service
- Browse available entities from parsed `$metadata`
- Query and paginate entity data in a table view

Works with Dynamics 365, SAP, SharePoint, and any standard OData v4 service.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The Northwind demo service is pre-loaded — hit **Connect** to get started.

## Tech Stack

- [Next.js](https://nextjs.org) (App Router)
- [TypeScript](https://www.typescriptlang.org)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)
- [Zustand](https://zustand-demo.pmnd.rs)
- [fast-xml-parser](https://github.com/NaturalIntelligence/fast-xml-parser)

## Roadmap

- [ ] Visual query builder (`$filter`, `$select`, `$orderby`, paging)
- [ ] Schema explorer (field types, keys, relationships)
- [ ] Export to CSV / JSON
- [ ] Query history

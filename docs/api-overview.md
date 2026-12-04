---
title: Overview
slug: /api
sidebar_position: 0
---

# API reference

The Open API is organized by module. Each module groups related endpoints.

| Module | What it covers |
| ------ | -------------- |
| Authentication | Issuing access tokens and refreshing them |
| Merchant | The merchant's profile, its subscription to your app, and its stores |
| Catalogue | Products and SKUs, categories, marketplace category mappings, prices and price adjustments, and online promotions |
| WMS | Warehouse locations and bins, picking, packing, shipping manifests and labels, receiving goods, putaway, purchase returns and transfers out |
| Finance | Sales orders, invoices and sales returns; purchase orders, bills and purchase returns; customer and supplier payments, cash and bank transactions, contacts, fixed assets, accounts, taxes and journals |
| Reference | Indonesian regions: provinces, cities, districts and subdistricts |

## Requests

Every call except `POST /oauth/token` sends these headers. See [Authentication](./authentication.md).

```http
Authorization: Bearer <access_token>
Jubelio-Merchant-Id: <merchant_id>
```

## Responses

Responses use one envelope:

```json
{
  "data": {},
  "meta": null,
  "error": null,
  "request_id": "3fa4c1e0-1234-4a5b-8c6d-c1d2e3f4a5b6"
}
```

- `data`: the result, an object or a list.
- `meta`: paging info on list endpoints (`page`, `page_size`).
- `error`: `null` on success, otherwise `{ "code", "message" }`.
- `request_id`: include it when you contact support.

To read every page of a list, request the next `page` until a page returns fewer items than
`page_size`.

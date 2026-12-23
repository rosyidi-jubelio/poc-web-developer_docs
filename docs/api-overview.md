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

A successful response holds the result in `data`, an object or a list:

```json
{
  "data": {}
}
```

To read every page of a list, request the next `page` until a page returns fewer items than
`page_size`. Lists do not return a total.

Endpoints that create or change data usually return only an id or a status. Read the full record
with the matching `GET` endpoint.

A failed response has no `data`, only the problem:

```json
{
  "code": "location_not_found",
  "message": "Location 12 does not exist"
}
```

- `code`: stable, use it together with the HTTP status to decide what to do.
- `message`: for people, it may change.

`POST /oauth/token` is different: it returns the token fields directly, and its errors are
`{ "error", "error_description" }`.

Every response from an API endpoint has an `X-Request-ID` header. Include it when you contact support.

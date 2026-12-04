---
title: price
sidebar_label: price
sidebar_position: 4
---

# `price`

A product's price changes.

| | |
| --- | --- |
| Event code | `price` |
| Actions | `updated` |
| Record id in `data` | `item_group_id` |
| Read the record | [`GET /products`](/docs/api/catalogue/products/list-products) |

## `updated`

Sent when a product price is created or changed.

```json
{
  "event_id": "e29a6c14-8f3b-4e05-a7d2-4b1c9e6f0a33",
  "event_code": "price",
  "action": "updated",
  "merchant_id": "7K2QX9M4BDH3",
  "timestamp": "2026-09-15T10:14:22.481Z",
  "data": {
    "item_group_id": 12
  }
}
```

## Read the record

Call [`GET /catalog/products/{item_group_id}`](/docs/api/catalogue/products/get-product) with the `item_group_id` from the payload, and the access token and `Jubelio-Merchant-Id` of the merchant in the payload.

See [Webhooks](../overview.md) for headers, verification and retries.

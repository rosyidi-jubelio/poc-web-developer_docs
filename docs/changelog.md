---
title: Changelog
sidebar_position: 6
---

# Changelog

## Draft

- Responses are now `{ data }` on success and `{ code, message }` on failure. `meta`, `error` and
  `request_id` are gone from the body; the request id is in the `X-Request-ID` header.
- Endpoints that create or change data return an id or a status instead of the full record. Read
  the record with the matching `GET` endpoint.
- Price adjustment items no longer include `price` and `location_id`, `has_children` is only on
  child categories, and `exclude_item_ids` is removed from the promotable SKUs list.
- Install: Jubelio now calls your install callback server to server with the code, and the
  install only succeeds once your app has exchanged it. See [Authentication](./authentication.md).
- `POST /oauth/token` takes a form encoded body and no longer takes `redirect_uri`.
- Scopes are named per module, for example `catalog.product.read`.
- API reference: WMS split into Locations, Orders, Picking, Packing, Shipments, Inbound, Putaway
  and Outbound; Catalogue gains Items and Promotions; Reference regions split by level.

- First draft of the developer portal and API reference.
- Webhooks: events, payload, headers, verification and retries.
- Create an app: account types, the app wizard, the default redirect URI, secret regeneration,
  sandbox testing, review and app versions.

---
title: Changelog
sidebar_position: 6
---

# Changelog

## Draft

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

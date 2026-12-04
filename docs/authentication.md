---
title: Authentication
sidebar_position: 3
---

# Authentication

The Open API uses OAuth 2.0 with the authorization code flow. You get tokens when a merchant
installs your app, and refresh them as they expire.

```mermaid
sequenceDiagram
  actor M as Merchant
  participant Store as Jubelio App Store
  participant App as Your backend
  participant Auth as Jubelio auth
  participant API as Jubelio Open API

  M->>Store: Install your app, approve scopes
  Store->>App: GET install callback with ?code=
  App->>Auth: POST /oauth/token (code)
  Auth-->>App: access_token, refresh_token, merchant_id
  App-->>Store: 200 OK
  Store-->>M: App installed
  App->>API: API calls with access_token + merchant_id
  App->>Auth: POST /oauth/token (refresh_token) when the access token expires
  Auth-->>App: new access_token and refresh_token
```

## 1. Receive the authorization code

When a merchant approves the install, Jubelio calls your **install callback** with `GET` and a
`code` query parameter:

```http
GET https://app.example.com/oauth/callback?code=<code>
```

The install callback is the redirect URI of your app version, or `/oauth/callback` on the origin
of your launch URL when the version does not set one (see
[Create an app](./getting-started/create-an-app.md)).

This call comes from a Jubelio server, not from the merchant's browser. It carries no cookies
and no browser session, so do not expect a signed in user or redirect anyone from it. The
merchant stays in the Jubelio App Store the whole time.

**Exchange the code before you answer.** The install only succeeds once your app holds tokens.
Shortly after your callback answers, Jubelio checks that the code was exchanged. If it was not,
the install is cancelled and the merchant sees an error. So:

- Exchange the code inside the request that received it, not in a background job.
- Answer within 7 seconds. Any `2xx` status is fine; the response body is ignored.
- Do not answer with a redirect. Jubelio does not follow it.
- Serve the callback over HTTPS on a public address.

If your callback cannot be reached, times out or answers with an error status, Jubelio tries
once more before cancelling the install.

The code is short lived and can be used once.

In the [sandbox](./getting-started/create-an-app.md#4-test-in-the-sandbox), Dev Console opens
the same URL with `?code=` in your browser instead. A callback that exchanges the code before
answering works for both.

## 2. Exchange the code for tokens

Tokens come from the auth host, not from the API base URL:

| | Base URL |
| --- | --- |
| Auth (`POST /oauth/token`) | `https://open-api-auth.qm-staging-k8s.jubelio.io` |
| Every other endpoint | `https://poc-open-api.qm-staging-k8s.jubelio.io/openapi/v1` |

Call `POST /oauth/token` from your backend with a form encoded body
(`application/x-www-form-urlencoded`): `grant_type=authorization_code`, the `code`, your
`client_id` and `client_secret`. You can send `client_id` and `client_secret` with HTTP Basic
instead of in the body, but not both. The response contains:

| Field | Use |
| ----- | --- |
| `access_token` | Sent on every API call. Expires after `expires_in` seconds. |
| `refresh_token` | Used to get a new access token. |
| `merchant_id` | The merchant who installed your app. Store your tokens under it. |
| `scopes` | The scopes the merchant approved. |

See [`POST /oauth/token`](/docs/api/auth/issue-access-token) in the API reference for the full request and response.

## 3. Call the API

Send two headers on every API call:

```http
Authorization: Bearer <access_token>
Jubelio-Merchant-Id: <merchant_id>
```

`Jubelio-Merchant-Id` is the `merchant_id` you received with the token. If your app is installed by
many merchants, always send the token and `merchant_id` of the same merchant.

## 4. Refresh the access token

When the access token expires, call `POST /oauth/token` with `grant_type=refresh_token`, the
`refresh_token`, your `client_id` and `client_secret`. You receive a new access token **and a new
refresh token**. Always save the new refresh token and use it next time.

## Errors

| Status | `error.code` | What to do |
| ------ | ------------ | ---------- |
| 400 | `missing_merchant` | Add the `Jubelio-Merchant-Id` header. |
| 401 | `invalid_token` | Refresh the token, and check the token and `merchant_id` belong to the same merchant. |
| 402 | `subscription_inactive` | The merchant's subscription to your app is not active. |
| 403 | `endpoint_not_authorized` | Your app does not have the scope this endpoint needs. See [Scopes](./scopes.mdx). |

## Good practice

- Make every call from your backend. Never expose tokens or your client secret in a browser.
- Do not put tokens in URLs or logs.

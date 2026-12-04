---
title: Create an app
sidebar_position: 1
---

# Create an app

## 1. Set up your account

Sign in to the Jubelio Dev Console with your Jubelio account and choose an account type:
**Personal** or **Business Partner**. Only a verified Business Partner can list an app publicly in
the App Store or charge for it. Until then, your apps are private and free.

## 2. Create the app

Click **Create app**. The wizard has five steps, and you can save a draft at any step:

| Step | What you set |
| --- | --- |
| 1. Identity | Logo, name, category and description. The name must be unique. |
| 2. Scopes & webhook | The scopes (permissions) your app needs, the webhook events it subscribes to, and the callback URL and secret. See [Scopes](../scopes.mdx) and [Webhooks](../webhooks/overview.md). |
| 3. App URLs | Launch URL (required), privacy policy and terms of service. |
| 4. Assets & support | Visibility (public or private), screenshots, support contacts and a demo account for the reviewer. |
| 5. Monetization | Free, or subscription plans you define. |

When a merchant installs your app, Jubelio calls your install callback, server to server, with the
authorization code. The install callback is the redirect URI of your app version. Unless the
version sets its own, it is `/oauth/callback` on the origin of your launch URL: an app at
`https://app.example.com/dashboard` receives codes at `https://app.example.com/oauth/callback`.
It must be HTTPS on a public address. See [Authentication](../authentication.md) for what the
callback must do.

## 3. Get your credentials

Open the **API Keys** tab of your app to copy the **Client ID** and **Client secret**. Keep the
client secret on your server only.

If you regenerate the secret, the old one keeps working for `POST /oauth/token` for one hour, so
you can deploy the new one without downtime. Session tokens for [embedded apps](../embedded-apps.md)
are signed with the new secret right away, so verify with both secrets during that hour.

## 4. Test in the sandbox

Every developer gets one sandbox: a test merchant with dummy data, shared by all your apps. Create
it from the **Sandbox** page, then install a draft or rejected app into it from the app page. You
own the sandbox, so the install needs no consent screen. Dev Console then opens your install
callback with the `code` in your browser, so you can watch the exchange.

Your app uses the same Client ID, Client secret and API base URL in the sandbox. Sandbox merchant
IDs start with `SBX-`. A token from the sandbox does not work for a real merchant, and the other way
around.

## 5. Submit for review

Submit the app from the last wizard step. A public app must pass review before it can be published.
Review has two stages: a non-technical check of your listing, then a technical check of your app.
If the reviewer rejects it, you see the reason in Dev Console, fix the app and submit again.

Once approved, publish the app right away or schedule it. Merchants can then install it from the
App Store.

## 6. Ship updates

Changes to a published app fall into two groups:

| Change | How it goes live |
| --- | --- |
| Listing (name, description, assets, support, visibility, plans), callback URL and secret | Saved right away, no review. |
| Scopes, webhook events, launch URL and redirect URI | Submitted as a new version with a version number and change notes, then reviewed. |

While a new version is in review, merchants keep using the version that is live now. Merchants
approve scopes and events together with the version.

Then follow [Your first API call](./first-api-call.md).

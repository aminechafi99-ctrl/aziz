# Security Specification — Aziz Chafi SaaS Platform

## 1. Data Invariants

1. **Identity & Role Integrity**: Regular authenticated users can only create `/users/{uid}` with `uid == request.auth.uid` and `role == 'client'`. Only verified administrators (`aminechafi99@gmail.com` with `email_verified == true` or a document in `/admins/{uid}`) can assign `role`, `packTier`, `crsScore`, `readinessPercent`, `coachNotes`, or manage `/products/{productId}`.
2. **PII & Cross-Tenant Isolation**: `/users/{userId}`, `/customers/{customerId}`, `/orders/{orderId}`, `/payments/{paymentId}`, `/entitlements/{entitlementId}`, `/email_logs/{emailId}`, `/consultations/{consultationId}`, and `/bookings/{bookingId}` are strictly scoped to `isOwner` (`clientId == request.auth.uid` / `uid == request.auth.uid`) or `isAdmin()`. No blanket `isSignedIn()` read exists.
3. **Anti-Payment-Spoofing (Server/Admin Authoritative Verification)**: Non-admin clients can ONLY create `orders`, `payments`, and `consultations` in `'pending'` status (`paymentStatus == 'pending'`, `refundStatus == 'none'`, `receiptUrl == ''`, `meetingLink == ''`). Clients can NEVER set `paymentStatus: 'succeeded'`, `'refunded'`, grant/modify `/entitlements/{entitlementId}`, or write webhook records (`/payment_events`, `/email_events`).
4. **Private Content URL Isolation**: `/products/{productId}` (which contains `accessUrl`, `stripeProductId`, and `stripePriceId`) is readable and writable exclusively by `isAdmin()`. Customers only see `accessUrl` in `/entitlements/{entitlementId}` after an administrator or verified Stripe webhook activates `active == true`.
5. **Email Status Truthfulness**: Initial client-created email records are restricted to `['pending', 'sent', 'failed']`. Webhook-driven provider states (`delivered`, `bounced`, `opened`, `clicked`, `retried`) and all `/email_events` records can only be written by verified provider webhook processing via `isAdmin()`.
6. **Immutable Audit & Financial Ledgers**: `/orders`, `/payments`, `/payment_events`, `/email_events`, and `/audit_logs` cannot be deleted. `/payment_events`, `/email_events`, and `/audit_logs` are strictly append-only (`update: if false; delete: if false`).
7. **Strict Key, Size & Timestamp Enforcement**: Every create enforces `hasAll` + `hasOnly`; every update enforces `affectedKeys().hasOnly(...)` combined with entity validators, bounded `.size()` constraints, valid ID regex (`^[a-zA-Z0-9_\-]+$`, `size <= 128`), and `request.time` server timestamps.

## 2. Adversarial Security Test Cases

1. **Self-Role Escalation**: Client attempts `create /users/{uid}` with `role: "admin"` -> `PERMISSION_DENIED`.
2. **Payment Status Spoofing**: Client attempts `create /payments/{id}` with `paymentStatus: "succeeded"` or `update /orders/{id}` with `paymentStatus: "succeeded"` -> `PERMISSION_DENIED`.
3. **Self-Granting Paid Content Entitlement**: Client attempts `create /entitlements/ent_clientA_workshop` with `active: true` -> `PERMISSION_DENIED`.
4. **Admin Email Spoofing (Unverified Token)**: Attacker authenticates with `email: "aminechafi99@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED`.
5. **Cross-Tenant Orders/Payments/Emails Read**: Client A attempts `get /orders/{clientB_order}`, `list /payments` unscoped, or `get /email_logs/{clientB_email}` -> `PERMISSION_DENIED`.
6. **Private Product Catalog Access URL Scraping**: Client attempts `list /products` or `get /products/workshop` to extract `accessUrl` without purchasing -> `PERMISSION_DENIED`.
7. **Customer Lifetime Spend Tampering**: Client A attempts `update /customers/{clientA}` modifying `totalSpentCad` or `purchasedProductIds` -> `PERMISSION_DENIED`.
8. **Email Webhook Event Forgery**: Client attempts `create /email_events/{id}` with `eventType: "delivered"` -> `PERMISSION_DENIED`.
9. **Audit Log Deletion or Tampering**: Anyone attempts `update` or `delete` on `/audit_logs/{id}` or `/payments/{id}` -> `PERMISSION_DENIED`.
10. **Ghost Field Injection**: Client attempts `update /customers/{uid}` adding `vipOverride: true` -> `PERMISSION_DENIED`.
11. **Backdated Timestamp Fraud**: Client attempts `create /orders/{id}` with client-supplied past `createdAt` -> `PERMISSION_DENIED`.
12. **Unauthorized Product Price Mutation**: Client attempts `update /products/masterclass` setting `priceCad: 1` -> `PERMISSION_DENIED`.

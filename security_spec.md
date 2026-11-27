# Security Specification — Vértice Hi-Fi

## 1. Data Invariants
1. **Authenticated Purchase Requirement**: An `Order` document in `/orders/{orderId}` can only be created when `request.auth != null` and `request.auth.token.email_verified == true`.
2. **Ownership & Identity Integrity**: `Order.userId` and `UserProfile.uid` must strictly equal `request.auth.uid`. Users may only read (`get` / `list`) their own profile and their own orders.
3. **Immutable Order Ledger**: Once created with `status == 'Em Preparação'` and `createdAt == request.time`, orders cannot be modified or deleted by clients.
4. **PII Isolation**: Customer PII (`email`, `phone`, `address`, `postalCode`) is strictly isolated to the owning `request.auth.uid`; blanket reads and `list` on `/users` are denied.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Order Creation**: `POST /orders/ord1` with `request.auth == null`.
2. **Unverified Email Order Creation**: `POST /orders/ord2` with `request.auth.token.email_verified == false`.
3. **UID Spoofing on Order**: `POST /orders/ord3` with `userId: "victim_uid"` while authenticated as `"attacker_uid"`.
4. **Shadow Field Injection on Order**: `POST /orders/ord4` including extra `"isAdmin": true` or `"discountOverride": 999`.
5. **Client Timestamp Forgery**: `POST /orders/ord5` with `createdAt` set to a past client timestamp instead of `request.time`.
6. **Negative Total Price Attack**: `POST /orders/ord6` with `totalEur: -500`.
7. **Unbounded Array / DoS on `itemLines`**: `POST /orders/ord7` with `itemLines` containing 25 items (`> 20`) or empty array `[]`.
8. **Invalid Payment Method**: `POST /orders/ord8` with `paymentMethod: "Free"`.
9. **Non-Terminal Status Bypass**: `POST /orders/ord9` creating an order directly with `status: "Entregue"`.
10. **Cross-User Order Read (`get`)**: User A attempting `get(/orders/userB_order)`.
11. **Unfiltered Order List Scraping**: User A attempting `list(/orders)` without `where('userId', '==', userA_uid)`.
12. **User Profile PII Read / List**: User A attempting `list(/users)` or `get(/users/userB_uid)` or adding `role: "admin"` to `/users/userA_uid`.

# Security Specification (Firestore Rules Invariants & Attack Vectors)

## 1. Data Invariants
1. **Default Deny & Disabled 1v1 Rooms**: No document outside `/users/{userId}`, `/users/{userId}/rewardClaims/{rewardId}`, and `/leaderboard/{userId}` is readable or writable. `/rooms/{roomId}` is explicitly denied (`allow read, write: if false;`) because 1v1 online player-vs-player matches are turned off.
2. **Owner & Verified Auth Gate**: All writes require `request.auth != null && request.auth.token.email_verified == true`. User profile, reward claim receipts, and leaderboard writes enforce strict document-ID ownership (`userId == request.auth.uid` and `incoming().uid == request.auth.uid`).
3. **PII Isolation**: Private account saves (`/users/{userId}`, including `email`) permit `allow get` only by the owner and explicitly deny `allow list: if false;`. Reward claims under `/users/{userId}/rewardClaims/{rewardId}` are readable/creatable only by the verified owner and verify parent existence atomically (`existsAfter(/databases/$(database)/documents/users/$(userId))`). Public leaderboard documents (`/leaderboard/{userId}`) omit PII and enforce `isPublic == true`.
4. **Immutable Anchors, Idempotent Reward Claims & Timestamps**: `uid` and `createdAt` cannot change after creation. `/users/{userId}/rewardClaims/{rewardId}` documents are strictly write-once (`allow update, delete: if false;`) with `claimedAt == request.time`, preventing replay or deletion of claimed offline rewards.
5. **Bounded Types & No Base64 Blobs**: All strings, integers, maps, and arrays enforce strict type checks, finite ranges, and bounded sizes (`photoURL` allows only `""` or `^https://`, reward claims bounded to `coins <= 100000`, `gems <= 5000`, `xp <= 50000`).

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Identity Spoofing on Create**: Signed in as `userA`, write `/users/userB`, `/users/userB/rewardClaims/rew_1`, or `/leaderboard/userB` -> Denied.
2. **Body UID Mismatch**: Signed in as `userB`, write `/users/userB` with `{ uid: "userC" }` -> Denied (`incoming().uid == request.auth.uid` fails).
3. **Unverified Email Token**: Write `/users/userA`, `/users/userA/rewardClaims/rew_1`, or `/leaderboard/userA` with `email_verified: false` -> Denied (`isVerifiedUser()` fails).
4. **User Directory Enumeration**: Signed in as `userB`, run `list(/users)` -> Denied (`allow list: if false;`).
5. **Shadow / Ghost Field Injection**: Write `/users/userA` or `/users/userA/rewardClaims/rew_1` adding `{ isAdmin: true, hackedCoins: 999999 }` -> Denied (`keys().hasOnly(...)` rejects unknown keys).
6. **Timestamp Backdating**: Create `/users/userA` or `/users/userA/rewardClaims/rew_1` with `createdAt`/`claimedAt` set to a client past timestamp instead of `request.time` -> Denied.
7. **Reward Claim Replay / Mutation**: Attempt to `update` or `delete` `/users/userA/rewardClaims/rew_1` -> Denied (`allow update, delete: if false;`).
8. **Disabled 1v1 Room Access**: Signed in as `userA`, attempt to `get`, `list`, `create`, `update`, or `delete` `/rooms/ABC123` -> Denied (`allow read, write: if false;`).
9. **Base64 / JavaScript URI Poisoning**: Set `photoURL: "data:image/png;base64,..."` in profile or leaderboard -> Denied (`^https://` regex fails).
10. **Path ID Poisoning**: Access `/users/../../../admin`, `/users/userA/rewardClaims/..bad`, or ID > 128 chars -> Denied (`isValidId()` fails).
11. **Unbounded Array / Reward Overflow**: Send `recentMatches` with 50 items or forge a reward claim with `gems: 999999` -> Denied.
12. **Public Flag Spoofing**: Write `/leaderboard/userA` with `{ isPublic: false }` -> Denied (`data.isPublic == true` fails).

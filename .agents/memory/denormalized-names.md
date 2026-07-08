---
name: Denormalized name snapshots (步步有伴)
description: Why editing a username must fan out to activities/ratings name columns
---

# User display names are denormalized
`activities` stores `volunteerName`/`runnerName` and `ratings` stores `volunteerName`/`runnerName` as point-in-time snapshots (copied from the user's username at create/take/rate time). They are NOT joined live from `users`.

**Why it matters:** any flow that changes a user's `username` (e.g. auditor editing a user) must also update these snapshot columns for that user's id (matching `volunteerId`/`runnerId`), or historical activities/ratings keep showing the old name. Do this in a single transaction with the user update.

**How to apply:** on username change, in a tx update activities.volunteerName where volunteerId=id, activities.runnerName where runnerId=id, ratings.volunteerName where volunteerId=id, ratings.runnerName where runnerId=id.

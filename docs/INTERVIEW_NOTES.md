# Joineazy — Interview talking points

## Architecture
React is a presentation layer. It calls a REST API using Axios and a bearer JWT. Express validates inputs, authenticates the token, applies role middleware, and runs parameterized PostgreSQL queries. PostgreSQL is the source of truth for users, teams, assignments, allocations, confirmations, notifications, and audit events.

## Important relationship choices
- `group_members` resolves the user/group relationship.
- `assignment_groups` resolves the many-to-many relationship between assignments and groups.
- `submissions` has a unique `(assignment_id, group_id)` constraint because a team submits one deliverable together.
- Foreign keys and cascading deletes keep dependent records consistent.

## Security
- bcrypt password hashing; never store raw passwords.
- JWT claims contain user ID and role; API middleware checks both authentication and authorization.
- Public sign-up creates students only; admin elevation is a trusted operator action.
- Helmet, rate limiting, Zod validation, parameterized SQL, and restricted CORS.
- Production secrets are environment variables and must not be committed.

## Honest product boundary
The platform cannot independently know whether a file was uploaded to a OneDrive folder. The confirmation records the student's attestation. Automated verification would require Microsoft Graph, OAuth consent, and access to the relevant OneDrive/SharePoint resources.

## Demo checklist
- Test student registration and duplicate email handling.
- Test group creation and join code.
- Test admin-only assignment creation and student denial of admin routes.
- Test assignment allocation and two-step confirmation.
- Test duplicate confirmation rejection.
- Test analytics and responsive layout.
- Test Docker startup from a clean volume.

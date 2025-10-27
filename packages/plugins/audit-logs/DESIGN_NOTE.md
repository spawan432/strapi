# Design Summary — Audit Log Plugin for Strapi

## Objective
Implement automated audit logging for Strapi v5 that tracks all content changes (create, update, delete, publish, unpublish) with metadata and provides a REST API for querying logs.

---

## Architecture Overview

- **Document Middleware** intercepts all content changes.  
- **Audit Log Service** captures before/after snapshots, user data, and request metadata.  
- **Database** stores logs with indexes for efficient queries.  
- **REST API** enables filtering, pagination, and RBAC-protected access.

---

## Key Design Decisions

| Area | Choice | Rationale |
|------|---------|------------|
| **Interception Point** | `strapi.documents.use()` | Captures all mutations with request context. |
| **Logging Mode** | Synchronous | Guarantees delivery before response; simple to implement. |
| **Data Capture** | Full before/after snapshots | Ensures complete traceability; easier reconstruction. |
| **RBAC** | Permission `plugin::audit-log.read` | Secure-by-default access to logs. |
| **Config Options** | `enabled`, `excludeContentTypes` | Allows control, avoids recursion, improves performance. |
| **API Design** | `GET /audit-log` | REST-based filtering, pagination, and sorting. |

---

## Schema

**Collection:** `audit_logs`

| Field | Type | Indexed | Description |
|--------|-------|----------|-------------|
| `contentType` | string | ✅ | Entity type |
| `recordId` | string | | Record ID |
| `action` | enum | ✅ | create / update / delete / publish / unpublish |
| `userId` | integer | ✅ | Authenticated user |
| `timestamp` | datetime | ✅ | Operation time |
| `payload` | json | | Before/after data |
| `metadata` | json | | User + request info |

---

## Security & Reliability
- Logging failures do not affect core API behavior.  
- Only users with `read_audit_logs` permission can access logs.  
- Plugin auto-excludes its own collection type to prevent recursion.

---

## Testing
- Integration tests for log creation, filtering, pagination, and RBAC.  
- Manual verification across CRUD and publish workflows.

---

## Limitations & Future Work
- Synchronous logging adds slight latency (~10–50 ms).  
- Currently API-only (no admin UI).  
- Future enhancements:
  - Async queue-based logging  
  - Log retention policy  
  - Strapi admin dashboard view

---

## Time Summary
**~6 hours total** (design, implementation, testing, documentation)  
Focus: correctness, simplicity, and maintainability.

---


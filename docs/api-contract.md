# API Contract

Base URL:

```text
http://localhost:8080/api
```

## Releases

```http
GET /releases
GET /releases/{id}
POST /releases
PUT /releases/{id}
DELETE /releases/{id}
```

## Create Release Payload

```json
{
  "releaseName": "PLL-Auth-Update",
  "version": "2026.05.PROD",
  "environment": "Production",
  "releaseDate": "2026-05-17",
  "releaseTime": "21:30",
  "owner": "Sara K.",
  "supportDoc": "Auth release support doc",
  "description": "Post-production validation summary.",
  "status": "PENDING",
  "validations": [
    {
      "category": "Smoke Test",
      "description": "Validate login and logout flow.",
      "evidenceName": "auth-smoke-results.pdf",
      "providerName": "QA Team",
      "approverName": "Ravi M.",
      "status": "PENDING"
    }
  ]
}
```

Release status:

```text
PENDING
IN_PROGRESS
APPROVED
REJECTED
```

Validation status:

```text
PENDING
PASS
FAIL
VERIFIED
```

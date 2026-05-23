# Release Tracker Dashboard Architecture

```mermaid
flowchart LR
    User["Manager / Product Owner / QA"] --> UI["React + TypeScript UI"]
    UI -->|"REST API"| API["Spring Boot API"]
    API --> DB["PostgreSQL target / H2 local dev"]

    subgraph UI
        Dashboard["Dashboard + Search"]
        Form["Release Collection Form"]
        Detail["Release Detail View"]
    end

    subgraph API
        Controller["Release Controller"]
        Service["Release Service"]
        Repository["Release Repository"]
    end

    Dashboard --> Controller
    Form --> Controller
    Detail --> Controller
    Controller --> Service
    Service --> Repository
```

## Flow

1. User opens dashboard.
2. User clicks `New Release`.
3. User manually enters release and validation details.
4. Spring Boot stores the release.
5. Dashboard displays searchable release information.
6. User clicks a release row to view detailed validation information.

## Enterprise Additions For Production

- SSO/OIDC login
- Role-based access
- PostgreSQL persistence
- HTTPS at ingress/load balancer
- Audit logs for create/update/approval events

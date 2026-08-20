# Estructura del Proyecto - Backend SaaS Multitenant

## Stack Tecnológico

- **Framework:** FastAPI
- **Base de datos SQL:** PostgreSQL (SQLAlchemy + asyncpg)
- **Base de datos NoSQL:** MongoDB (Motor)
- **Arquitectura:** DDD (Domain-Driven Design)
- **Multitenancy:** Base de datos por tenant

---

## Estructura de Carpetas

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py                            # FastAPI app, routers, lifespan
│   ├── config.py                          # Settings con pydantic-settings (.env)
│   │
│   ├── core/                              # Transversal, no es un dominio
│   │   ├── __init__.py
│   │   ├── security/
│   │   │   ├── __init__.py
│   │   │   ├── jwt.py                     # Crear/validar tokens JWT
│   │   │   ├── hashing.py                # Bcrypt hash/verify
│   │   │   └── permissions.py            # require_superadmin, require_tenant_admin
│   │   ├── middleware/
│   │   │   ├── __init__.py
│   │   │   ├── tenant.py                 # Resuelve tenant, inyecta db + nosql
│   │   │   └── cors.py                   # Configuración CORS
│   │   ├── database/
│   │   │   ├── __init__.py
│   │   │   ├── postgres.py              # Pools PostgreSQL por tenant
│   │   │   ├── mongo.py                 # Pools MongoDB por tenant
│   │   │   ├── master.py               # Conexión a master_db
│   │   │   └── tenant_resolver.py      # Resolver config de tenant con caché
│   │   ├── dependencies.py              # get_current_user, get_tenant_db, get_tenant_nosql
│   │   ├── exceptions.py               # AppException, NotAuthenticated, Forbidden
│   │   └── events.py                   # Event bus interno entre dominios
│   │
│   ├── platform/                        # Master DB - nunca se clona
│   │   ├── __init__.py
│   │   ├── tenants/
│   │   │   ├── __init__.py
│   │   │   ├── model.py                # Tenant, TenantConfig
│   │   │   ├── schema.py
│   │   │   ├── repository.py
│   │   │   ├── service.py             # Provisioning, activar/desactivar
│   │   │   └── route.py               # /api/platform/tenants
│   │   ├── users/
│   │   │   ├── __init__.py
│   │   │   ├── model.py               # User (login global, con tenant_id y role_id)
│   │   │   ├── schema.py
│   │   │   ├── repository.py
│   │   │   ├── service.py
│   │   │   └── route.py               # /api/platform/users
│   │   ├── roles/
│   │   │   ├── __init__.py
│   │   │   ├── model.py               # Role, Permission
│   │   │   ├── schema.py
│   │   │   ├── repository.py
│   │   │   ├── service.py
│   │   │   └── route.py               # /api/platform/roles
│   │   ├── plans/
│   │   │   ├── __init__.py
│   │   │   ├── model.py               # Plan, PlanFeature
│   │   │   ├── schema.py
│   │   │   ├── repository.py
│   │   │   ├── service.py
│   │   │   └── route.py               # /api/platform/plans
│   │   ├── subscriptions/
│   │   │   ├── __init__.py
│   │   │   ├── model.py               # Subscription, Invoice de plataforma
│   │   │   ├── schema.py
│   │   │   ├── repository.py
│   │   │   ├── service.py
│   │   │   └── route.py               # /api/platform/subscriptions
│   │   ├── global_config/
│   │   │   ├── __init__.py
│   │   │   ├── model.py               # GlobalConfig (menús, categorías base)
│   │   │   ├── schema.py
│   │   │   ├── repository.py
│   │   │   ├── service.py             # CRUD config + sync a tenants
│   │   │   └── route.py               # /api/platform/config
│   │   └── superadmin/
│   │       ├── __init__.py
│   │       ├── schema.py
│   │       ├── service.py             # Métricas, dashboard admin global
│   │       └── route.py               # /api/platform/admin
│   │
│   ├── domains/                        # Tenant DB - se clona por cada cliente
│   │   ├── __init__.py
│   │   ├── auth/
│   │   │   ├── __init__.py
│   │   │   ├── model.py               # UserProfile (perfil dentro del tenant)
│   │   │   ├── schema.py
│   │   │   ├── repository.py
│   │   │   ├── service.py
│   │   │   └── route.py               # /api/auth
│   │   ├── roles/
│   │   │   ├── __init__.py
│   │   │   ├── model.py               # Role, Permission, MenuAccess, RoleAssignment
│   │   │   ├── schema.py
│   │   │   ├── repository.py
│   │   │   ├── service.py
│   │   │   └── route.py               # /api/roles
│   │   └── tracking/
│   │       ├── __init__.py
│   │       ├── model.py               # Schema de MongoDB (eventos, cookies)
│   │       ├── schema.py
│   │       ├── repository.py          # Usa MongoDB, no SQLAlchemy
│   │       ├── service.py
│   │       └── route.py               # /api/tracking
│   │
│   └── shared/                         # Compartido entre platform y domains
│       ├── __init__.py
│       ├── base_model.py              # Base declarativa SQLAlchemy
│       ├── pagination.py             # PaginatedResponse, filtros comunes
│       └── utils.py
│
├── alembic/                            # Migraciones (solo tenant DBs)
│   ├── alembic.ini
│   ├── env.py                         # Configurado para multi-db
│   └── versions/
│
├── scripts/
│   ├── provision_tenant.py            # Crear nueva DB + migraciones + seed
│   ├── migrate_all_tenants.py        # Correr migraciones en todos los tenants
│   └── sync_global_data.py           # Sincronizar datos globales a tenants
│
├── fixtures/
│   └── seed_data.json                 # Datos iniciales para nuevos tenants
│
├── tests/
│   ├── conftest.py
│   ├── core/
│   ├── platform/
│   └── domains/
│
├── .env
├── requirements.txt
├── Dockerfile
└── docker-compose.yml
```

---

## Separación Platform vs Domains

| Aspecto | `platform/` | `domains/` |
|---|---|---|
| **Base de datos** | master_db (única) | tenant_db (una por cliente) |
| **Se clona** | Nunca | Sí, con cada nuevo tenant |
| **Migraciones** | Propias de master | Alembic replica en todos los tenants |
| **Propósito** | Administrar clientes, planes, config global | Software que el cliente usa |
| **Quién accede** | Superadmin + tenant admin | Usuarios del tenant |

---

## Patrón por Módulo

Cada módulo sigue la misma estructura:

```
modulo/
├── model.py          # SQLAlchemy model (o schema MongoDB)
├── schema.py         # Pydantic request/response
├── repository.py     # Queries a la DB (capa de datos)
├── service.py        # Lógica de negocio
└── route.py          # Endpoints FastAPI
```

**Flujo:** `route → service → repository → base de datos`

- **route**: valida input, llama al service
- **service**: lógica de negocio, emite eventos
- **repository**: queries puras, único punto que toca la DB
- **model**: estructura de la tabla/colección
- **schema**: contratos de entrada/salida de la API

---

## Regla de Crecimiento

Si un módulo crece (muchos modelos, múltiples services), los archivos planos se convierten en carpetas:

```
# Simple (inicio)               # Complejo (cuando crece)
modulo/                          modulo/
├── model.py                     ├── models/
├── schema.py                    │   ├── order.py
├── repository.py                │   ├── order_item.py
├── service.py                   │   └── shipment.py
└── route.py                     ├── schemas/
                                 │   ├── order.py
                                 │   └── shipment.py
                                 ├── repositories/
                                 │   ├── order_repo.py
                                 │   └── shipment_repo.py
                                 ├── services/
                                 │   ├── order_service.py
                                 │   └── payment_service.py
                                 └── routes/
                                     ├── orders.py
                                     └── webhooks.py
```

Se expande solo lo que lo necesita. No hay problema en mezclar estilos.

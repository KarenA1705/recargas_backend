# recargas

Servicio de gestión de recargas del sistema. Permite crear, consultar y administrar recargas de usuarios autenticados. Construido con **NestJS** siguiendo **arquitectura hexagonal** con separación estricta de capas: dominio, aplicación e infraestructura.

> **Prerequisitos:** El repositorio `recargas-infra` debe estar corriendo Y debes tener un token JWT válido generado por `recargas-auth`.

---

## 🧰 Tecnologías

| Tecnología                  | Uso                                                      |
|-----------------------------|----------------------------------------------------------|
| **NestJS**                  | Framework principal del servidor                         |
| **TypeScript**              | Lenguaje base                                            |
| **MongoDB + Mongoose**      | Base de datos para recargas                              |
| **Redis**                   | Caché de consultas y estadísticas                        |
| **Kafka**                   | Publicación de eventos al completarse una recarga        |
| **gRPC**                    | Comunicación con `recargas-auth` para validar usuarios   |
| **JWT (Passport)**          | Validación de tokens del servicio auth                   |
| **passport-jwt**            | Estrategia JWT para guards                               |
| **@nestjs/microservices**   | Soporte de microservicios (Kafka + gRPC) en NestJS       |
| **@grpc/grpc-js**           | Cliente/servidor gRPC                                    |
| **@grpc/proto-loader**      | Carga de archivos `.proto` para gRPC                     |
| **kafkajs**                 | Cliente de Kafka                                         |
| **cache-manager**           | Abstracción de caché                                     |
| **cache-manager-redis-yet** | Adaptador de Redis para cache-manager                    |
| **class-validator**         | Validación de DTOs en la capa HTTP                       |
| **class-transformer**       | Transformación de objetos                                |
| **@nestjs/config**          | Manejo de variables de entorno                           |

---

## Arquitectura hexagonal

```
src/
├── recargas/
│   ├── domain/                              ← Núcleo del negocio (puro TypeScript)
│   │   ├── entities/
│   │   │   └── recarga.entity.ts            ← Entidad con reglas de negocio
│   │   ├── value-objects/
│   │   │   ├── monto.vo.ts                  ← Valida rango: $1.000 - $100.000
│   │   │   ├── telefono.vo.ts               ← Valida formato del teléfono
│   │   │   └── operador.vo.ts               ← Solo operadores válidos permitidos
│   │   └── ports/
│   │       └── recarga.repository.port.ts   ← Interfaz del repositorio (puerto de salida)
│   │
│   ├── application/                          ← Casos de uso (orquesta el dominio)
│   │   ├── use-cases/
│   │   │   ├── crear-recarga.use-case.ts
│   │   │   ├── listar-recargas.use-case.ts
│   │   │   └── consultar-recarga.use-case.ts
│   │   └── dtos/
│   │       └── crear-recarga.dto.ts
│   │
│   └── infrastructure/                       ← Detalles técnicos
│       ├── http/
│       │   └── recargas.controller.ts        ← Endpoints REST
│       ├── schemas/
│       │   └── recarga.schema.ts             ← Schema de MongoDB (Mongoose)
│       ├── repositories/
│       │   └── recarga.mongo.repo.ts         ← Implementación del repositorio
│       ├── guards/
│       │   └── jwt.guard.ts                  ← Guard de autenticación
│       ├── grpc/
│       │   └── auth-grpc.client.ts           ← Llama a recargas-auth por gRPC
│       ├── kafka/
│       │   └── recarga.producer.ts           ← Publica eventos en Kafka
│       └── recargas.module.ts
│
├── shared/
│   └── infrastructure/
│       ├── filters/
│       │   └── http-exception.filter.ts
│       ├── interceptors/
│       │   └── response.interceptor.ts
│       └── errors/
│           ├── app.error.ts
│           └── error-codes.ts
│
├── proto/
│   └── auth.proto                            ← Contrato gRPC con recargas-auth
├── app.module.ts
└── main.ts
```

### Regla clave de esta arquitectura

```
Controller  →  conoce los casos de uso
Caso de uso →  conoce el dominio y el puerto (interfaz)
Repositorio →  implementa el puerto, habla con Mongoose
Dominio     →  no conoce a nadie, solo tiene reglas
```

---

## Cómo se comunican los servicios

```
        [Cliente - Postman/Frontend]
                    |
               REST/HTTP
                    |
    ┌───────────────┴───────────────┐
    ↓                               ↓
[recargas-auth :3001]       [recargas :3002]
     MongoDB                  MongoDB + Redis
         |                          |
         └────────── gRPC ──────────┘
              auth valida usuarios
                                    |
                                 Kafka
                                    |
                       [gateway :3003] ← próximo servicio
```

---

## Flujo completo de una recarga

```
POST /recargas
Authorization: Bearer eyJ...

1. JwtGuard verifica el token
2. Extrae usuarioId del token
3. Llama por gRPC a recargas-auth: "¿existe y está activo el usuario?"
4. Valida reglas de negocio del dominio:
   - Máximo 3 recargas pendientes por teléfono
   - Monto entre $1.000 y $100.000
   - Operador válido
5. Guarda en MongoDB
6. Publica en Kafka → topic: 'recarga.creada'
7. Retorna la recarga creada → 201
```

---

## Requisitos previos

- Node.js >= 18
- npm >= 9
- `recargas-infra` corriendo (MongoDB, Redis y Kafka disponibles)
- `recargas-auth` corriendo en el puerto `3001`
- NestJS CLI instalado globalmente:
  ```bash
  npm install -g @nestjs/cli
  ```

---

## 🚀 Instalación y ejecución

### 1. Clonar e instalar dependencias

```bash
git clone <url-del-repo>
cd recargas
npm install
```

### 2. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto:

```bash
# Servidor
PORT=3002

# MongoDB
MONGO_URI=mongodb://admin:secret123@localhost:27017/recargas?authSource=admin

# JWT (debe coincidir exactamente con el secret de recargas-auth)
JWT_SECRET=recargas-super-secret-key-2024

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=secret123

# gRPC — dirección del servicio de auth
AUTH_GRPC_URL=localhost:5001

# Kafka
KAFKA_BROKER=localhost:9092
```

### 3. Verificar que la infra está corriendo

```bash
docker ps
# Debes ver: recargas-mongo, recargas-redis y recargas-kafka en estado "running"
```

### 4. Arrancar el servidor

```bash
# Desarrollo (con hot-reload)
npm run start:dev

# Producción
npm run build
npm run start:prod
```

Cuando veas esto, el servidor está listo:

```
[NestFactory] Starting Nest application...
[NestApplication] Nest application successfully started on port 3002
```

---

## 🔌 Endpoints disponibles

Todos los endpoints requieren autenticación JWT:
```
Authorization: Bearer <token_obtenido_de_recargas-auth>
```

| Método | Ruta              | Descripción                           |
|--------|-------------------|---------------------------------------|
| POST   | `/recargas`       | Crear una nueva recarga               |
| GET    | `/recargas`       | Listar todas las recargas del usuario |
| GET    | `/recargas/:id`   | Consultar una recarga por ID          |

### Ejemplos con Postman

**Crear recarga:**
```json
POST http://localhost:3002/recargas
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
Content-Type: application/json

{
  "telefono": "3001234567",
  "monto": 50000,
  "operador": "claro"
}
```

**Listar recargas:**
```
GET http://localhost:3002/recargas
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```

**Consultar una recarga:**
```
GET http://localhost:3002/recargas/id-de-la-recarga
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```

---

## 🧱 Reglas de negocio del dominio

Estas validaciones viven en la capa de dominio y se aplican antes de llegar a la base de datos:

- **Monto:** Entre $1.000 y $100.000
- **Teléfono:** Formato válido colombiano (10 dígitos)
- **Operador:** Solo operadores permitidos (claro, movistar, tigo, etc.)
- **Recargas pendientes:** Máximo 3 por número de teléfono simultáneamente

---

## 📡 Eventos publicados en Kafka

| Topic             | Cuándo se publica            | Payload                                    |
|-------------------|------------------------------|--------------------------------------------|
| `recarga.creada`  | Al crear una recarga exitosa | `{ recargaId, telefono, monto, operador }` |

---

## 🛠️ Scripts disponibles

```bash
npm run start:dev     # Desarrollo con hot-reload
npm run start:debug   # Desarrollo con debugger
npm run build         # Compilar a JavaScript
npm run start:prod    # Producción (requiere build previo)
npm run test          # Tests unitarios
npm run test:e2e      # Tests end-to-end
npm run test:cov      # Tests con cobertura
npm run lint          # Linting con ESLint
npm run format        # Formatear código con Prettier
```

---

## 📦 Dependencias principales

```bash
npm install \
  @nestjs/mongoose mongoose \
  @nestjs/jwt passport-jwt @nestjs/passport passport \
  @types/passport-jwt \
  @nestjs/cache-manager cache-manager \
  cache-manager-redis-yet redis \
  @nestjs/config \
  @nestjs/microservices \
  @grpc/grpc-js @grpc/proto-loader \
  kafkajs \
  class-validator class-transformer \
  @types/bcrypt
```

---

## ⚠️ Notas importantes

- `JWT_SECRET` debe ser **exactamente igual** al de `recargas-auth`. Si no coincide, el guard rechazará todos los tokens.
- Este servicio **no tiene login propio**. Solo valida tokens emitidos por `recargas-auth`.
- `recargas-auth` debe estar corriendo para que gRPC funcione. Si auth no responde, las recargas no se pueden crear.
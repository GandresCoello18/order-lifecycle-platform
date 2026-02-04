# Order Lifecycle Platform

Plataforma backend de microservicios con arquitectura orientada a eventos usando NestJS, NX Monorepo, Redis + BullMQ y PostgreSQL.

## 🏗️ Arquitectura

### Microservicios
- **api-gateway**: Punto de entrada único, valida JWT y enruta requests
- **auth-service**: Autenticación (login/register) con JWT
- **order-service**: Gestión de órdenes, emite eventos OrderCreated
- **inventory-service**: Reserva de inventario, escucha OrderCreated
- **payment-service**: Procesamiento de pagos, escucha OrderCreated
- **notification-service**: Notificaciones, escucha OrderConfirmed/OrderCancelled

### Librerías Compartidas
- **event-contracts**: Contratos de eventos, tipos y enums
- **shared-logger**: Logger estructurado compartido

## 🚀 Inicio Rápido

### Prerrequisitos
- Docker y Docker Compose
- Node.js 20+ (para desarrollo local)

### Levantar con Docker Compose

```bash
docker-compose up --build
```

Esto levantará:
- Redis (puerto 6379)
- PostgreSQL para auth-service (puerto 5432)
- PostgreSQL para order-service (puerto 5433)
- Todos los microservicios
- API Gateway (puerto 3000)

### Desarrollo Local

```bash
# Instalar dependencias
npm install

# Construir el proyecto
npm run build

# Ejecutar un servicio
nx serve auth-service
nx serve order-service
# etc.
```

## 📡 Endpoints

### API Gateway (puerto 3000)

#### Autenticación (públicos)
- `POST /auth/register` - Registrar usuario
- `POST /auth/login` - Iniciar sesión

#### Órdenes (requieren JWT)
- `POST /orders` - Crear orden
- `GET /orders/:id` - Obtener orden
- `POST /orders/:id/cancel` - Cancelar orden

## 🔄 Flujo de Eventos

1. **Usuario crea orden** → `POST /orders` con JWT
2. **order-service** crea orden con estado PENDING y emite `OrderCreated`
3. **inventory-service** y **payment-service** escuchan `OrderCreated`
4. Ambos servicios procesan y emiten:
   - `InventoryReserved` o `InventoryReservationFailed`
   - `PaymentCompleted` o `PaymentFailed`
5. **order-service** escucha estos eventos y decide:
   - Si ambos exitosos → `OrderConfirmed`
   - Si alguno falla → `OrderCancelled`
6. **notification-service** escucha confirmación/cancelación y envía notificación

## 🗄️ Bases de Datos

Cada servicio tiene su propia base de datos PostgreSQL:
- `auth_db` - Usuarios y autenticación
- `order_db` - Órdenes

## 🔐 Autenticación

- Email + password (simple, sin OAuth)
- JWT firmado
- Sin refresh tokens (por ahora)

## 📦 Colas

Usando BullMQ con Redis:
- `order` - Eventos de órdenes
- `inventory` - Eventos de inventario
- `payment` - Eventos de pago
- `notification` - Eventos de notificaciones

## 🛠️ Stack Tecnológico

- Node.js + TypeScript
- NestJS
- NX Monorepo
- Redis + BullMQ
- PostgreSQL
- Docker + Docker Compose

## 📝 Notas

- Los servicios se comunican internamente por eventos (BullMQ)
- Solo el API Gateway expone puertos al exterior
- Todos los servicios están en la misma red Docker
- Redis es compartido para todas las colas


## 👨‍💻 Autores ✒️

- **Andrés Coello Goyes** - _SOFTWARE ENGINEER_ - [Andres Coello](https://linktr.ee/gandrescoello)

#### 🔗 Links

[![portfolio](https://img.shields.io/badge/my_portfolio-000?style=for-the-badge&logo=ko-fi&logoColor=white)](https://andres-coello-goyes.vercel.app/)
[![linkedin](https://img.shields.io/badge/linkedin-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/andrescoellogoyes/)
[![twitter](https://img.shields.io/badge/twitter-1DA1F2?style=for-the-badge&logo=twitter&logoColor=white)](https://x.com/acoellogoyes)

## 🙏 Expresiones de Gratitud 🎁

- Pásate por mi perfil para ver algún otro proyecto 📢
- Desarrollemos alguna app juntos, puedes escribirme en mis redes
- Muchas gracias por pasarte por este proyecto 🤓

---

⌨️ con ❤️ por [Andres Coello Goyes](https://linktr.ee/gandrescoello) 😊

<img width="400" height="400" alt="1764558900283" src="https://github.com/user-attachments/assets/cde88968-7856-49ec-bdb1-53a82bf9caa3" />


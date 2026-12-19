# PRD — Novedades Leonel

## Original problem statement
Aplicación integral para 'Novedades Leonel': venta de artículos (ropa, electrónica, juguetes) y venta de cenas.
Requisitos clave: inventario sin códigos (solo por nombre, stock por 2 locales), sistema de cenas estilo Soft
Restaurant / Rappi con panel admin en tiempo real, programa de lealtad por puntos, módulo de rifas con sorteos,
diseño responsive profesional y limpio.

## User choices (Feb 2026)
- Auth: solo admin (clientes navegan sin cuenta)
- Notificaciones: polling en panel admin (cada 5s + sonido toast)
- Pagos: solo efectivo / al recibir
- Lealtad: 1 punto por peso gastado (entrega confirma puntos), tiers Bronce/Plata/Oro
- Rifas: vista pública + sorteo aleatorio automático
- Branding: logo zebra del negocio (cian #0EA5E9, rojo #DC2626, amarillo #FACC15)

## User personas
1. Cliente final — pide cenas online, ve productos, consulta puntos, participa en rifas
2. Personal/Encargado — recibe pedidos, acepta/rechaza, gestiona disponibilidad de platillos
3. Administrador Leonel — controla inventario, sortea rifas, ajusta puntos, consulta métricas

## Architecture
- **Backend**: FastAPI + Motor (MongoDB), JWT (bcrypt) sólo para admin, cookies httpOnly + Bearer fallback
- **Frontend**: React 19 + react-router 7 + Tailwind 3 (Plus Jakarta Sans + Fraunces) + Shadcn UI + lucide-react + sonner
- **Estado público**: carrito en localStorage (`nl_cart_v1`)
- **Polling admin**: 5s en pedidos, 6s en dashboard

## What's been implemented (May 2026)
### Backend (`/api`)
- Auth: `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- Public: `GET /products` (filtros category/q), `GET /dishes`, `POST /orders`, `GET /orders/lookup`, `GET /loyalty/{phone}`, `GET /raffles`, `POST /raffles/{id}/enter`
- Admin: CRUD completo de products, dishes, raffles; PATCH availability platillo; status workflow pedidos con acreditación de puntos; ajuste manual de puntos; sorteo aleatorio; `/admin/stats`
- Seed automático: admin + 6 platillos + 6 productos + 1 rifa demo

### Frontend
- Storefront público: Home, Cenas (carrito + checkout), Tienda (filtros + búsqueda), Rifas (participación), Mis Puntos
- Panel admin (responsive con sidebar lg + bottom nav móvil): Dashboard, Pedidos (polling + accept/reject + entregar), Menú cenas (toggle availability), Inventario (búsqueda nombre + stock 2 locales), Lealtad (lista + ajuste puntos), Rifas (CRUD + sorteo + ver participantes)
- Brand identity: cebra zebra logo, paleta cian/rojo/amarillo, rayas decorativas

### Testing
- 31/31 backend tests pasaron (pytest suite en `/app/backend/tests/test_backend.py`)
- Sin issues críticos

## Backlog / Next phase
### P0 (none — all core complete)

### P1 (post-launch enhancements)
- WebSocket / SSE para pedidos en tiempo real (reemplazar polling)
- Notificaciones por WhatsApp al cliente cuando se acepta/rechaza pedido (Twilio/Meta WA)
- Exportar reportes diarios CSV (ventas, top productos)
- Roles adicionales: encargado de local vs admin total
- Foto upload directo (no solo URL) para productos/platillos
- Filtro de "stats hoy" real (actualmente acumulado)

### P2 (futuro)
- Integración Stripe / pago en línea
- App PWA con instalación
- Códigos QR para mesa/local (delivery vs comer ahí)
- Programa referidos
- Dashboard de tendencias con gráficos (recharts)

## Credentials
Ver `/app/memory/test_credentials.md`.

# Church Announcements Web

Frontend del sistema de anuncios para iglesia adventista — Next.js 15, TypeScript, Tailwind CSS, NextAuth, React Query.

## Stack

- **Next.js 15** — App Router + Server Components + Server Actions
- **TypeScript** — tipado estricto alineado con el backend .NET
- **Tailwind CSS** — estilos utilitarios
- **NextAuth v5** — autenticación JWT custom integrada con la API .NET
- **TanStack React Query** — caché y sincronización de datos del servidor
- **React Hook Form + Zod** — validación de formularios
- **Sonner** — notificaciones toast
- **Lucide React** — iconos

## Estructura

```
app/
├── (public)/           # Sin autenticación — SEO, sitio web iglesia
│   ├── page.tsx        # Home con anuncios y eventos
│   ├── anuncios/       # Anuncios públicos
│   ├── eventos/        # Próximos eventos
│   └── pantalla/       # Modo TV fullscreen (auto-slideshow)
├── (admin)/            # Requiere JWT — panel de gestión
│   ├── dashboard/      # Resumen general
│   ├── ministerios/    # CRUD ministerios
│   ├── eventos/        # CRUD eventos
│   ├── anuncios/       # CRUD anuncios + publicar
│   └── usuarios/       # Gestión usuarios (solo Pastor)
├── login/              # Formulario de ingreso
└── api/auth/           # NextAuth handlers
```

## Inicio rápido (Windows)

```bash
# 1. Clonar
git clone https://github.com/yilmarvegag/church-announcements-web
cd church-announcements-web

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con la URL de tu API .NET

# 4. Ejecutar en desarrollo
npm run dev
# → http://localhost:3000
```

## Variables de entorno

| Variable | Descripción |
|---|---|
| `NEXT_PUBLIC_API_URL` | URL base de la API .NET (ej: `https://localhost:7100`) |
| `NEXTAUTH_URL` | URL de la app (ej: `http://localhost:3000`) |
| `NEXTAUTH_SECRET` | Clave secreta — genera con `openssl rand -base64 32` |
| `NEXT_PUBLIC_APP_NAME` | Nombre de la iglesia |

## Deploy en Vercel

```bash
# Instalar CLI
npm i -g vercel

# Login y deploy
vercel login
vercel --prod
```

Configurar variables de entorno en el dashboard de Vercel.

## Rutas públicas (sin auth)

| Ruta | Descripción |
|---|---|
| `/` | Home — anuncios y próximos eventos |
| `/anuncios` | Lista de anuncios activos |
| `/eventos` | Próximos eventos |
| `/pantalla` | Modo TV — slideshow automático |

## Rutas admin (requieren JWT)

| Ruta | Roles |
|---|---|
| `/dashboard` | Todos |
| `/ministerios` | Todos / CRUD: Pastor |
| `/eventos` | Ver: todos / CRUD: Pastor, Anciano, Director |
| `/anuncios` | Ver: todos / CRUD: Pastor, Anciano, Director / Publicar: Pastor, Anciano |
| `/usuarios` | Solo Pastor |

## Autor

**Yilmar Vega** — Full Stack Developer
- GitHub: https://github.com/yilmarvegag
- LinkedIn: https://www.linkedin.com/in/yilmarvegag/

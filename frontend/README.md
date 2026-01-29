# Medical System Frontend

Sistema médico - Frontend con Next.js

## Instalación

```bash
cd frontend
npm install
```

## Configuración

1. Copia el archivo `.env.local.example` a `.env.local`
2. Configura las variables de entorno según tu entorno

## Variables de Entorno

- `NEXT_PUBLIC_API_URL`: URL base del backend (ej: http://localhost:5000)
- `NEXT_PUBLIC_API_BASE_PATH`: Ruta base de la API (default: /api)

## Ejecutar

```bash
# Modo desarrollo
npm run dev

# Build para producción
npm run build

# Ejecutar producción
npm start
```

## Estructura

```
frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx      # Layout principal
│   │   └── page.tsx        # Página de inicio
│   ├── config/
│   │   └── api.config.ts   # Configuración de la API
│   └── services/
│       └── api.service.ts  # Servicio HTTP para consumir la API
├── .env.local              # Variables de entorno (no subir a git)
├── .env.local.example      # Ejemplo de variables de entorno
├── .gitignore
├── next.config.js          # Configuración de Next.js
├── package.json
└── tsconfig.json           # Configuración de TypeScript
```

## Uso del servicio API

```typescript
import { apiService } from '@/services/api.service';
import { API_ENDPOINTS } from '@/config/api.config';

// Ejemplo de uso
const fetchData = async () => {
  try {
    const response = await apiService.get(API_ENDPOINTS.PACIENTES.GET_ALL);
    console.log(response.data);
  } catch (error) {
    console.error('Error:', error);
  }
};
```

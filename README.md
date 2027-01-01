# Portafolio de Erick Mata Torres

Sitio personal en Angular 22, TypeScript y SCSS. Incluye temas claro y oscuro, navegación por teclado, cuatro ejemplos interactivos con datos ficticios y descargas del CV visual y ATS en dos idiomas.

## Desarrollo

Probado con Node.js 24.24.0 y npm 11.21.3. Desde la raíz del repositorio ejecuta lo siguiente.

```powershell
npm ci
npm start
```

Abre [localhost:4200](http://localhost:4200). El selector de idioma actualiza la URL. Usa `?lang=es` o `?lang=en` para compartir un idioma específico. Sin el parámetro se utiliza la última preferencia o español en la primera visita.

## Mantenimiento

- Edita proyectos, experiencia, tecnologías y rutas de los CV en `src/app/data/portfolio.data.ts`. Cada texto admite español e inglés. Los proyectos con `example` se muestran como destacados.
- Los ejemplos de `src/app/sections/projects/sample.component.*` son simulaciones aisladas sin conexión a sistemas externos. Usa solo datos de demostración.
- El componente de portada dibuja una figura 3D sobre Canvas. Se puede girar con el puntero, las flechas o el control de giro.
- Reemplaza los PDF en `public/assets/documents/` conservando sus nombres. Los archivos de Word quedan fuera del sitio público.
- El formulario crea un borrador local mediante `mailto`. La persona decide si lo envía desde su cliente de correo.
- Las fuentes DM Sans y DM Mono se sirven desde el sitio. Sus licencias están en `public/assets/fonts/`.

## Compilar y validar

```powershell
npm run build:production
node --test tests/production.test.mjs
```

Netlify usa el comando y la carpeta de publicación de `netlify.toml`. La salida web queda en `dist/MiPortafolioAngular/browser`. Verifica ambos temas, los filtros, la apertura y el cierre con Escape de los ejemplos y las cuatro descargas después de desplegar.

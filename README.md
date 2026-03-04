# TFG PoC — Deno Fresh

Web interactiva para presentar el flujo de desarrollo de tu TFG a los
examinadores. Estilo Kubernetes dark.

## 🚀 Arrancar en local

### 1. Instalar Deno

```bash
curl -fsSL https://deno.land/install.sh | sh
# o en Windows:
irm https://deno.land/install.ps1 | iex
```

### 2. Ejecutar en modo desarrollo

```bash
deno task start
```

Abre http://localhost:8000

### 3. Build de producción

```bash
deno task build
deno task preview
```

## 📁 Estructura del proyecto

```
tfg-poc/
├── routes/
│   ├── _app.tsx        # Layout HTML global
│   └── index.tsx       # Página principal (SSR)
├── islands/
│   └── TFGEditor.tsx   # Toda la lógica interactiva (client-side)
├── static/
│   └── styles.css      # Estilos globales (temática Kubernetes)
├── fresh.config.ts
├── fresh.gen.ts        # Manifest auto-generado
├── deno.json
├── dev.ts
└── main.ts
```

## ✏️ Uso

- **Hero**: Haz clic en título, descripción, autor, tutor y año para editarlos.
- **Nuevo bloque**: Añade pasos de 4 tipos:
  - 📝 **Texto** — descripción libre
  - 🖼️ **Imagen** — drag & drop o selector de archivo
  - ⎈ **Texto + Imagen** — combo
  - 💻 **YAML/Código** — snippets con fuente monospace
- **Reordenar**: Botones ↑↓ en cada bloque.
- **Exportar**: Genera un `.html` estático para compartir sin servidor.

## 🏗️ Arquitectura Fresh

- `routes/` → SSR (server-side rendering, Deno)
- `islands/` → Hidratación client-side (Preact + Signals)
- Solo el island `TFGEditor` se envía al cliente, el resto es HTML estático.

<!-- SPDX-FileCopyrightText: 2026 La Agencia contributors -->
<!-- SPDX-License-Identifier: MIT -->

# La Agencia — Desktop (Tauri)

Esta es la opción para personas que no deberían tener que abrir una terminal ni
recordar una URL local. Al abrir el icono:

1. se inicia un sidecar autocontenido en loopback;
2. se crea una sesión local aleatoria;
3. la ventana espera el health check y abre la oficina;
4. si el runtime cae, se reintenta como máximo cinco veces;
5. al cerrar la app, se detiene el proceso hijo.

Una segunda apertura enfoca la ventana existente. No abre otra oficina.

## Requisitos para compilar

- [Rust](https://rustup.rs/) + Cargo
- Node 20.19+ y npm
- Dependencias nativas de Tauri para el sistema operativo

## Desarrollo

```bash
# desde la raíz
npm install
npm run desktop:dev
```

El comando compila web+API, genera el ejecutable Node para el target actual y
abre Tauri.

## Instalador local

```bash
npm run desktop:build
```

Los artefactos quedan en `src-tauri/target/release/bundle/`. Los builds locales
no están firmados por una identidad de plataforma. El shell conserva el updater
con verificación criptográfica, pero no instala ni reinicia automáticamente: una
actualización requiere una decisión humana y un paquete firmado.

El comando local desactiva únicamente la generación de artefactos firmados del
updater para que el instalador se pueda probar sin secretos de release. El
workflow `desktop-release.yml` mantiene esa generación activa y falla cerrado
si faltan las claves de firma.

## Plataformas soportadas

- Windows x64 (`windows-latest` en CI).
- macOS Intel x86_64 (`macos-15-intel` en CI).
- macOS Apple Silicon arm64 (`macos-14` en CI).

Cada runner verifica `process.arch` antes de construir el sidecar. Un build
exitoso en una arquitectura no certifica las otras: el workflow de release
empaqueta, instala y arranca cada variante de macOS por separado.

## Componentes empaquetados

- `agency-runtime`: Node autocontenido generado con `@yao-pkg/pkg`.
- `resources/web`: UI de producción servida por Hono.
- `resources/agents`: definiciones locales de agentes.
- Shell Tauri: ciclo de vida, ventana, instancia única y recuperación.

El paquete escucha únicamente en `127.0.0.1` y elige un puerto efímero libre. La
URL con el token de arranque se consume una vez y se reemplaza por una cookie
`HttpOnly`.

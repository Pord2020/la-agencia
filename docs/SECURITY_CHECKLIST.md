<!-- SPDX-FileCopyrightText: 2026 La Agencia contributors -->
<!-- SPDX-License-Identifier: MIT -->

# Checklist de seguridad de La Agencia

Auditoría local ejecutada el 17 de agosto de 2026 sobre `apps/server`,
`apps/web`, `apps/desktop`, `packages/shared`, `scripts` y workflows. El
alcance es el runtime local de un solo dueño; no se debe leer como una
garantía de multi-tenancy.

| # | Control | Estado | Evidencia y límite explícito |
|---|---|---|---|
| 1 | Secretos fuera del código | PASS | `.gitignore` excluye `.env*`, los settings públicos solo exponen `hasKey`, el guardado elimina `llm.apiKey` y la migración también sanea el backup. El chequeo de secretos y el `npm audit` forman parte de `npm run check`. |
| 2 | Autenticación real | PASS local | Todas las rutas `/api/*`, salvo health y bootstrap, exigen cookie `agency_session` HttpOnly/SameSite y token validado en backend. Es una sesión del dueño del proceso local, no cuentas multiusuario. |
| 3 | Validación de inputs | PASS | Payloads JSON y parámetros sensibles usan esquemas Zod estrictos; hay límite de body de 256 KB, límites de texto/listas y rutas canonicalizadas para workspaces. |
| 4 | Control de acceso por objeto | PASS local / límite conocido | La sesión local única no permite que otro usuario lea un proyecto; operaciones, permisos, instalaciones y recursos comprueban el `projectId` asociado. No existe todavía un modelo de usuarios/organizaciones para afirmar aislamiento multi-tenant. |
| 5 | Rate limiting | PASS | Hay buckets por ámbito y señales de cliente para sesión, lectura, escritura, chat, SSE y trabajos pesados. Responde `429`, `Retry-After` y código estable `RATE_LIMITED`; hay prueba de ráfaga en servidor. |
| 6 | Manejo de errores | PASS | Las respuestas públicas usan códigos/mensajes estables; no devuelven `error.message`, `flatten()` ni stacks. Logs y salidas de verificación pasan por redacción de secretos. |
| 7 | Índices de base de datos | N/A / mitigado | La versión actual no usa SQL: persiste JSON atómico. El índice de proyectos mantiene un `Map` por id con invalidación por `mtime/size`, y el ledger limita muestras diarias a 10.000. Una futura base SQL necesitará migraciones e índices medidos. |
| 8 | Control de costos | PASS con estimación | Las llamadas directas con API key tienen tope diario configurable (`dailyApiBudgetUsd`, por defecto USD 25) y cada request limita tokens (`maxRequestTokens`, por defecto 12.000). `/api/cost/today` muestra tope/restante; el costo es estimado y las suscripciones no se convierten en cobro real. |
| 9 | Backups y restauración | PASS local / sin off-site | `config.json` y estados JSON se escriben atómicamente con `.bak` recuperable; la migración de secretos evita copiar claves antiguas. Hay pruebas de recuperación y de backup saneado. No hay todavía backup remoto programado ni simulacro contra pérdida total del equipo. |
| 10 | Logs | PASS local | Eventos estructurados JSON con timestamp, nivel y evento; no se escriben stacks ni secretos conocidos. La verificación redirige `HOME`, `TMP` y entorno a un sandbox temporal. Falta integración externa de observabilidad. |
| 11 | HTTPS y CORS | PASS para el alcance local | El API escucha loopback, valida origen contra allowlist y usa cookie SameSite Strict. La exposición pública solo ocurre por compartir explícito con TTL; el túnel gestiona HTTPS. No se ofrece un API público permanente. |
| 12 | Staging | PASS local / pendiente de operación remota | El flujo separa workspace de staging, staging de coding y producción; no se toca producción ni datos reales en esta validación. Falta un entorno remoto institucional con backups y promoción aprobada. |

## Comandos de verificación

```bash
npm run check
npm run test:e2e
```

El primer comando reúne formato, lint, REUSE/SPDX, catálogo, tipos, pruebas,
build, licencias y auditoría de dependencias. La prueba E2E debe ejecutarse
contra el runtime local levantado por el propio proyecto; un `200` aislado no
demuestra autenticación, permisos, costos ni restauración.

## Riesgos que siguen abiertos

- La sesión es deliberadamente single-owner. Para equipos o SaaS hace falta
  identidad persistente, ownership por objeto, invitaciones y pruebas A/B. El
  bearer de bootstrap es replayable mientras vive el proceso y debe convertirse
  en nonce de un solo uso si la superficie deja de ser estrictamente local.
- El backup local protege contra corrupción de un archivo, no contra pérdida,
  ransomware o falla del equipo. El backup remoto requiere una decisión de
  infraestructura y retención.
- Los workflows todavía usan tags mutables en acciones de terceros; antes de
  una release institucional deben fijarse a commits SHA completos y actualizarse
  mediante un proceso controlado.
- El empaquetado desktop necesita matrices y smoke tests por Windows x64,
  macOS Intel y macOS Apple Silicon antes de considerarse release público.

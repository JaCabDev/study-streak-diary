# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no
aporte.
## Estado actual
- Repo Git inicializado en rama `main`, con identidad local propia (distinta de la global).
- Repo público `study-streak-diary`: remote `origin` configurado, primer commit subido; trabajo posterior en local sin push.
- v1 + mejor racha + asignaturas configurables + modo oscuro + total de minutos de esta semana + días estudiados este mes funcionando.
- Rediseño visual aplicado y aprobado: paleta original + llama pixel art animada.
- Sesiones: fecha, asignatura (seleccionada), minutos; lista, rachas, minutos semanales y días del mes visibles.
- Datos en localStorage: sesiones (`diarioEstudioSesiones`, `{ id, fecha, tema, minutos }`), asignaturas (`diarioEstudioConfiguracion`), tema visual (`diarioEstudioTema`).
## Decisiones (y por qué)
- Sin backend ni dependencias: abrir con doble clic.
- Fecha editable: permite registrar días pasados.
- Mejor racha calculada desde sesiones guardadas; fechas futuras no cuentan.
- "Esta semana" = lunes a domingo en fecha local; se suman los minutos de todas las sesiones desde el lunes hasta hoy (futuras excluidas). Se muestra en la tarjeta de racha.
- "Este mes" = días únicos con sesión del día 1 del mes actual a hoy (fecha local); varias sesiones un mismo día cuentan 1 día, futuras excluidas. Tercera línea de la tarjeta de racha.
- Asignaturas libres (sin ciclos), precargadas las iniciales confirmadas; el usuario puede añadir/quitar. Las 20 primeras van como botones y el resto en "Otros".
- "Tema" se guarda como texto en la sesión para mantener compatibilidad con datos antiguos.
- Rediseño conservando la **paleta original** (índigo + naranja; al usuario no le gustó el papel/verde) pero con composición nueva: encabezado a la izquierda, racha y formulario en dos columnas, 3 estadísticas en fila, sin sombras. La 🔥 se sustituyó por llama pixel art animada de 16×16 (4 tonos, 4 fotogramas, chispas) en `<canvas>`, quieta con `prefers-reduced-motion`. Sin etiqueta `v1.01` (descartada).
## Aprendizajes y errores a evitar
- Mantener fechas en local (nunca `toISOString()` ni `new Date("AAAA-MM-DD")`).
- No cambiar claves/formato de `diarioEstudioSesiones` sin migración.
- Comandos en `.opencode/commands/` (ej. `/feature`) solo se cargan si la ubicación de la sesión es esta carpeta; escribir `cd` en el chat no mueve la sesión (hay que moverla o abrir `opencode` aquí). No hace falta reiniciar: recarga automática / `/reload`.
- Skills en `.agents/skills/` (`local-dates`, `web-design-guidelines`) sí se cargan; el `description` del frontmatter debe ir en **una sola línea**, si no OpenCode descarta el archivo.
- Node instalado en `C:\Program Files\nodejs` (winget); PowerShell tiene `ExecutionPolicy=Restricted`, así que usar `& "C:\Program Files\nodejs\npx.cmd"` o `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
## Próximos pasos
- Confirmar el rediseño con `git`: commit en `redesign`, `git switch main` + `git merge redesign` (sin push).
- Decidir si se versionan `.agents/skills/web-design-guidelines/` y `skills-lock.json`.
- Confirmar/ajustar nombre exacto de "Empresa e iniciativa emprendedora" si hace falta. 

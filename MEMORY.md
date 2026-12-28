# MEMORY.md — Diario de Estudio
Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no
aporte.
## Estado actual
- Repo Git inicializado en rama `main`, con identidad local propia (distinta de la global).
- Nombre elegido para el repo público: `study-streak-diary` (aún sin remote).
- v1 + mejor racha + asignaturas configurables + modo oscuro + total de minutos de esta semana funcionando.
- Sesiones: fecha, asignatura (seleccionada), minutos; lista, rachas y minutos semanales visibles.
- Datos en localStorage: sesiones (`diarioEstudioSesiones`, `{ id, fecha, tema, minutos }`), asignaturas (`diarioEstudioConfiguracion`), tema visual (`diarioEstudioTema`).
## Decisiones (y por qué)
- Sin backend ni dependencias: abrir con doble clic.
- Fecha editable: permite registrar días pasados.
- Mejor racha calculada desde sesiones guardadas; fechas futuras no cuentan.
- "Esta semana" = lunes a domingo en fecha local; se suman los minutos de todas las sesiones desde el lunes hasta hoy (futuras excluidas). Se muestra en la tarjeta de racha.
- Asignaturas libres (sin ciclos), precargadas las iniciales confirmadas; el usuario puede añadir/quitar. Las 20 primeras van como botones y el resto en "Otros".
- "Tema" se guarda como texto en la sesión para mantener compatibilidad con datos antiguos.
## Aprendizajes y errores a evitar
- Mantener fechas en local (nunca `toISOString()` ni `new Date("AAAA-MM-DD")`).
- No cambiar claves/formato de `diarioEstudioSesiones` sin migración.
- Comandos en `.opencode/commands/` (ej. `/feature`) solo se cargan si la ubicación de la sesión es esta carpeta; escribir `cd` en el chat no mueve la sesión (hay que moverla o abrir `opencode` aquí). No hace falta reiniciar: recarga automática / `/reload`.
## Próximos pasos
- Confirmar/ajustar nombre exacto de "Empresa e iniciativa emprendedora" si hace falta. 

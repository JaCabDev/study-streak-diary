# AGENTS.md — Diario de Estudio
Web estática para registrar sesiones de estudio y motivarse viendo la racha de días
seguidos. Proyecto didáctico: el código debe poder entenderlo alguien que empieza a
programar.
## Stack y estructura
- HTML, CSS y JavaScript puros: sin frameworks, librerías, npm, bundler ni build.
- `index.html` (estructura), `styles.css` (estilos), `app.js` (lógica y datos).
- Debe funcionar abriendo `index.html` con doble clic (`file://`): nada de módulos ES
(`type="module"`), `fetch` a archivos locales ni nada que requiera servidor.
## Convenciones
- Textos de la interfaz en español.
- Código simple, nombres descriptivos y comentarios solo donde aporten.
- Diseño limpio y responsive; cualquier pantalla nueva debe verse bien en el móvil.
- Las primeras 20 asignaturas se muestran como botones; el resto aparece en el desplegable "Otros".
## Datos
- localStorage, clave `diarioEstudioSesiones`: array de objetos `{ id, fecha: "AAAA-MM-DD", tema, minutos }`.
- Configuración de asignaturas en localStorage, clave `diarioEstudioConfiguracion`: `{ asignaturas: ["..."] }`. El usuario puede añadir/quitar asignaturas; se precargan unas iniciales la primera vez.
- Preferencia de tema visual en localStorage, clave `diarioEstudioTema`: `"claro"` o `"oscuro"`.
- `id` se usa para ordenar sesiones del mismo día (la más reciente guardada aparece antes).
- Si cambias la clave o la forma de los datos, mantén compatibilidad con lo ya guardado o el usuario perderá sus sesiones.
## Fechas y racha (fácil equivocarse)
- Trabaja siempre con la fecha local del usuario. Nunca uses `toISOString()` ni `new
Date("AAAA-MM-DD")`: se interpretan en UTC y desplazan el día.
- Racha = días consecutivos con al menos 1 sesión que terminan hoy. Si hoy no hay sesión
pero ayer sí, la racha sigue viva y se cuenta desde ayer.
- Mejor racha = máximo de días consecutivos con al menos 1 sesión conseguido nunca (días únicos, fecha local). Las fechas futuras no cuentan.
- Varias sesiones el mismo día cuentan como un solo día. Las fechas futuras no suman.
- Total semanal = suma de minutos de todas las sesiones de lunes a hoy (fecha local); las fechas futuras no suman.
- Días del mes = días únicos con al menos 1 sesión del día 1 del mes actual a hoy (fecha local); las fechas futuras no cuentan.
## Forma de trabajar
- Haz solo lo que se pide: no añadas funcionalidades por tu cuenta.
- Cambios pequeños y enfocados; no reescribas lo que ya funciona.
- Al terminar, resume qué has cambiado y cualquier decisión que deba revisar.
## Comandos
- Tests: `node --test`
## Reglas
- Lee `docs/constitution.md` y la spec activa (`specs/NNN-*/`) antes de tocar código. 
## Límites
- ✅ Siempre: respetar las reglas de fechas y racha, mantener los textos en español.
- ⚠️ Pregunta antes: crear archivos nuevos, cambiar el formato de los datos guardados.
- 🚫 Nunca: añadir dependencias, frameworks o un paso de build.
- ✅ Siempre: actualizar `MEMORY.md` al terminar cada tarea. 

## Verificación
- No hay tests automáticos. Después de cada cambio, verifica con el MCP de Chrome
DevTools: abre `index.html`, prueba la funcionalidad, revisa la consola y comprueba la
vista móvil. 
- Para empezar de cero: DevTools → Application → Local Storage → borrar la clave
`diarioEstudioSesiones`.
## Memoria
- Al empezar, lee `MEMORY.md` para conocer el estado del proyecto y las decisiones
tomadas.
- Al terminar una tarea, actualízalo: estado actual, decisiones importantes (con su
porqué) y errores a evitar.
- Mantenlo breve (máximo ~50 líneas): resume o elimina lo que ya no aporte.
- Si algo se convierte en una regla permanente, propón moverlo a `AGENTS.md` en lugar de
dejarlo en la memoria.
- No guardes nunca datos sensibles (claves, tokens, datos personales). 


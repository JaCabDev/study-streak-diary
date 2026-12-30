# Diario de Estudio

Aplicación web para registrar sesiones de estudio y mantener la motivación con una racha de días, un mapa de actividad y un radar de habilidades.

**[Pruébala aquí](https://jacabdev.github.io/study-streak-diary/)** · o abre `index.html` con doble clic, sin instalar nada.

![Pestaña Hoy en modo claro, con la racha y el formulario de sesión](docs/captura-ModoClaro.png)

- **HTML, CSS y JavaScript puros:** sin dependencias ni build.
- **104 tests** sobre la lógica, separada de la interfaz.
- **Responsive desde 320 px**, con modo claro y oscuro y pestañas accesibles por teclado.
- **Desarrollada con Spec-Driven Development (SDD) e IA:** specs, planes y tareas en `specs/`.

## Cómo se hizo

El objetivo era aprender a dirigir agentes de IA con SDD: primero se especifica y se revisa, después se programa y se valida. **El código lo escribieron agentes de IA bajo mi supervisión.** Yo decidí qué construir, resolví las dudas, aprobé specs y planes y validé el resultado.

| Del curso de desarrollo con IA | Añadido por mí |
| --- | --- |
| Registro de sesiones, racha y estadísticas | Radar de habilidades por asignatura y grupo |
| Mapa de calor | Pestañas |
| Regla de usar siempre la fecha local | Lógica de rachas extraída y con tests |
| Flujo de trabajo con agentes | Paleta del modo claro y mapa adaptable al ancho |

### Un ejemplo: la racha sin tests

En una revisión salió que la racha, la función principal, no tenía ningún test. La convertí en una spec propia. El agente proponía mantener el comportamiento antiguo con datos corruptos; lo descarté y fijé una única regla de sesión válida: fecha real, no futura y al menos 1 minuto. Ahora la usan la racha, las estadísticas, la experiencia y el historial, así que no pueden contradecirse.

### Otra decisión

Cuando una revisión encontraba un fallo anterior, como el mapa que ensanchaba la página, decidí arreglarlo dentro de la spec en curso en lugar de dejarlo para después.

![Pestaña Progreso en modo oscuro, con el mapa de actividad y el radar](docs/captura-ModoOscuro.png)

## Funcionalidades

- **Hoy:** racha actual y mejor racha, minutos de la semana, días del mes y registro de sesiones.
- **Progreso:** actividad de los últimos 84 días y radar con experiencia según minutos, dificultad y racha.
- **Asignaturas:** añadir, quitar y configurar dificultad y grupo.
- **Historial:** todas las sesiones registradas.

## Tests

Requiere Node.js, sin instalar paquetes:

```
node --test
```

## Estructura

```
index.html, styles.css   Página y estilos
app.js                   Interfaz: eventos, formulario y dibujo
streak-logic.js          Rachas, estadísticas e historial
heatmap-logic.js         Mapa de calor
skills-logic.js          Habilidades y radar
tabs-logic.js            Navegación por teclado
tests/                   Pruebas de la lógica
specs/                   Spec, plan y tareas
docs/                    Constitución y capturas
```

## Límites conocidos

- Los datos se guardan solo en el navegador (`localStorage`): no se sincronizan y se pierden si se borran los datos del sitio.
- Todavía no se pueden exportar ni importar.

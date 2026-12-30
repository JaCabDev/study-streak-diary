# Spec 004 — Lógica de rachas con tests
Estado: implementada

## Contexto y objetivo
La racha es la función principal del Diario de Estudio, pero sus cálculos (racha actual, mejor racha, minutos de esta semana y días estudiados este mes) están mezclados con la interfaz, leen el reloj del sistema por dentro y no tienen ninguna prueba automática. Además, la experiencia (XP) de las habilidades calcula los días seguidos por su cuenta, con un código parecido pero separado y con otra regla para descartar sesiones.

Objetivo: sacar estos cuatro cálculos a lógica pura con «hoy» como dato de entrada, cubrirlos con pruebas automáticas (incluidos los casos delicados de fechas), usar una sola regla de sesión válida y que la XP use el mismo cálculo de días seguidos. **Con datos válidos, nada de lo que ve el usuario cambia.** Solo cambia el resultado con datos corruptos (que la interfaz no permite guardar, incluidas las sesiones de 0 minutos): a partir de ahora se ignoran en estos cálculos.

## Usuarios
- **Estudiante:** no nota ningún cambio con los datos que guarda la aplicación; sigue viendo los mismos números.
- **Quien mantiene el proyecto** (y quien revisa el código): necesita poder comprobar con pruebas que las rachas y las estadísticas son correctas.

## Historias de usuario
- HU-1. Como persona que mantiene el proyecto, quiero que la racha y las estadísticas tengan pruebas automáticas, para cambiar el código sin miedo a romper la función principal.
- HU-2. Como persona que mantiene el proyecto, quiero un único cálculo de días seguidos y una sola regla de sesión válida, para que la racha, las estadísticas y la XP no puedan contradecirse.
- HU-3. Como estudiante, quiero que, con mis datos guardados desde la aplicación, mis números sigan siendo los mismos después del cambio, para no perder la confianza en mi racha.

## Definiciones
- **Hoy:** la fecha local del usuario («AAAA-MM-DD»), que los cálculos reciben como dato, sin leer el reloj por su cuenta.
- **Ayer:** el día local anterior a hoy, contado por días del calendario, nunca restando horas.
- **Sesión válida:** es un objeto (una sesión `null` o que no sea un objeto no es válida); su fecha es un texto «AAAA-MM-DD» que existe en el calendario y no es futura, y sus minutos son un número entero mayor o igual que 1 o un texto formado SOLO por dígitos, sin espacios ni otros caracteres, que represente un número mayor o igual que 1 (por ejemplo «30»). Esta regla sustituye a la anterior de la XP, que aceptaba 0.
- **Por qué 0 minutos no es válido:** una sesión de 0 minutos no es estudio («si estudias 0 no estudias»), así que no cuenta para la racha, la mejor racha, el mes ni la XP. Registrar 1 minuto queda bajo la responsabilidad del usuario: la aplicación no intenta impedirlo.
- **Alcance de la regla:** hoy la XP y el mapa de calor comparten la misma comprobación de minutos, que acepta 0. La regla nueva se aplica solo a los cinco cálculos de esta spec (racha actual, mejor racha, semana, mes y XP); el mapa de calor conserva la suya y sigue aceptando 0.
- **Sesión no válida:** cualquier otra. No cuenta en ninguno de los cinco cálculos.
- **Día con sesión:** una fecha con al menos una sesión válida, sin importar cuántas tenga.
- **Fecha futura:** una fecha posterior a hoy.
- **Lógica común de días seguidos:** el único cálculo de días consecutivos. Recibe sesiones ya validadas (o sus días) y lo usan la racha actual, la mejor racha y la XP.

## Requisitos funcionales

### RF-1: Lógica pura
- **RF-1.1:** EL SISTEMA calculará la racha actual, la mejor racha, los minutos de esta semana y los días estudiados este mes en lógica pura: sin acceso a la página ni al almacenamiento, y recibiendo «hoy» y las sesiones como datos.
- **RF-1.2:** EL SISTEMA trabajará solo con fechas locales «AAAA-MM-DD», sin convertir a UTC ni interpretar el texto «AAAA-MM-DD» como fecha UTC.
- **RF-1.3:** EL SISTEMA permitirá cargar esta lógica en el navegador abriendo la página con doble clic y en las pruebas automáticas, sin módulos ni paso de build.

### RF-2: Racha actual
- **RF-2.1:** EL SISTEMA contará los días con sesión consecutivos que terminan hoy.
- **RF-2.2:** SI hoy no hay sesión pero ayer sí, ENTONCES EL SISTEMA contará la racha desde ayer.
- **RF-2.3:** SI ni hoy ni ayer hay sesión, o no hay sesiones válidas, ENTONCES EL SISTEMA dará una racha de 0.
- **RF-2.4:** EL SISTEMA contará varias sesiones del mismo día como un solo día y no tendrá en cuenta las fechas futuras.

### RF-3: Mejor racha
- **RF-3.1:** EL SISTEMA dará el máximo de días con sesión consecutivos conseguido nunca, contando días únicos y sin fechas futuras.
- **RF-3.2:** SI no hay ningún día con sesión, ENTONCES EL SISTEMA dará 0.

### RF-4: Estadísticas
- **RF-4.1:** EL SISTEMA sumará como minutos de esta semana los de las sesiones válidas desde el lunes de la semana de hoy hasta hoy, ambos incluidos; las fechas futuras no suman.
- **RF-4.2:** EL SISTEMA contará como días estudiados este mes los días con sesión desde el día 1 del mes de hoy hasta hoy; las fechas futuras no cuentan.

### RF-5: Una sola regla y un solo cálculo de días seguidos
- **RF-5.1:** EL SISTEMA aplicará la misma regla de sesión válida a la racha actual, la mejor racha, la semana, el mes y la XP; las sesiones no válidas no contarán en ninguno de estos cálculos.
- **RF-5.2:** EL SISTEMA calculará los días seguidos con una sola lógica común, que recibirá sesiones ya validadas (o sus días); cada cálculo validará antes sus sesiones y le pasará solo las válidas.
- **RF-5.3:** EL SISTEMA mantendrá público el cálculo actual de la racha de cada día para la XP, con la misma forma de uso: seguirá filtrando él mismo las sesiones no válidas (ya con la regla nueva) y usará la lógica común por dentro. La comprobación pública de «sesión válida» que usa la XP también sigue siendo pública, con la misma forma de uso, y pasa a aplicar la regla común (minutos ≥ 1).
- **RF-5.4:** EL SISTEMA no cambiará ningún valor de XP, nivel, radar ni lista de habilidades, salvo por los días que solo tengan sesiones de 0 minutos: esos días dejan de contar para la racha de la XP, y el multiplicador de los días siguientes puede bajar.

### RF-6: Comportamiento visible
- **RF-6.1:** MIENTRAS todas las sesiones guardadas sean válidas, EL SISTEMA mostrará exactamente los mismos números y textos que antes (racha actual, mejor racha, minutos de esta semana, días de este mes, XP y niveles). Se verifica comparando la página antes y después del cambio, el mismo día y con los mismos datos válidos.
- **RF-6.2:** SI hay sesiones guardadas no válidas (solo posible con datos corruptos, porque la interfaz no permite guardarlas), ENTONCES EL SISTEMA las ignorará en los cuatro cálculos y en la XP, con este resultado (lista cerrada):

| Entrada rara | ¿Válida? | Racha, mejor racha y mes | Semana |
|---|---|---|---|
| Fecha «2026-02-30» (no existe) | No | No cuenta (antes contaba como día) | No suma |
| Fecha «2026-12-3» (mal formada) | No | No cuenta (antes contaba como día) | No suma (antes sumaba si caía en la semana al comparar como texto) |
| Fecha `null` o vacía | No | No cuenta (igual que antes) | No suma (igual que antes) |
| Fecha numérica (p. ej. 20261230) | No | No cuenta (igual que antes) | No suma (igual que antes) |
| Minutos 0 | No | No cuenta (antes contaba como día) | No suma (suma 0, igual que antes) |
| Minutos -5 | No | No cuenta (antes contaba como día) | No suma (la semana ya los descartaba) |
| Minutos «abc» | No | No cuenta (antes contaba como día) | No suma (la semana ya los descartaba) |
| Minutos 1.5 | No | No cuenta (antes contaba como día) | No suma (la semana ya los descartaba) |
| Minutos `true` | No | No cuenta (antes contaba como día) | No suma (antes sumaba 1) |
| Minutos «1e1» | No | No cuenta (antes contaba como día) | No suma (antes sumaba 10) |
| Minutos «0x1E» | No | No cuenta (antes contaba como día) | No suma (antes sumaba 30) |
| Minutos « 30 » (con espacios) | No | No cuenta (antes contaba como día) | No suma (antes sumaba 30) |
| Sesión `null` o que no es un objeto | No | No cuenta | No suma |
| Minutos «30» (texto de solo dígitos) | **Sí** | Cuenta como día (igual que antes) | Suma 30 (igual que antes) |

### RF-7: Pruebas automáticas
- **RF-7.1:** EL SISTEMA tendrá pruebas automáticas, sin instalar nada, de los cuatro cálculos, de la regla de sesión válida y de la lógica común, con «hoy» fijo en cada prueba, para estos casos:
  - cambio de mes (por ejemplo, del 31 de enero al 1 de febrero y del 28 de febrero al 1 de marzo);
  - cambio de año;
  - cambio de hora en España: la última semana de marzo (paso al horario de verano) y la última semana de octubre (paso al de invierno), con una racha que cruce cada cambio;
  - dos sesiones el mismo día, que cuentan un solo día;
  - hoy sin sesión pero ayer sí (racha viva) y ni hoy ni ayer (racha 0);
  - fechas futuras, que no cuentan para ninguno de los cuatro cálculos;
  - mejor racha con días únicos y con varios tramos separados;
  - sin sesiones (todo da 0);
  - semana de lunes a hoy, con hoy en lunes, en domingo y con una semana que cruza el cambio de mes;
  - mes desde el día 1, con hoy el día 1 y con sesiones del mes anterior que no cuentan;
  - cada entrada de la lista cerrada de RF-6.2, con su resultado;
  - un día con solo sesiones de 0 minutos, que corta la racha de la XP (RF-5.4).
- **RF-7.2:** EL SISTEMA fijará la zona horaria de España al principio del archivo de pruebas, antes de cualquier cálculo con fechas, y tendrá una prueba que compruebe que se aplicó: desfase de -60 minutos en enero y de -120 minutos en julio.
- **Nota:** las pruebas de cambio de hora se mantienen porque las pidió el usuario, aunque en España detectan poco: el cambio ocurre de madrugada y no mueve el día del calendario.

### RF-8: Historial robusto
- **RF-8.1:** SI hay sesiones guardadas corruptas, ENTONCES EL SISTEMA mostrará el historial sin errores en la consola y el resto de la página seguirá funcionando (llama de la racha, redibujado del radar al cambiar el ancho, pestañas).
- **RF-8.2:** EL SISTEMA mostrará en el historial solo las sesiones válidas; las no válidas no se mostrarán, pero se conservan (RNF-2).
- **RF-8.3:** EL SISTEMA contará en «N sesiones» solo las sesiones mostradas.
- **RF-8.4:** EL SISTEMA mantendrá el orden actual del historial para las sesiones que muestre: fecha más reciente primero y, en el mismo día, la guardada más tarde primero.

## Requisitos no funcionales
- **RNF-1 (Simplicidad):** Cumple la constitución: sin dependencias ni paso de build; funciona abriendo la página con doble clic.
- **RNF-2 (Sin cambios de datos):** No se añade, cambia ni borra ningún dato guardado; las sesiones no válidas se ignoran al calcular, pero se conservan.
- **RNF-3 (Sin regresiones):** Las 65 pruebas actuales siguen en verde. SOLO cambian lo que esperan las que dan por válida una sesión de 0 minutos en la regla de sesión válida de la XP (se nombran en el plan); en esa prueba también se actualiza su título, que decía «≥ 0». El resto, incluidas todas las del mapa de calor, no se tocan.
- **RNF-4 (Idioma):** Código en inglés; interfaz y documentación en español.
- **RNF-5 (Archivos nuevos):** Esta spec crea dos archivos nuevos, uno de lógica de rachas y uno de pruebas. El usuario los autorizó al aclarar la spec.
- **RNF-6 (Orden de carga y reutilización):** La lógica de rachas se carga después de la lógica del mapa de calor y antes de la de habilidades. Reutiliza la función que ya existe para sumar días locales, sin duplicarla.

## Casos límite
- **Hoy sin sesión pero ayer sí:** la racha sigue viva y se cuenta desde ayer (RF-2.2).
- **Ni hoy ni ayer:** racha 0, aunque la mejor racha se mantiene (RF-2.3, RF-3.1).
- **Dos o más sesiones el mismo día:** cuentan un solo día para la racha, la mejor racha y los días del mes; para la semana suman todos sus minutos (RF-2.4, RF-4).
- **Cambio de mes y de año:** la racha continúa del último día de un mes al primero del siguiente (RF-7.1).
- **Cambio de hora (marzo y octubre en España):** un día de 23 o 25 horas sigue siendo un solo día; la racha no se corta ni se duplica (RF-1.2, RF-7.2).
- **Fechas futuras:** no cuentan en ningún cálculo (RF-2.4, RF-3.1, RF-4).
- **Hoy es lunes:** la semana es solo hoy. **Hoy es domingo:** la semana va del lunes al domingo (RF-4.1).
- **Hoy es día 1:** el mes solo tiene hoy (RF-4.2).
- **Sin sesiones:** todo da 0 (RF-2.3, RF-3.2).
- **Sesiones no válidas (datos corruptos):** se ignoran en los cuatro cálculos y en la XP, según la lista cerrada de RF-6.2; no se borran (RNF-2).
- **Un día con una sesión válida y otra no válida:** el día cuenta por la válida; la no válida no suma minutos (RF-5.1).
- **Un día con solo sesiones de 0 minutos:** no cuenta como día; corta la racha, la mejor racha y la racha de la XP, y no cuenta en el mes. En el mapa de calor se sigue viendo como «Sin estudio», igual que antes (RF-5.4, RF-6.2).
- **Sesión `null`, de tipo texto o con fecha numérica en el historial:** la página no se rompe ni muestra errores en la consola (RF-8).
- **Sesión de 0 minutos o con fecha futura en el historial:** no se muestra, porque no es válida (RF-8.2).

## Fuera de alcance
- Cambiar cómo se ven la racha, las estadísticas o las habilidades.
- Avisar al usuario de que hay sesiones no válidas, corregirlas o borrarlas.
- Impedir o detectar sesiones de duración mínima artificial.
- Cambiar las reglas de XP, niveles o multiplicadores de la spec 002, salvo la regla de sesión válida y el origen del cálculo de días seguidos (RF-5).
- Cambiar el mapa de calor (spec 001): sigue mostrando los días de 0 minutos como «Sin estudio».
- Sacar a lógica pura otros cálculos de la interfaz, salvo la preparación del historial (RF-8).
- Cambiar el formato de los datos guardados.

## Criterios de finalización
- [ ] Los cuatro cálculos están en lógica pura que recibe «hoy» y las sesiones, sin acceso a la página ni al almacenamiento, y la interfaz los usa.
- [ ] Una sola regla de sesión válida (minutos enteros ≥ 1) se aplica a la racha, la mejor racha, la semana, el mes y la XP; el mapa de calor conserva la suya.
- [ ] Hay una sola lógica común de días seguidos que recibe sesiones ya validadas; el cálculo público de la racha de cada día para la XP mantiene su forma de uso.
- [ ] Hay pruebas de todos los casos de RF-7.1, incluida cada entrada de la lista cerrada de RF-6.2.
- [ ] El archivo de pruebas fija la zona horaria de España al principio y una prueba comprueba el desfase de -60 min en enero y -120 min en julio.
- [ ] Todas las pruebas en verde (`node --test`); de las 65 anteriores solo cambian lo que esperan las que daban por válida una sesión de 0 minutos en la regla de la XP; las del mapa de calor no cambian.
- [ ] Comparando antes y después, el mismo día y con los mismos datos válidos, la página muestra los mismos números: racha, mejor racha, semana, mes, XP y niveles (Chrome DevTools, consola sin errores, también a 320 px).
- [ ] La lógica de rachas se carga entre la del mapa de calor y la de habilidades, y reutiliza la función de sumar días locales sin duplicarla.
- [ ] No hay conversiones a UTC ni fechas «AAAA-MM-DD» interpretadas como UTC en la lógica nueva.
- [ ] La página sigue abriéndose con doble clic, sin dependencias ni build.
- [ ] Con cada entrada de la lista cerrada de RF-6.2 guardada, el historial se ve según RF-8, la consola no muestra errores y la llama, el radar y las pestañas funcionan.

## Dudas abiertas
- Ninguna por ahora.

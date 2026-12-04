# Práctica: diseño y comparación de controladores para la bola

## Abrir el modelo

1. Ejecutar `Abrir Estabiliza escritorio.cmd` en la carpeta del proyecto. La vista del navegador no abre los servidores TCP.
2. Abrir Bola levitadora. Ajustar masa, altura del tubo, velocidad máxima del aire, coeficiente aerodinámico y respuesta del ventilador en Físicas. Los cambios se guardan automáticamente antes de conectar.
3. En Enlace, activar **Enlazar**.
4. En MATLAB, añadir esta carpeta al path y ejecutar `crear_modelo_tcp`. También se puede abrir `Estabiliza_TCP_Bola.slx` si está generado.
5. Ejecutar el modelo. El ejemplo utiliza P + sesgo, únicamente para comprobar la comunicación. Los parámetros `Kp`, `u0` y `r` están en el Model Workspace. El alumno debe diseñar el controlador; sustituir P por un controlador discreto si corresponde, conservando la saturación 0–1.

## Contrato de comunicación

| Bloque | Dirección | Puerto | Señal | Tipo |
|---|---|---|---|---|
| TCP/IP Send | 127.0.0.1 | 5051 | Vector [u, r], mando 0–1 y referencia en metros | double, little-endian |
| TCP/IP Receive | 127.0.0.1 | 5052 | Vector [t, altura, velocidad], unidades s, m, m/s | double, little-endian, tamaño [3 1] |

Usar modo bloqueante, timeout 10 s y Ts = 0.01 s en Receive, fuentes, controlador y solver discreto. La app integra y publica cada 10 ms nominales de reloj, independientemente de Send. El temporizador del sistema operativo puede introducir retrasos; el tiempo transmitido por la app es el reloj de referencia. No es un sistema de tiempo real estricto.

Receive funciona solo: ejecutar crear_modelo_lectura_tcp o conectar Receive a Demux (3 salidas) y llevar la segunda salida al Scope. La primera es tiempo, la segunda altura en metros y la tercera velocidad en m/s. Sin Send el mando es cero; se pueden aplicar perturbaciones en la app para observar movimiento.

Send puede conectarse posteriormente. Envía [u, r] como dos double little-endian. STBLZ limita cualquier mando finito al rango físico 0–1 y registra el recorte; los valores no finitos y las referencias inválidas cierran Send. Un recorte frecuente puede indicar una escala incorrecta o muestras intermedias del solver y afecta la evaluación. La app retiene el último mando durante un máximo de 0.5 s; si no recibe otro, lo lleva a cero. Desconectar Send no corta Receive. Al cerrarse ambos canales termina la sesión; la primera conexión de una sesión nueva reinicia la planta. No usar Verify connectivity durante un ensayo.

Para cerrar el lazo, usar crear_modelo_tcp. Receive bloqueante limita el ritmo de lectura al flujo de la app; no activar pausas ni ralentizacion artificial de Simulink, porque se acumularian mediciones antiguas en el buffer TCP. Si se pausa, detener y reiniciar el ensayo. La comparacion debe registrar el tiempo recibido y usar iguales parametros, referencias y perturbaciones. No duplicar la planta en Simulink.

## Antes de diseñar

La app informa el mando de equilibrio u_eq = sqrt(m g / k) exp(lambda r) / v_max. Si supera 1, no se puede sostener esa altura con el actuador disponible. Desde el 80 % de mando se marca en amarillo por margen limitado, aunque el equilibrio exista. La altura debe estar dentro del tubo. Esto es una condición de viabilidad estática, no una demostración de estabilidad ni de que se pueda cumplir cualquier tiempo de establecimiento.

## Qué deben entregar

1. Justificar la viabilidad física y el punto de operación. Registrar parámetros.
2. Diseñar un primer controlador y explicar el método utilizado. No hay un PID universalmente mejor.
3. Acordar antes del ensayo una referencia, duración, banda y requisitos. Los umbrales de la app son propuestas editables, no objetivos garantizados para cualquier planta.
4. Comparar al menos dos ajustes con la misma planta, referencia y horizonte: establecimiento, sobreimpulso, error final, IAE, saturación, esfuerzo y variación de mando.
5. Evaluar rechazo de perturbaciones y repetir con otro caso físico, volviendo a verificar viabilidad. Cambiar parámetros exige desactivar Enlazar.
6. Exportar el informe desde Datos y acompañarlo con el modelo Simulink, sus ganancias y una justificación del compromiso rapidez/sobreimpulso/esfuerzo. El informe no descubre automáticamente las ganancias del controlador.

## Definiciones y límites de evaluación

- Cada cambio de referencia y perturbación inicia un tramo. La banda es max(0.005 m, 2 % del desplazamiento inicial); no confundirla con 2 % del valor final.
- Establecimiento observado: última entrada en banda con permanencia de al menos 1 s hasta la muestra actual. Se revoca si vuelve a salir. Es una medida de un ensayo finito, no prueba matemática de estabilidad.
- Error final: promedio absoluto de los últimos 2 s; antes de 2 s se indica no determinado.
- Sobreimpulso: exceso en la dirección del escalón dividido por su amplitud. No se califica porcentualmente en recuperación de perturbaciones.
- IAE y esfuerzo se integran en subpasos de 0.005 s. Esfuerzo = integral de u², no energía eléctrica. Saturación incluye ambos límites. Contacto con topes cuenta tiempo, incluido el despegue inicial.
- La evaluación de cumplimiento corresponde al tramo actual. El informe JSON conserva los tramos previos y eventos. Comparar duraciones iguales; para perturbaciones comparar el tiempo de recuperación y el error absoluto.

Los gráficos de pantalla se actualizan a menor frecuencia que la física. Las métricas del informe se calculan en el servidor en todos los pasos; usar el registro `mediciones` en Simulink para analizar la trayectoria completa.

Referencias oficiales: https://www.mathworks.com/help/instrument/tcpipsend.html y https://www.mathworks.com/help/instrument/tcpipreceive.html

## Motor con pivote

El motor comparte los puertos y tipos de datos de la bola. En Receive la trama es `[tiempo (s), ángulo (rad), velocidad angular (rad/s)]`. En Send es `[mando 0–1, referencia angular (rad)]`, con referencia estrictamente dentro de los límites configurados. El ángulo se mide desde la horizontal, positivo en sentido antihorario. La posición inicial está en el límite inferior y el actuador solo empuja en una dirección.

Para probar la comunicación, puede usarse `crear_modelo_lectura_tcp`. El modelo de controlador preparado para la bola no es un controlador ajustado para el pivote: el estudiante debe configurar una referencia angular y diseñar sus propios parámetros. La evaluación automática detallada del ensayo todavía se ofrece solo en la bola.

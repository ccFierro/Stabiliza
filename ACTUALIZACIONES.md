# Actualizaciones de Estabiliza

La instalación Windows consulta GitHub Releases al abrirse. Si encuentra una versión estable superior, descarga el instalador y muestra el progreso antes de abrir el laboratorio; después instala y reinicia. Sin conexión o si la consulta tarda, se puede continuar con la versión existente. Una actualización descargada durante una sesión no interrumpe un ensayo: requiere detener y desconectar la planta antes de instalarla.

La copia local de desarrollo no se actualiza sola. Este mecanismo no publica versiones por sí mismo: GitHub necesita recibir una versión nueva y una release publicada.

## Publicar una versión

1. Confirmar los cambios y actualizar `version` en `package.json` y `package-lock.json` a la misma versión nueva.
2. Crear y subir una etiqueta `v` seguida de esa versión, por ejemplo `v0.1.7`.
3. GitHub Actions ejecuta pruebas, construye el instalador Windows y prepara una release en borrador con el `.exe`, el `.blockmap` y `latest.yml`.
4. Revisar el borrador y publicar la release como versión estable. Mientras sea borrador o pre-release los estudiantes no la recibirán.

Conservar juntos los archivos generados y no modificar el instalador después de la compilación: `latest.yml` identifica su versión y suma de comprobación. Es necesario que el repositorio y la release sean públicos para que los estudiantes actualicen sin credenciales. La instalación debe haberse realizado con el instalador compatible de Estabiliza; abrir directamente el ejecutable de desarrollo no prueba las actualizaciones.

Si una publicación falla, consultar GitHub Actions y los archivos adjuntos de la release. Una prueba completa requiere instalar la versión anterior, publicar la nueva y comprobar la actualización en otro inicio; las pruebas locales automatizadas solo verifican el flujo de estados y el ejecutable.

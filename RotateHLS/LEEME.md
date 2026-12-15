# Rotate HLS para Safari en macOS

Abre directamente en Safari una URL HTTP o HTTPS cuyo nombre termine en `.m3u8`. Las URLs con parámetros también funcionan. El panel de Rotate HLS empieza oculto. Pulsa **⌥G** para mostrarlo u ocultarlo en la ventana.

La app y el panel están en español y en inglés, y siguen el idioma del sistema: en español si macOS está en español, y en inglés en cualquier otro idioma.

## Cargar la extensión

1. Abre **Safari → Configuración → Avanzado** y activa **Mostrar funciones para desarrolladores web**.
2. En la pestaña **Desarrollador** de Configuración, elige **Añadir extensión temporal…** y selecciona el ZIP de Rotate HLS o la carpeta que contiene `manifest.json`. Safari puede pedirte autenticar la carga.
3. Abre la playlist en una pestaña de Safari. Si Safari te pide permiso para el sitio de la playlist, concédelo y recarga la pestaña. Si los atajos no responden una vez cargado el vídeo, revisa el acceso al sitio en **Configuración → Extensiones → Rotate HLS**.

Safari retira las extensiones temporales al cerrar la aplicación o después de 24 horas.

Si ya tienes una versión anterior, retírala de **Configuración → Extensiones** antes de agregar la nueva y recarga la pestaña de vídeo.

## Girar el vídeo

| Acción | Botón | Atajo |
| --- | --- | --- |
| Girar 90° a la izquierda | ↶ | ⌥← |
| Girar 90° a la derecha | ↷ | ⌥→ |
| Volver a la orientación original | ⟲ | ⌥0 |
| Entrar o salir de pantalla completa | ⛶ | ⌥F |
| Mostrar u ocultar el panel | | ⌥G |
| Alternar controles horizontales | Controles fijos | ⌥C |

Para girar en pantalla completa, entra con el botón nativo de Safari o con **⌥F** y usa **⌥←**, **⌥→** o **⌥0**. La orientación se conserva al entrar y al salir. **Esc** vuelve a la ventana.

La imagen queda centrada y se ajusta al área disponible conservando sus proporciones. **Controles fijos** viene activado al abrir cada playlist, así que la barra nativa permanece horizontal al girar. Pulsa **⌥C** para alternar este modo en la playlist actual, también en pantalla completa. Safari mantiene el comportamiento habitual de mostrar y ocultar sus controles. La opción aparece en las versiones de Safari que permiten a la extensión acceder a la barra nativa.

Puedes probar con la [playlist HLS de ejemplo de Apple](https://devstreaming-cdn.apple.com/videos/streaming/examples/img_bipbop_adv_example_ts/master.m3u8).

## Empaquetar para Xcode

La carpeta contiene una Safari Web Extension sin dependencias. Si quieres empaquetarla en una app local, abre Terminal en la carpeta que contiene `manifest.json` y ejecuta el empaquetador de Xcode.

```sh
xcrun safari-web-extension-packager "$PWD" --app-name "Rotate HLS" --macos-only --copy-resources
```

Para compilarla para uso local, usa **Sign to Run Locally** para la app y la extensión en Xcode y ejecuta la app contenedora. Para esa compilación local, Safari requiere **Permitir extensiones sin firmar** en cada inicio. Consulta las instrucciones de Apple para [empaquetar](https://developer.apple.com/documentation/safariservices/packaging-a-web-extension-for-safari) y [ejecutar la extensión](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension).

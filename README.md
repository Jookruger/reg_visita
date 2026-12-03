# Informe Técnico · Convenio INDAP–GORE Los Ríos

Formulario web para levantar el Informe Técnico de visitas en terreno desde el celular o el iPad.

- Toma la georreferenciación con un toque (UTM WGS84, huso 18 Sur).
- Firma del agricultor y del funcionario con el dedo o el lápiz.
- Genera el PDF con la cabecera institucional y abre el menú Compartir (WhatsApp, correo, Archivos, Drive).
- Respalda cada informe en Drive y en la planilla de registro, y lo envía por correo con el PDF adjunto a joyarce@indap.cl, mediante Apps Script.
- Funciona sin señal: el respaldo queda en cola y se envía solo al recuperar conexión.

## Archivos

| Archivo | Para qué |
|---|---|
| `index.html` | El formulario |
| `jspdf.umd.min.js` | Librería que arma el PDF (incluida para funcionar sin internet) |
| `cabecera.jpg` | Cabecera CORE · GORE Los Ríos · Gobierno de Chile |
| `sw.js`, `manifest.webmanifest`, `icono.png` | Instalación como app y uso sin señal |
| `Code.gs` | Script de respaldo (se pega en Apps Script, no se usa desde el repo) |

## Activar el respaldo

1. Entrar a <https://script.google.com> y crear un proyecto nuevo, "Respaldo Informe Técnico".
2. Pegar el contenido de `Code.gs` y guardar.
3. **Implementar › Nueva implementación › Aplicación web**. Ejecutar como: *Yo*. Quién tiene acceso: *Cualquier usuario*.
4. Autorizar los permisos de Drive, Hojas de cálculo y envío de correo.
5. Copiar la URL que termina en `/exec` y pegarla en `index.html`, en `const RESPALDO_URL = "";`.

Para cambiar o agregar destinatarios, editar `CORREO_DESTINO` en `Code.gs` y volver a implementar: Implementar › Gestionar implementaciones › Editar › Nueva versión.

## Instalar en el celular o iPad

Abrir la página publicada en Safari › Compartir › **Agregar a pantalla de inicio**.

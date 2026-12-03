/**
 * Respaldo del Informe Técnico · Convenio INDAP–GORE Los Ríos
 * Recibe cada informe desde el formulario web, guarda el PDF en Drive
 * y agrega una fila a la planilla de registro.
 */
const PLANILLA_ID = "1yEMCaP6drd43xUc37dhCJ_IbF42exZSutWHtq2aewdQ";
const CARPETA_ID  = "1aq_vfP2gvDaqdic0LIEDb4rHsdyP-j86";
const CORREO_DESTINO = "joyarce@indap.cl";   // a quién llega cada informe; se pueden poner varios separados por coma

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const hoja = SpreadsheetApp.openById(PLANILLA_ID).getSheets()[0];

    // evita duplicados si el teléfono reenvía un informe de la cola
    const ids = hoja.getLastRow() > 1 ? hoja.getRange(2, 19, hoja.getLastRow() - 1, 1).getValues().flat() : [];
    if (d.id && ids.indexOf(d.id) !== -1) return salida({ ok: true, duplicado: true });

    let url = "", blob = null;
    if (d.pdf) {
      blob = Utilities.newBlob(Utilities.base64Decode(d.pdf), "application/pdf", d.archivo || "Informe Tecnico.pdf");
      url = DriveApp.getFolderById(CARPETA_ID).createFile(blob).getUrl();
    }
    hoja.appendRow([
      new Date(), d.fecha, d.funcionario, d.agencia_area, d.consultor_asesor, d.nombre_agricultor, d.rut,
      d.telefono, d.direccion, d.comuna, d.geo_este, d.geo_norte, d.lat, d.lon, d.precision_m,
      d.objetivo_visita, d.observaciones, url, d.id || ""
    ]);
    if (CORREO_DESTINO) enviarCorreo(d, blob, url);
    return salida({ ok: true });
  } catch (err) {
    return salida({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function enviarCorreo(d, blob, url) {
  const esc = v => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const fecha = d.fecha ? d.fecha.split("-").reverse().join("-") : "";
  const filas = [
    ["Fecha", fecha], ["Funcionario", d.funcionario], ["Consultor / presentes", d.consultor_asesor],
    ["Agencia de Área", d.agencia_area], ["Agricultor", d.nombre_agricultor], ["RUT", d.rut],
    ["Teléfono", d.telefono], ["Dirección", d.direccion], ["Comuna", d.comuna],
    ["UTM huso 18S", d.geo_este ? d.geo_este + " E · " + d.geo_norte + " N" : ""],
    ["Objetivo", d.objetivo_visita], ["Observaciones", d.observaciones]
  ];
  const mapa = d.lat ? '<p><a href="https://maps.google.com/?q=' + d.lat + "," + d.lon + '">Ver ubicación en el mapa</a> (± ' + esc(d.precision_m) + " m)</p>" : "";
  const html =
    '<div style="font-family:Arial,sans-serif;color:#1d2433">' +
    '<h2 style="color:#1f3a68;margin:0 0 12px">Informe Técnico · Convenio INDAP–GORE Los Ríos</h2>' +
    '<table style="border-collapse:collapse;font-size:14px">' +
    filas.map(f => '<tr><td style="padding:5px 12px 5px 0;color:#5b6678;vertical-align:top;white-space:nowrap">' + f[0] +
      '</td><td style="padding:5px 0;white-space:pre-wrap">' + esc(f[1]) + "</td></tr>").join("") +
    "</table>" + mapa +
    (url ? '<p style="font-size:12px;color:#5b6678">Respaldo en Drive: <a href="' + url + '">abrir PDF</a></p>' : "") +
    "</div>";
  MailApp.sendEmail({
    to: CORREO_DESTINO,
    subject: "Informe Técnico · " + (d.nombre_agricultor || "") + " · " + (d.comuna || "") + " · " + fecha,
    htmlBody: html,
    name: "Informe Técnico INDAP–GORE",
    attachments: blob ? [blob] : []
  });
}

function doGet() { return salida({ ok: true, servicio: "Respaldo Informe Técnico" }); }

function salida(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

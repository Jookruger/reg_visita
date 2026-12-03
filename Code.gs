/**
 * Respaldo del Informe Técnico · Convenio INDAP–GORE Los Ríos
 * Recibe cada informe desde el formulario web, guarda el PDF en Drive
 * y agrega una fila a la planilla de registro.
 */
const PLANILLA_ID = "1yEMCaP6drd43xUc37dhCJ_IbF42exZSutWHtq2aewdQ";
const CARPETA_ID  = "1aq_vfP2gvDaqdic0LIEDb4rHsdyP-j86";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const hoja = SpreadsheetApp.openById(PLANILLA_ID).getSheets()[0];

    // evita duplicados si el teléfono reenvía un informe de la cola
    const ids = hoja.getLastRow() > 1 ? hoja.getRange(2, 19, hoja.getLastRow() - 1, 1).getValues().flat() : [];
    if (d.id && ids.indexOf(d.id) !== -1) return salida({ ok: true, duplicado: true });

    let url = "";
    if (d.pdf) {
      const blob = Utilities.newBlob(Utilities.base64Decode(d.pdf), "application/pdf", d.archivo || "Informe Tecnico.pdf");
      url = DriveApp.getFolderById(CARPETA_ID).createFile(blob).getUrl();
    }
    hoja.appendRow([
      new Date(), d.fecha, d.funcionario, d.agencia_area, d.consultor_asesor, d.nombre_agricultor, d.rut,
      d.telefono, d.direccion, d.comuna, d.geo_este, d.geo_norte, d.lat, d.lon, d.precision_m,
      d.objetivo_visita, d.observaciones, url, d.id || ""
    ]);
    return salida({ ok: true });
  } catch (err) {
    return salida({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return salida({ ok: true, servicio: "Respaldo Informe Técnico" }); }

function salida(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

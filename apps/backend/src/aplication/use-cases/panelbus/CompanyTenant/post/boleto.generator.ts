import puppeteer from 'puppeteer';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface BoletoData {
    empresa: { nombre: string; ruc: string; direccion: string; telefono: string };
    comprobante: { tipo: string; serie: string; numero: string };
    cliente: { nombre: string; documento: string; direccion?: string };
    viaje: {
        origen: string; destino: string; fecha: string; hora: string;
        placa: string; tipoBus: string;
    };
    asientos: { numero: string; piso?: string }[];
    encomiendas: {
        descripcion: string; peso: number; precio: number;
        destinatario: { nombre: string; documento: string; telefono: string; direccion: string; palabraClave?: string };
    }[];
    totales: { pasajes: number; encomiendas: number; igv: number; total: number };
    metodoPago: string;
    fechaEmision: string;
}

export class BoletoGenerator {

    private buildHtml(data: BoletoData): string {
        const asientosStr = data.asientos.map(a => a.numero).join(', ');
        const tipoComp = data.comprobante.tipo === '01' ? 'FACTURA ELECTRÓNICA' : 'BOLETA DE VENTA ELECTRÓNICA';
        const nroComp = `${data.comprobante.serie}-${data.comprobante.numero}`;

        const encomiendasHtml = data.encomiendas.map((enc, i) => `
      <div class="enc-block">
        <div class="enc-title">Encomienda #${i + 1}</div>
        <table class="info-table">
          <tr><td class="label">Descripción</td><td>${enc.descripcion}</td></tr>
          <tr><td class="label">Peso</td><td>${enc.peso} kg</td></tr>
          <tr><td class="label">Precio</td><td>S/ ${enc.precio.toFixed(2)}</td></tr>
        </table>
        <div class="dest-title">Destinatario</div>
        <table class="info-table">
          <tr><td class="label">Nombre</td><td>${enc.destinatario.nombre}</td></tr>
          <tr><td class="label">Doc.</td><td>${enc.destinatario.documento}</td></tr>
          <tr><td class="label">Teléfono</td><td>${enc.destinatario.telefono}</td></tr>
          <tr><td class="label">Dirección</td><td>${enc.destinatario.direccion}</td></tr>
          ${enc.destinatario.palabraClave ? `<tr><td class="label">Clave</td><td><b>${enc.destinatario.palabraClave}</b></td></tr>` : ''}
        </table>
      </div>
    `).join('');

        return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Courier New', monospace; font-size: 11px; width: 80mm; padding: 4mm; color: #111; }
  .center { text-align: center; }
  .bold { font-weight: bold; }
  .empresa-nombre { font-size: 14px; font-weight: bold; text-align: center; margin-bottom: 2px; }
  .empresa-sub { font-size: 10px; text-align: center; color: #444; margin-bottom: 1px; }
  .comp-box { border: 1px solid #111; padding: 4px 6px; margin: 5px 0; text-align: center; }
  .comp-box .tipo { font-size: 11px; font-weight: bold; }
  .comp-box .nro { font-size: 12px; font-weight: bold; letter-spacing: 1px; }
  .divider { border-top: 1px dashed #555; margin: 5px 0; }
  .divider-solid { border-top: 1px solid #111; margin: 5px 0; }
  .route-row { display: flex; justify-content: space-between; align-items: center; margin: 4px 0; }
  .city { font-size: 16px; font-weight: bold; }
  .arrow { font-size: 14px; color: #555; }
  .section-title { font-size: 10px; font-weight: bold; text-transform: uppercase;
    letter-spacing: 0.5px; color: #555; margin: 5px 0 3px; }
  .info-table { width: 100%; }
  .info-table td { padding: 1px 0; font-size: 11px; vertical-align: top; }
  .info-table .label { color: #555; width: 30mm; }
  .seat-badge { display: inline-block; border: 1.5px solid #111; border-radius: 4px;
    padding: 2px 8px; font-size: 18px; font-weight: bold; margin: 3px 0; }
  .enc-block { margin: 4px 0; padding: 4px 0; }
  .enc-title { font-size: 11px; font-weight: bold; text-transform: uppercase;
    background: #111; color: #fff; padding: 2px 5px; margin-bottom: 3px; }
  .dest-title { font-size: 10px; font-weight: bold; color: #333;
    margin: 4px 0 2px; text-transform: uppercase; }
  .totales-table { width: 100%; margin-top: 3px; }
  .totales-table td { padding: 1.5px 0; font-size: 11px; }
  .totales-table .label { color: #555; }
  .totales-table .amount { text-align: right; font-weight: bold; }
  .total-final { display: flex; justify-content: space-between;
    font-size: 14px; font-weight: bold; margin-top: 3px; padding-top: 3px;
    border-top: 1.5px solid #111; }
  .qr-row { text-align: center; margin: 6px 0 2px; }
  .footer { font-size: 9px; text-align: center; color: #555; margin-top: 4px; line-height: 1.5; }
</style>
</head>
<body>
  <div class="empresa-nombre">${data.empresa.nombre}</div>
  <div class="empresa-sub">${data.empresa.direccion}</div>
  <div class="empresa-sub">Telf: ${data.empresa.telefono}</div>
  <div class="empresa-sub" style="margin-top:2px">RUC: ${data.empresa.ruc}</div>

  <div class="comp-box">
    <div class="tipo">${tipoComp}</div>
    <div class="nro">${nroComp}</div>
  </div>

  <table class="info-table">
    <tr><td class="label">Emisión:</td><td>${data.fechaEmision}</td></tr>
    <tr><td class="label">Medio pago:</td><td>${data.metodoPago}</td></tr>
  </table>

  <div class="divider"></div>

  <div class="section-title">Cliente</div>
  <table class="info-table">
    <tr><td class="label">Nombre:</td><td>${data.cliente.nombre}</td></tr>
    <tr><td class="label">Doc:</td><td>${data.cliente.documento}</td></tr>
    ${data.cliente.direccion ? `<tr><td class="label">Direc:</td><td>${data.cliente.direccion}</td></tr>` : ''}
  </table>

  <div class="divider"></div>

  <div class="route-row">
    <div class="city">${data.viaje.origen}</div>
    <div class="arrow">──►</div>
    <div class="city">${data.viaje.destino}</div>
  </div>

  <table class="info-table" style="margin-top:3px">
    <tr><td class="label">Fecha:</td><td>${data.viaje.fecha}</td></tr>
    <tr><td class="label">Hora:</td><td>${data.viaje.hora}</td></tr>
    <tr><td class="label">Bus/Placa:</td><td>${data.viaje.placa} — ${data.viaje.tipoBus}</td></tr>
  </table>

  <div class="section-title" style="margin-top:5px">Asiento(s)</div>
  <div class="seat-badge">${asientosStr}</div>

  ${data.encomiendas.length > 0 ? `
  <div class="divider"></div>
  <div class="section-title">Encomiendas</div>
  ${encomiendasHtml}
  ` : ''}

  <div class="divider-solid"></div>

  <table class="totales-table">
    <tr>
      <td class="label">Pasajes (${data.asientos.length} asiento${data.asientos.length > 1 ? 's' : ''}):</td>
      <td class="amount">S/ ${data.totales.pasajes.toFixed(2)}</td>
    </tr>
    ${data.encomiendas.length > 0 ? `
    <tr>
      <td class="label">Encomiendas:</td>
      <td class="amount">S/ ${data.totales.encomiendas.toFixed(2)}</td>
    </tr>` : ''}
    <tr>
      <td class="label">IGV (18%):</td>
      <td class="amount">S/ ${data.totales.igv.toFixed(2)}</td>
    </tr>
  </table>
  <div class="total-final">
    <span>TOTAL</span>
    <span>S/ ${data.totales.total.toFixed(2)}</span>
  </div>

  <div class="qr-row">
    <img src="https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(
            `${data.empresa.ruc}|${data.comprobante.tipo}|${data.comprobante.serie}|${data.comprobante.numero}|${data.totales.igv.toFixed(2)}|${data.totales.total.toFixed(2)}|${data.fechaEmision}`
        )}" width="80" height="80" />
  </div>

  <div class="footer">
    Representación impresa del comprobante electrónico.<br>
    Consulte su documento en: www.sunat.gob.pe
  </div>
</body>
</html>`;
    }

    async generatePdf(data: BoletoData): Promise<string> {
        const uploadsDir = path.join(process.cwd(), 'uploads', 'boletos');
        if (!fs.existsSync(uploadsDir)) {
            fs.mkdirSync(uploadsDir, { recursive: true });
        }

        const filename = `boleto-${uuidv4()}.pdf`;
        const filepath = path.join(uploadsDir, filename);

        const browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });

        try {
            const page = await browser.newPage();
            const html = this.buildHtml(data);

            await page.setContent(html, { waitUntil: 'load' });
            await page.pdf({
                path: filepath,
                width: '80mm',
                printBackground: true,
                margin: { top: '0', right: '0', bottom: '0', left: '0' },
            });
        } finally {
            await browser.close();
        }

        return filename; // retorna solo el nombre, la URL se arma en el use case
    }
}
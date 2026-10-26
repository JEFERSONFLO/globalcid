export interface Emisor {
  id: number;
  tipodoc: string;
  ruc: string;
  razon_social: string;
  nombre_comercial: string;
  direccion: string;
  telefono: string | null;
  pais: string;
  departamento: string;
  provincia: string;
  distrito: string;
  ubigeo: string;
  usuario_sol: string;
  clave_sol: string;
  usuario_prueba: string;
  clave_prueba: string;
  clave_certificado: string;
  certificado: string;
  certificado_prueba: string;
  logo: string;
  modo: string;
  afectoigv: string;
  correo_ventas: string;
  correo_soporte: string;
  servidor: string;
  contrasena: string;
  puerto: string;
  seguridad: string;
  tipo_envio: string;
  plantilla: string;
  bienesSelva: string;
  serviciosSelva: string;
  conexion: string;
  igv: number;
  client_id: string;
  secret_id: string;
  clavePublica: string;
  clavePrivada: string;
  icbper: string;
  caja: string;
  ipimpresora: string;
  nombreimpresora: string;
  tipoimpresion: string;
  rol: string;
  multialmacen: string;
}

export interface EmisorResponse {
  data: {
    emisor: Emisor;
  };
  url: string;
}
/* 
{
  "data": {
    "emisor": {
      "id": 1,
      "tipodoc": "6",
      "ruc": "10472115206",
      "razon_social": "BOTICA FARMA SALUD Y VIDA",
      "nombre_comercial": "FARMA SALUD Y VIDA",
      "direccion": "JR: LIBERTAD N° 158  LIRCAY - ANGARAES - HUANCAVELICA",
      "telefono": "963907692",
      "pais": "PE",
      "departamento": "HUANCAVELICA",
      "provincia": "ANGARAES",
      "distrito": "LIRCAY",
      "ubigeo": "090301",
      "usuario_sol": "MODDATOS",
      "clave_sol": "231123123123",
      "usuario_prueba": "MODDATOS",
      "clave_prueba": "MODDATOS",
      "clave_certificado": "4324324234234",
      "certificado": "",
      "certificado_prueba": "certificado_prueba.pfx",
      "logo": "logo.png",
      "modo": "n",
      "afectoigv": "s",
      "correo_ventas": "ventas@apifacturacion.com",
      "correo_soporte": "ventas@apifacturacion.com",
      "servidor": "mboxhosting.com",
      "contrasena": "1105gviG-",
      "puerto": "587",
      "seguridad": "tls",
      "tipo_envio": "smtp",
      "plantilla": "plantilla.css",
      "bienesSelva": "n",
      "serviciosSelva": "n",
      "conexion": "n",
      "igv": 10,
      "client_id": "test-85e5b0ae-255c-4891-a595-0b98c65c9854",
      "secret_id": "test-Hty/M6QshYvPgItX2P0+Kw==",
      "clavePublica": "6LdTdcggAAAAAPzue7S6tJumtvWlWCS_Pa1kxPVE",
      "clavePrivada": "6LdTdcggAAAAAEvl4ZktiKNXSKE3S6B92LeHbeUS",
      "icbper": "0.50",
      "caja": "s",
      "ipimpresora": "192.168.1.31",
      "nombreimpresora": "POS-80",
      "tipoimpresion": "normal",
      "rol": "principal",
      "multialmacen": "s"
    }
  },
  "url": "http://test.test/"
}
*/
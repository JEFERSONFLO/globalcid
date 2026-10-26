import { BadGatewayException, Injectable } from '@nestjs/common';

import axios from 'axios';
import { GenerarComprobanteReservaDto } from 'src/aplication/dtos/panelbus/facturacion/factu.dto';
import { ValidateRucDto } from 'src/aplication/dtos/panelbus/facturacion/validate-ruc.dto';
import { prisma } from 'src/lib/prisma';
import { AccountCompany } from 'src/utils/admin-utils';
import { decryptText } from 'src/utils/crypto.util';

@Injectable()
export class FacturacionService {
    

    async enviarComprobante(adminId: string, data: GenerarComprobanteReservaDto) {
        // Obtener datos del admin
        const admin = await AccountCompany(adminId);
        const companyId = admin.company.id;

        // Buscar configuración de facturación
        const config = await prisma.companyElectronicBilling.findUnique({
            where: { companyId },
        });

        if (!config) {
            throw new BadGatewayException('La empresa no configuró facturación electrónica.');
        }

        const apiUrl = config.apiUrl;
        const apiToken = decryptText(config.apiToken);

        // Enviar comprobante a Nubefact
        const { data: respuestaNubefact } = await axios.post(apiUrl, data, {
            headers: {
                "Authorization": "Token token=" + apiToken,
                "Content-Type": "application/json",
            },
        });

        // ----------------------------------------------------
        // GUARDAR EL COMPROBANTE EN LA BASE DE DATOS
        // ----------------------------------------------------

        await prisma.electronicInvoice.create({
            data: {
                companyId,
                billingConfigId: config.id,

                tipoComprobante: respuestaNubefact.tipo_de_comprobante,
                serie: respuestaNubefact.serie,
                numero: respuestaNubefact.numero,

                aceptadaPorSunat: respuestaNubefact.aceptada_por_sunat ?? false,
                sunatDescripcion: respuestaNubefact.sunat_description,
                sunatNote: respuestaNubefact.sunat_note,
                sunatResponseCode: respuestaNubefact.sunat_responsecode,
                sunatSoapError: respuestaNubefact.sunat_soap_error,

                enlace: respuestaNubefact.enlace,
                enlacePdf: respuestaNubefact.enlace_del_pdf,
                enlaceXml: respuestaNubefact.enlace_del_xml,
                enlaceCdr: respuestaNubefact.enlace_del_cdr,

                codigoHash: respuestaNubefact.codigo_hash,
                digestValue: respuestaNubefact.digest_value,
                codigoBarras: respuestaNubefact.codigo_de_barras,
                cadenaQR: respuestaNubefact.cadena_para_codigo_qr,

                rawResponse: respuestaNubefact, // Guarda TODOS los datos
            },
        });

        // Devolver al cliente la respuesta original
        return respuestaNubefact;
    }


    async validarRuc(dto: ValidateRucDto) {
        if (!dto || dto.ruc.length !== 11) {
            return { error: 'RUC inválido' };
        }

        try {
            const response = await fetch(`https://api.apis.net.pe/v1/ruc?numero=${dto.ruc}`);

            if (!response.ok) {
                return { error: 'Error consultando API de RUC' };
            }

            const data = await response.json();

            // Si no trae datos, el RUC no existe
            if (!data?.numeroDocumento && !data?.ruc) {
                return { error: 'El RUC no existe en SUNAT' };
            }

            return {
                success: true,
                data,
            };

        } catch (error) {
            console.error('Error validando RUC:', error);
            return { error: 'Error interno validando RUC' };
        }
    }
}

import { api } from "../axios";
import { handleError } from "@/utils/error.handler";

const BASE_CLIENT = "v1/mensualidades/clientes";
const BASE_ADMIN = "v1/mensualidades/admin";

class MensualidadesService {
  // ── Cliente ───────────────────────────────────────────────

  // GET /v1/mensualidades/clientes/mis-mensualidades
  async getMisMensualidades() {
    try {
      const { data } = await api.get(`${BASE_CLIENT}/mis-mensualidades`);
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  async getMiMensualidadById(id) {
    try {
      const { data } = await api.get(`${BASE_CLIENT}/detalle/${id}`);
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  // GET /v1/mensualidades/clientes/mis-mensualidades/{id}
  // 404 si no existe o no pertenece al usuario autenticado
  async cambiarPlacas(payload) {
    try {
      const { data } = await api.post(`${BASE_CLIENT}/cambio-placas`, payload);
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  // POST /v1/mensualidades/clientes/cambio-autorizacion
  // cambio de placas si es carro a moto no cobra nada, si cambia de moto a carro cobra el excedente

  async cambiarAutorizacion({ IdPersonaAutorizada, Placas }) {
    try {
      const { data } = await api.post(`${BASE_CLIENT}/cambio-autorizacion`, {
        IdPersonaAutorizada,
        Placas,
      });
      return data;
    } catch (error) {
      // 409 requierePago es informativo, no mostrar alerta de error
      if (error?.response?.status === 409) {
        return { error: true, status: 409, data: error.response.data };
      }
      return handleError(error);
    }
  }

  // GET /v1/autorizaciones-mensuales/changes?IdPersona={id}
  async getChangesByPersona(idPersona) {
    try {
      const { data } = await api.get("v1/autorizaciones-mensuales/changes", {
        params: { IdPersona: idPersona },
      });
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  // GET /v1/mensualidades/clientes/congelamientos/{idPersona}
  // 400 si no existe la persona autorizada
  async getCongelamiento(idPersona) {
    try {
      const { data } = await api.get(
        `${BASE_CLIENT}/congelamientos/${idPersona}`,
      );
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  // POST /v1/mensualidades/clientes/congelamientos/{idPersona}
  // Body: { FechaInicioPeriodoNvo: ISO date-time, Observacion }
  // 201 sin body | 400 no se puede congelar | 409 congelamiento activo solapado
  async crearCongelamiento(idPersona, { FechaInicioPeriodoNvo, Observacion }) {
    try {
      const { data } = await api.post(
        `${BASE_CLIENT}/congelamientos/${idPersona}`,
        {
          FechaInicioPeriodoNvo: new Date(FechaInicioPeriodoNvo).toISOString(),
          Observacion,
        },
      );
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  // POST /v1/mensualidades/clientes/agregar-mensualidad
  // Body: { Documento, Nombres, Apellidos, Email, Telefono, IdEstacionamiento,
  //         Estado, Sincronizacion, Old, IdTarjeta?, IdAutorizacion?, FechaInicio?,
  //         FechaFin?, Placa1-5?, EstudianteUcc, CodigoEstudianteUCC?, TipoUcc? }
  // 201 éxito | 400 datos inválidos | 401 no autorizado | 409 documento/correo duplicado
  async agregarMensualidad(payload) {
    try {
      const { data } = await api.post(
        `${BASE_CLIENT}/agregar-mensualidad`,
        payload,
      );
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  async permitirCobroTarjeta(id) {
    try {
      const response = await api.patch(
        `${BASE_CLIENT}/permitir-cobro-tarjeta/${id}`,
      );
      return response.data;
    } catch (error) {
      return handleError(error);
    }
  }

  // ── Admin ─────────────────────────────────────────────────

  // GET /v1/mensualidades/admin?sede={id}&page&limit&search
  // sede es obligatorio — 400 si no se envía | 403 sin permiso VER-MENSUALIDADES
  async getAllBySede({ sede, page = 1, limit = 10, search = "" } = {}) {
    try {
      const params = { sede, page, limit };
      if (search) params.search = search;
      const { data } = await api.get(BASE_ADMIN, { params });
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  // GET /v1/mensualidades/admin/detalle/{id}
  // 403 sin permiso | 404 no encontrada
  async getDetalleById(id) {
    try {
      const { data } = await api.get(`${BASE_ADMIN}/detalle/${id}`);
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  // GET /v1/mensualidades/admin/api-sede/{idsede}/{documento}
  // Consulta directa a la API local de la sede vía gateway
  // 404 si la persona no existe en la sede
  async getDesdeApiSede(idsede, documento) {
    try {
      const { data } = await api.get(
        `${BASE_ADMIN}/api-sede/${idsede}/${documento}`,
      );
      return data;
    } catch (error) {
      if (error?.response?.status === 404) {
        return { error: true, status: 404, data: error.response.data };
      }
      return handleError(error);
    }
  }

  // PUT /v1/mensualidades/admin/{id}
  // Body: todos los campos opcionales — NombreApellidos, IdAutorizacion, Nit,
  //       NombreEmpresa, Placa1-5, Estado, FechaInicio, FechaFin
  // Fechas en formato "YYYY-MM-DD HH:mm:ss"
  // 403 sin permiso | 404 no encontrada
  async updateById(id, dto) {
    try {
      const { data } = await api.put(`${BASE_ADMIN}/${id}`, dto);
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  // Historial Cambio de placas

  async getHistorialCambioPlacas({
    page = 1,
    limit = 10,
    search = "",
    sede = "",
  } = {}) {
    try {
      const params = { page, limit };
      if (search) params.search = search;
      if (sede) params.sede = sede;
      const { data } = await api.get(`${BASE_ADMIN}/cambio-placas`, { params });
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  async getDetalleCambioPlacas(id) {
    try {
      const { data } = await api.get(`${BASE_ADMIN}/cambio-placas/${id}`);
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  async getUltimaRecarga(documento){
    try{
       const response = await api.get(`${BASE_CLIENT}/registro-recarga/${documento}`);
       return response.data
    }
    catch(error){
      return handleError(error);
    }
  }

  // PUT /v1/cambio-estacionamiento/{IdPersonaAutorizada}
  // Body: { IdEstacionamientoNuevo, IdAutorizacion }
  async cambiarEstacionamiento(id, dto) {
    try {
      const { data } = await api.put(`v1/cambio-estacionamiento/${id}`, dto);
      return data;
    } catch (error) {
      return handleError(error);
    }
  }

  // POST /v1/mensualidades/admin/enviar-tarjeta
  // Body: { IdEstacionamiento, Documento }
  async enviarTarjeta(dto) {
    try {
      const { data } = await api.post(`${BASE_ADMIN}/enviar-tarjeta`, dto);
      return data;
    } catch (error) {
      return handleError(error);
    }
  }
}

export default new MensualidadesService();

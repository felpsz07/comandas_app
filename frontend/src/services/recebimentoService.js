import { API_ENDPOINTS } from '../config/apiConfig';
import api from './api';

const { RECEBIMENTO } = API_ENDPOINTS;

export const recebimentoService = {
  // Dashboard com todas as comandas abertas (resumo, sem itens)
  getDashboard: async () => {
    const response = await api.get(RECEBIMENTO.DASHBOARD);
    return response.data;
  },

  // Detalhe de uma ou mais comandas para conferência (com itens completos e fotos)
  getComandasDetalhe: async (comandasIds = []) => {
    const idsParam = comandasIds.join(',');
    const response = await api.get(RECEBIMENTO.DETALHE.replace(':ids', idsParam));
    return response.data;
  },

  // Recebimento completo — fecha N comandas em uma única operação atômica
  receberCompleto: async (recebimentoData) => {
    const response = await api.post(RECEBIMENTO.RECEBER, recebimentoData);
    return response.data;
  },

  // Gerar comprovante de um recebimento já realizado
  getComprovante: async (recebimentoId) => {
    const response = await api.get(RECEBIMENTO.COMPROVANTE.replace(':id', recebimentoId));
    return response.data;
  },
};

export default recebimentoService;
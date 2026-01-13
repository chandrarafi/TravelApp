import api from './api';
import {API_ENDPOINTS} from '../constants/api';
import {Mobil, Rute, Bangku, MobilFormData, RuteFormData} from '../types/master';

// Mobil Service
export const mobilService = {
  async getAll(): Promise<Mobil[]> {
    const response = await api.get(API_ENDPOINTS.MOBIL);
    return response.data.data;
  },

  async getById(id: number): Promise<Mobil> {
    const response = await api.get(`${API_ENDPOINTS.MOBIL}/${id}`);
    return response.data.data;
  },

  async create(data: MobilFormData): Promise<Mobil> {
    const formData = new FormData();
    formData.append('kode', data.kode);
    formData.append('nama_mobil', data.nama_mobil);
    formData.append('nomor_plat', data.nomor_plat);
    formData.append('merek', data.merek);
    if (data.tipe) formData.append('tipe', data.tipe);
    formData.append('kapasitas', data.kapasitas.toString());
    if (data.foto) {
      formData.append('foto', {
        uri: data.foto.uri,
        type: data.foto.type || 'image/jpeg',
        name: data.foto.fileName || 'photo.jpg',
      } as any);
    }
    formData.append('aktif', data.aktif ? '1' : '0');

    const response = await api.post(API_ENDPOINTS.MOBIL, formData, {
      headers: {'Content-Type': 'multipart/form-data'},
    });
    return response.data.data;
  },

  async update(id: number, data: MobilFormData): Promise<Mobil> {
    const formData = new FormData();
    formData.append('_method', 'PUT');
    formData.append('kode', data.kode);
    formData.append('nama_mobil', data.nama_mobil);
    formData.append('nomor_plat', data.nomor_plat);
    formData.append('merek', data.merek);
    if (data.tipe) formData.append('tipe', data.tipe);
    formData.append('kapasitas', data.kapasitas.toString());
    if (data.foto?.uri) {
      formData.append('foto', {
        uri: data.foto.uri,
        type: data.foto.type || 'image/jpeg',
        name: data.foto.fileName || 'photo.jpg',
      } as any);
    }
    formData.append('aktif', data.aktif ? '1' : '0');

    const response = await api.post(`${API_ENDPOINTS.MOBIL}/${id}`, formData, {
      headers: {'Content-Type': 'multipart/form-data'},
    });
    return response.data.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`${API_ENDPOINTS.MOBIL}/${id}`);
  },

  // Bangku
  async getBangku(mobilId: number): Promise<{mobil: Mobil; bangku: Bangku[]}> {
    const response = await api.get(`${API_ENDPOINTS.MOBIL}/${mobilId}/bangku`);
    return response.data.data;
  },

  async createBangku(mobilId: number, data: Partial<Bangku>): Promise<Bangku> {
    const response = await api.post(`${API_ENDPOINTS.MOBIL}/${mobilId}/bangku`, data);
    return response.data.data;
  },

  async bulkCreateBangku(mobilId: number, jumlah: number, prefix?: string): Promise<Bangku[]> {
    const response = await api.post(`${API_ENDPOINTS.MOBIL}/${mobilId}/bangku/bulk`, {
      jumlah_bangku: jumlah,
      prefix,
    });
    return response.data.data;
  },

  async deleteBangku(mobilId: number, bangkuId: number): Promise<void> {
    await api.delete(`${API_ENDPOINTS.MOBIL}/${mobilId}/bangku/${bangkuId}`);
  },
};

// Rute Service
export const ruteService = {
  async getAll(): Promise<Rute[]> {
    const response = await api.get(API_ENDPOINTS.RUTE);
    return response.data.data;
  },

  async getById(id: number): Promise<Rute> {
    const response = await api.get(`${API_ENDPOINTS.RUTE}/${id}`);
    return response.data.data;
  },

  async create(data: RuteFormData): Promise<Rute> {
    const response = await api.post(API_ENDPOINTS.RUTE, data);
    return response.data.data;
  },

  async update(id: number, data: RuteFormData): Promise<Rute> {
    const response = await api.put(`${API_ENDPOINTS.RUTE}/${id}`, data);
    return response.data.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`${API_ENDPOINTS.RUTE}/${id}`);
  },
};

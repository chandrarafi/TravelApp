import api from './api';
import { API_BASE_URL, API_ENDPOINTS } from '../constants/api';
import { Pemesanan, PemesananFormData, BangkuTersedia, Tiket } from '../types/pemesanan';
import { Rute } from '../types/master';
import { LaporanPemesanan, LaporanBulanan, LaporanPerRute } from '../types/laporan';

// Public
export const publicService = {
  async searchRute(kotaAsal?: string, kotaTujuan?: string): Promise<Rute[]> {
    const params = new URLSearchParams();
    if (kotaAsal) params.append('kota_asal', kotaAsal);
    if (kotaTujuan) params.append('kota_tujuan', kotaTujuan);
    const response = await api.get(`${API_ENDPOINTS.SEARCH_RUTE}?${params}`);
    return response.data.data;
  },

  async getBangkuTersedia(ruteId: number, tanggal: string): Promise<BangkuTersedia | null> {
    try {
      const response = await api.get(`${API_ENDPOINTS.RUTE}/${ruteId}/bangku-tersedia?tanggal=${tanggal}`);
      return response.data.data || null;
    } catch (error) {
      throw error;
    }
  },
};

// User Pemesanan
export const pemesananService = {
  async getAll(): Promise<Pemesanan[]> {
    const response = await api.get(API_ENDPOINTS.PEMESANAN);
    return response.data.data;
  },

  async getById(id: number): Promise<Pemesanan> {
    const response = await api.get(`${API_ENDPOINTS.PEMESANAN}/${id}`);
    return response.data.data;
  },

  async create(data: PemesananFormData): Promise<Pemesanan> {
    const response = await api.post(API_ENDPOINTS.PEMESANAN, data);
    return response.data.data;
  },

  async uploadBukti(id: number, foto: any): Promise<Pemesanan> {
    const formData = new FormData();
    formData.append('bukti_pembayaran', {
      uri: foto.uri,
      type: foto.type || 'image/jpeg',
      name: foto.fileName || 'bukti.jpg',
    } as any);
    const response = await api.post(`${API_ENDPOINTS.PEMESANAN}/${id}/upload-bukti`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data.data;
  },

  async cancel(id: number): Promise<void> {
    await api.post(`${API_ENDPOINTS.PEMESANAN}/${id}/cancel`);
  },

  async getTiket(id: number): Promise<Tiket> {
    const response = await api.get(`${API_ENDPOINTS.PEMESANAN}/${id}/tiket`);
    return response.data.data;
  },

  getTiketPdfUrl(id: number): string {
    return `${API_BASE_URL}${API_ENDPOINTS.PEMESANAN}/${id}/tiket-pdf`;
  },
};

// Admin Pemesanan
export const adminPemesananService = {
  async getAll(status?: string, tanggal?: string): Promise<Pemesanan[]> {
    const params = new URLSearchParams();
    if (status) params.append('status', status);
    if (tanggal) params.append('tanggal', tanggal);
    const response = await api.get(`${API_ENDPOINTS.ADMIN_PEMESANAN}?${params}`);
    return response.data.data;
  },

  async approve(id: number): Promise<void> {
    await api.post(`${API_ENDPOINTS.ADMIN_PEMESANAN}/${id}/approve`);
  },

  async reject(id: number): Promise<void> {
    await api.post(`${API_ENDPOINTS.ADMIN_PEMESANAN}/${id}/reject`);
  },

  async complete(id: number): Promise<void> {
    await api.post(`${API_ENDPOINTS.ADMIN_PEMESANAN}/${id}/complete`);
  },
};


// Laporan Service (Admin)
export const laporanService = {
  async getPemesanan(params?: {
    tanggal_awal?: string;
    tanggal_akhir?: string;
    bulan?: number;
    tahun?: number;
    status?: string;
  }): Promise<LaporanPemesanan> {
    const searchParams = new URLSearchParams();
    if (params?.tanggal_awal) searchParams.append('tanggal_awal', params.tanggal_awal);
    if (params?.tanggal_akhir) searchParams.append('tanggal_akhir', params.tanggal_akhir);
    if (params?.bulan) searchParams.append('bulan', params.bulan.toString());
    if (params?.tahun) searchParams.append('tahun', params.tahun.toString());
    if (params?.status) searchParams.append('status', params.status);
    const response = await api.get(`${API_ENDPOINTS.LAPORAN_PEMESANAN}?${searchParams}`);
    return response.data.data;
  },

  async getBulanan(tahun: number): Promise<LaporanBulanan> {
    const response = await api.get(`${API_ENDPOINTS.LAPORAN_BULANAN}?tahun=${tahun}`);
    return response.data.data;
  },

  async getPerRute(params?: {
    tanggal_awal?: string;
    tanggal_akhir?: string;
  }): Promise<LaporanPerRute[]> {
    const searchParams = new URLSearchParams();
    if (params?.tanggal_awal) searchParams.append('tanggal_awal', params.tanggal_awal);
    if (params?.tanggal_akhir) searchParams.append('tanggal_akhir', params.tanggal_akhir);
    const response = await api.get(`${API_ENDPOINTS.LAPORAN_PER_RUTE}?${searchParams}`);
    return response.data.data;
  },
};

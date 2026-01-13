export interface Mobil {
  id: number;
  kode: string;
  nama_mobil: string;
  nomor_plat: string;
  merek: string;
  tipe?: string;
  kapasitas: number;
  foto?: string;
  aktif: boolean;
}

export interface Bangku {
  id: number;
  mobil_id: number;
  kode_bangku: string;
  posisi?: string;
  baris?: number;
  tersedia: boolean;
}

export interface Rute {
  id: number;
  kode: string;
  kota_asal: string;
  kota_tujuan: string;
  jam_berangkat: string;
  mobil_id: number;
  jarak_km?: number;
  estimasi_jam?: number;
  harga: string;
  aktif: boolean;
  mobil?: Mobil;
}

export interface MobilFormData {
  kode: string;
  nama_mobil: string;
  nomor_plat: string;
  merek: string;
  tipe?: string;
  kapasitas: number;
  foto?: any;
  aktif?: boolean;
}

export interface RuteFormData {
  kode: string;
  kota_asal: string;
  kota_tujuan: string;
  jam_berangkat: string;
  mobil_id: number;
  jarak_km?: number;
  estimasi_jam?: number;
  harga: string;
  aktif?: boolean;
}

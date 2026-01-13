import { Mobil, Rute, Bangku } from './master';

export type PemesananStatus = 'pending' | 'paid' | 'confirmed' | 'cancelled' | 'completed';

export interface Pemesanan {
  id: number;
  kode_pemesanan: string;
  user_id: number;
  rute_id: number;
  bangku_id: number;
  tanggal_berangkat: string;
  nama_penumpang: string;
  no_hp: string;
  harga_total: string;
  jenis_pembayaran: 'dp' | 'lunas';
  jumlah_dp?: string;
  sisa_pembayaran?: number;
  bukti_pembayaran?: string;
  status: PemesananStatus;
  created_at: string;
  updated_at: string;
  rute?: Rute;
  bangku?: Bangku;
  user?: { id: number; name: string; email: string };
}

export interface PemesananFormData {
  rute_id: number;
  bangku_id: number;
  tanggal_berangkat: string;
  nama_penumpang: string;
  no_hp: string;
  jenis_pembayaran: 'dp' | 'lunas';
  jumlah_dp?: number;
}

export interface BangkuTersedia {
  rute: Rute;
  tanggal: string;
  mobil: Mobil;
  bangku: (Bangku & { tersedia: boolean })[];
}

export interface Tiket {
  tiket: {
    kode_tiket: string;
    status: string;
    tanggal_pemesanan: string;
  };
  penumpang: {
    nama: string;
    no_hp: string;
  };
  perjalanan: {
    kode_rute: string;
    kota_asal: string;
    kota_tujuan: string;
    tanggal_berangkat: string;
    jam_berangkat: string;
    estimasi_jam: number;
  };
  mobil: {
    nama_mobil: string;
    nomor_plat: string;
    merek: string;
  };
  bangku: {
    kode_bangku: string;
    posisi: string;
  };
  pembayaran: {
    harga_total: string;
    jenis_pembayaran: string;
    jumlah_dp?: string;
    sisa_pembayaran?: number;
    status_lunas: string;
  };
}

export interface LaporanSummary {
  total_pemesanan: number;
  total_pendapatan: number;
  total_dp: number;
  by_status: {
    pending: number;
    paid: number;
    confirmed: number;
    cancelled: number;
    completed: number;
  };
  by_jenis_pembayaran: {
    dp: number;
    lunas: number;
  };
}

export interface LaporanPemesanan {
  summary: LaporanSummary;
  pemesanan: any[];
}

export interface LaporanBulanan {
  tahun: number;
  total_tahun: {
    total_pemesanan: number;
    total_pendapatan: number;
  };
  per_bulan: {
    bulan: number;
    nama_bulan: string;
    total_pemesanan: number;
    pendapatan: number;
  }[];
}

export interface LaporanPerRute {
  rute_id: number;
  kode_rute: string;
  kota_asal: string;
  kota_tujuan: string;
  total_pemesanan: number;
  pendapatan: number;
  selesai: number;
}

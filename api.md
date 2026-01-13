# API Documentation

Base URL: `https://api.makelen.web.id/api`

---

## Authentication

### Login

Authenticate user and get access token.

**Endpoint:** `POST /login`

**Headers:**
| Header | Value |
|--------|-------|
| Content-Type | application/json |
| Accept | application/json |

**Request Body:**
```json
{
  "email": "string (required)",
  "password": "string (required)",
  "device_name": "string (optional)"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": 1,
      "name": "Admin",
      "email": "admin@makelen.web.id",
      "phone": "081234567890",
      "role": "admin"
    },
    "token": "1|abc123xyz...",
    "token_type": "Bearer"
  }
}
```

**Error Response (422):**
```json
{
  "message": "The provided credentials are incorrect.",
  "errors": {
    "email": ["The provided credentials are incorrect."]
  }
}
```

**Example cURL:**
```bash
curl -X POST https://api.makelen.web.id/api/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"email":"admin@makelen.web.id","password":"password123"}'
```

---

### Register

Create a new user account. **This endpoint is for users only, not admin.**

**Endpoint:** `POST /register`

**Headers:**
| Header | Value |
|--------|-------|
| Content-Type | application/json |
| Accept | application/json |

**Request Body:**
```json
{
  "name": "string (required, max:255)",
  "email": "string (required, unique)",
  "phone": "string (required, max:20)",
  "password": "string (required, min:8)",
  "password_confirmation": "string (required)"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "081234567890",
      "role": "user"
    },
    "token": "1|abc123xyz...",
    "token_type": "Bearer"
  }
}
```

**Example cURL:**
```bash
curl -X POST https://api.makelen.web.id/api/register \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","phone":"081234567890","password":"password123","password_confirmation":"password123"}'
```

---

### Get Current User

Get authenticated user profile.

**Endpoint:** `GET /me`

**Headers:**
| Header | Value |
|--------|-------|
| Authorization | Bearer {token} |
| Accept | application/json |

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "Admin",
      "email": "admin@makelen.web.id",
      "email_verified_at": "2026-01-08T00:00:00.000000Z",
      "created_at": "2026-01-08T00:00:00.000000Z",
      "updated_at": "2026-01-08T00:00:00.000000Z"
    }
  }
}
```

---

### Logout

Revoke current access token.

**Endpoint:** `POST /logout`

**Headers:**
| Header | Value |
|--------|-------|
| Authorization | Bearer {token} |
| Accept | application/json |

**Success Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## Using Authentication Token

For protected endpoints, include the token in the Authorization header:

```
Authorization: Bearer 1|abc123xyz...
```

---

## Master Data (Admin Only)

> **Note:** Semua endpoint master data hanya dapat diakses oleh user dengan role `admin`.

---

### Master Rute

#### Get All Rute

**Endpoint:** `GET /rute`

**Headers:**
| Header | Value |
|--------|-------|
| Authorization | Bearer {admin_token} |
| Accept | application/json |

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "kode": "PDG-PKU-08",
      "kota_asal": "Padang",
      "kota_tujuan": "Pekanbaru",
      "jam_berangkat": "08:00:00",
      "mobil_id": 1,
      "jarak_km": 250,
      "estimasi_jam": 5,
      "harga": "150000.00",
      "aktif": true,
      "mobil": {
        "id": 1,
        "kode": "AVZ-001",
        "nama_mobil": "Avanza Veloz",
        "nomor_plat": "BA 1234 AB",
        "kapasitas": 7
      }
    }
  ]
}
```

---

#### Create Rute

**Endpoint:** `POST /rute`

**Headers:**
| Header | Value |
|--------|-------|
| Authorization | Bearer {admin_token} |
| Content-Type | application/json |

**Request Body:**
```json
{
  "kode": "string (required, unique)",
  "kota_asal": "string (required)",
  "kota_tujuan": "string (required)",
  "jam_berangkat": "time (required, format: HH:mm)",
  "mobil_id": "integer (required, exists in mobil)",
  "jarak_km": "integer (optional)",
  "estimasi_jam": "integer (optional)",
  "harga": "numeric (required)",
  "aktif": "boolean (optional, default: true)"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Rute berhasil ditambahkan",
  "data": { ... }
}
```

---

#### Get Rute by ID

**Endpoint:** `GET /rute/{id}`

---

#### Update Rute

**Endpoint:** `PUT /rute/{id}`

---

#### Delete Rute

**Endpoint:** `DELETE /rute/{id}`

---

### Master Mobil

#### Get All Mobil

**Endpoint:** `GET /mobil`

**Headers:**
| Header | Value |
|--------|-------|
| Authorization | Bearer {admin_token} |
| Accept | application/json |

**Success Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "kode": "AVZ-001",
      "nama_mobil": "Avanza Veloz",
      "nomor_plat": "BA 1234 AB",
      "merek": "Toyota",
      "tipe": "MPV",
      "kapasitas": 7,
      "foto": "mobil/filename.jpg",
      "aktif": true
    }
  ]
}
```

---

#### Create Mobil

**Endpoint:** `POST /mobil`

**Headers:**
| Header | Value |
|--------|-------|
| Authorization | Bearer {admin_token} |
| Content-Type | multipart/form-data |

**Request Body (form-data):**
| Field | Type | Required |
|-------|------|----------|
| kode | string | Yes (unique) |
| nama_mobil | string | Yes |
| nomor_plat | string | Yes (unique) |
| merek | string | Yes |
| tipe | string | No |
| kapasitas | integer | Yes |
| foto | file (image) | Yes (jpeg,png,jpg,webp max:2MB) |
| aktif | boolean | No (default: true) |

**Success Response (201):**
```json
{
  "success": true,
  "message": "Mobil berhasil ditambahkan",
  "data": { ... }
}
```

**Example cURL:**
```bash
curl -X POST https://api.makelen.web.id/api/mobil \
  -H "Authorization: Bearer {admin_token}" \
  -F "nama_mobil=Avanza Veloz" \
  -F "nomor_plat=BA 1234 AB" \
  -F "merek=Toyota" \
  -F "tipe=MPV" \
  -F "kapasitas=7" \
  -F "foto=@/path/to/photo.jpg" \
  -F "deskripsi=Mobil nyaman"
```

---

#### Get Mobil by ID

**Endpoint:** `GET /mobil/{id}`

---

#### Update Mobil

**Endpoint:** `PUT /mobil/{id}` atau `POST /mobil/{id}` (dengan `_method=PUT`)

> **Note:** Untuk update dengan foto, gunakan `POST` dengan field `_method=PUT` karena `multipart/form-data`.

---

#### Delete Mobil

**Endpoint:** `DELETE /mobil/{id}`

---

### Master Bangku (Kursi Mobil)

Setiap mobil memiliki daftar bangku yang dapat dipilih oleh penumpang.

#### Get All Bangku

Menampilkan semua bangku untuk mobil tertentu.

**Endpoint:** `GET /mobil/{mobil_id}/bangku`

**Headers:**
| Header | Value |
|--------|-------|
| Authorization | Bearer {admin_token} |
| Accept | application/json |

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "mobil": {
      "id": 1,
      "nama_mobil": "Avanza Veloz",
      "nomor_plat": "BA 1234 AB"
    },
    "bangku": [
      {
        "id": 1,
        "mobil_id": 1,
        "kode_bangku": "1",
        "posisi": "depan",
        "baris": 1,
        "tersedia": true
      },
      {
        "id": 2,
        "mobil_id": 1,
        "kode_bangku": "2",
        "posisi": "tengah",
        "baris": 2,
        "tersedia": true
      }
    ]
  }
}
```

---

#### Create Bangku

Menambahkan satu bangku ke mobil.

**Endpoint:** `POST /mobil/{mobil_id}/bangku`

**Headers:**
| Header | Value |
|--------|-------|
| Authorization | Bearer {admin_token} |
| Content-Type | application/json |

**Request Body:**
```json
{
  "kode_bangku": "string (required, max:10)",
  "posisi": "string (optional) - depan/tengah/belakang/samping_supir",
  "baris": "integer (optional) - nomor baris",
  "tersedia": "boolean (optional, default: true)"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Bangku berhasil ditambahkan",
  "data": { ... }
}
```

---

#### Bulk Create Bangku

Membuat banyak bangku sekaligus secara otomatis.

**Endpoint:** `POST /mobil/{mobil_id}/bangku/bulk`

**Headers:**
| Header | Value |
|--------|-------|
| Authorization | Bearer {admin_token} |
| Content-Type | application/json |

**Request Body:**
```json
{
  "jumlah_bangku": "integer (required, 1-50)",
  "prefix": "string (optional) - contoh: 'A' untuk A1, A2, A3..."
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "10 bangku berhasil ditambahkan",
  "data": [ ... ]
}
```

**Example cURL:**
```bash
# Membuat 10 bangku dengan kode 1, 2, 3, ... 10
curl -X POST https://api.makelen.web.id/api/mobil/1/bangku/bulk \
  -H "Authorization: Bearer {admin_token}" \
  -H "Content-Type: application/json" \
  -d '{"jumlah_bangku": 10}'

# Membuat 10 bangku dengan kode A1, A2, A3, ... A10
curl -X POST https://api.makelen.web.id/api/mobil/1/bangku/bulk \
  -H "Authorization: Bearer {admin_token}" \
  -H "Content-Type: application/json" \
  -d '{"jumlah_bangku": 10, "prefix": "A"}'
```

---

#### Update Bangku

**Endpoint:** `PUT /mobil/{mobil_id}/bangku/{bangku_id}`

**Request Body:**
```json
{
  "kode_bangku": "string (optional)",
  "posisi": "string (optional)",
  "baris": "integer (optional)",
  "tersedia": "boolean (optional)"
}
```

---

#### Delete Bangku

**Endpoint:** `DELETE /mobil/{mobil_id}/bangku/{bangku_id}`

---

## Error Response (Admin Only)

Jika user bukan admin mencoba mengakses endpoint master data:

```json
{
  "success": false,
  "message": "Akses ditolak. Hanya admin yang dapat mengakses."
}
```
**HTTP Status:** 403 Forbidden

---

## Public Endpoints

### Search Rute

Mencari rute yang tersedia (tanpa login).

**Endpoint:** `GET /rute/search`

**Query Parameters:**
| Parameter | Type | Deskripsi |
|-----------|------|-----------|
| kota_asal | string | Filter kota asal |
| kota_tujuan | string | Filter kota tujuan |

**Example:** `GET /rute/search?kota_asal=Padang&kota_tujuan=Pekanbaru`

---

### Check Bangku Tersedia

Cek bangku yang tersedia untuk rute dan tanggal tertentu.

**Endpoint:** `GET /rute/{rute_id}/bangku-tersedia?tanggal=2026-01-15`

**Response:**
```json
{
  "success": true,
  "data": {
    "rute": { "id": 1, "kode": "PDG-PKU-08", "harga": "150000.00" },
    "tanggal": "2026-01-15",
    "mobil": { "id": 1, "nama_mobil": "Avanza Veloz", "kapasitas": 7 },
    "bangku": [
      { "id": 1, "kode_bangku": "1", "posisi": "samping_supir", "tersedia": true },
      { "id": 2, "kode_bangku": "2", "posisi": "depan", "tersedia": false }
    ]
  }
}
```

---

## Pemesanan (User)

Semua endpoint pemesanan membutuhkan authentication.

### Create Pemesanan

**Endpoint:** `POST /pemesanan`

**Request Body:**
```json
{
  "rute_id": "integer (required)",
  "bangku_id": "integer (required)",
  "tanggal_berangkat": "date (required, format: Y-m-d)",
  "nama_penumpang": "string (required)",
  "no_hp": "string (required)",
  "jenis_pembayaran": "dp|lunas (required)",
  "jumlah_dp": "numeric (required if jenis_pembayaran=dp, min 30% harga)"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "Pemesanan berhasil dibuat. Silakan upload bukti pembayaran.",
  "data": {
    "kode_pemesanan": "TRV260108ABCD",
    "status": "pending",
    ...
  }
}
```

---

### List Pemesanan User

**Endpoint:** `GET /pemesanan`

---

### Detail Pemesanan

**Endpoint:** `GET /pemesanan/{id}`

---

### Upload Bukti Pembayaran

**Endpoint:** `POST /pemesanan/{id}/upload-bukti`

**Headers:** `Content-Type: multipart/form-data`

**Request Body (form-data):**
| Field | Type | Required |
|-------|------|----------|
| bukti_pembayaran | file (image) | Yes (jpeg,png,jpg,webp max:2MB) |

**Success Response:** Status berubah dari `pending` → `paid`

---

### Cancel Pemesanan

**Endpoint:** `POST /pemesanan/{id}/cancel`

> Hanya bisa dilakukan jika status `pending` atau `paid`.

---

### Get Tiket

Menampilkan data tiket dalam format JSON (untuk print/tampilkan).

**Endpoint:** `GET /pemesanan/{id}/tiket`

> Hanya tersedia untuk status `confirmed` atau `completed`.

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "tiket": {
      "kode_tiket": "TRV260108ABCD",
      "status": "confirmed",
      "tanggal_pemesanan": "2026-01-08 14:00:00"
    },
    "penumpang": {
      "nama": "John Doe",
      "no_hp": "081234567890"
    },
    "perjalanan": {
      "kode_rute": "PDG-PKU-08",
      "kota_asal": "Padang",
      "kota_tujuan": "Pekanbaru",
      "tanggal_berangkat": "2026-01-15",
      "jam_berangkat": "08:00:00",
      "estimasi_jam": 5
    },
    "mobil": {
      "nama_mobil": "Avanza Veloz",
      "nomor_plat": "BA 1234 AB",
      "merek": "Toyota"
    },
    "bangku": {
      "kode_bangku": "1",
      "posisi": "samping_supir"
    },
    "pembayaran": {
      "harga_total": "150000.00",
      "jenis_pembayaran": "dp",
      "jumlah_dp": "50000.00",
      "sisa_pembayaran": 100000,
      "status_lunas": "BELUM LUNAS"
    }
  }
}
```

---

## Admin Pemesanan

### List Semua Pemesanan

**Endpoint:** `GET /admin/pemesanan`

**Query Parameters:**
| Parameter | Type | Deskripsi |
|-----------|------|-----------|
| status | string | Filter by status |
| tanggal | date | Filter by tanggal_berangkat |

---

### Approve Pembayaran

**Endpoint:** `POST /admin/pemesanan/{id}/approve`

> Hanya untuk status `paid`. Mengubah status → `confirmed`

---

### Reject Pembayaran

**Endpoint:** `POST /admin/pemesanan/{id}/reject`

> Hanya untuk status `paid`. Mengubah status → `cancelled`

---

### Complete Pemesanan

**Endpoint:** `POST /admin/pemesanan/{id}/complete`

> Untuk pelunasan (jika DP) dan menyelesaikan perjalanan. Hanya untuk status `confirmed`. Mengubah status → `completed`

---

## Status Flow Pemesanan

```
pending → paid → confirmed → completed
                     ↓
               cancelled
```

| Status | Deskripsi |
|--------|-----------|
| pending | Menunggu upload bukti bayar |
| paid | Bukti sudah diupload, menunggu approval admin |
| confirmed | Admin sudah approve, tiket aktif |
| cancelled | Dibatalkan/ditolak |
| completed | Pelunasan selesai |

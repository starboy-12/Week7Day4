// Memproses data mentah transaksi kasir menjadi data transaksi yang siap digunakan.
function prosesTransaksi(dataMentah) {
  const nama = dataMentah.namaSantri
    .trim()
    .split(/\s+/)
    .map((kata) => kata.charAt(0).toUpperCase() + kata.slice(1).toLowerCase())
    .join(" ");
  const totalSebelumDiskon = Number(dataMentah.totalBelanja);
  const kodeKupon = dataMentah.kodeKupon.trim().toLowerCase();
  const cocokDiskon = kodeKupon.match(/diskon\s*(\d+(?:\.\d+)?)/i);
  const diskonPersen = cocokDiskon ? Number(cocokDiskon[1]) : 0;
  const nilaiDiskon = totalSebelumDiskon * (diskonPersen / 100);
  const totalAkhir = (totalSebelumDiskon - nilaiDiskon).toFixed(2);

  return {
    nama,
    totalSebelumDiskon,
    diskonPersen,
    totalAkhir,
  };
}

// Membuat tabungan dengan saldo privat yang hanya dapat diubah melalui method.
function buatTabunganSantri(namaSantri, saldoAwal) {
  let saldo = Number(saldoAwal);

  return {
    setor(jumlah) {
      if (
        typeof jumlah !== "number" ||
        !Number.isFinite(jumlah) ||
        jumlah <= 0
      ) {
        console.log("Jumlah tidak valid.");
        return saldo;
      }
      saldo += jumlah;
      console.log(
        `${namaSantri} berhasil setor. Saldo terbaru: Rp ${saldo.toFixed(2)}`,
      );
      return saldo;
    },

    tarik(jumlah) {
      if (
        typeof jumlah !== "number" ||
        !Number.isFinite(jumlah) ||
        jumlah <= 0
      ) {
        console.log("Jumlah tidak valid.");
        return saldo;
      }
      if (jumlah > saldo) {
        console.log("Saldo tidak mencukupi.");
        return saldo;
      }
      saldo -= jumlah;
      console.log(
        `${namaSantri} berhasil tarik. Saldo terbaru: Rp ${saldo.toFixed(2)}`,
      );
      return saldo;
    },

    cekSaldo() {
      console.log(`Saldo ${namaSantri}: Rp ${saldo.toFixed(2)}`);
      return saldo;
    },
  };
}

// Mencatat transaksi dengan tanggal dan nama hari saat fungsi dipanggil.
function catatTransaksi(namaSantri, nominal) {
  const waktuTransaksi = new Date();
  const hari = String(waktuTransaksi.getDate()).padStart(2, "0");
  const bulan = String(waktuTransaksi.getMonth() + 1).padStart(2, "0");
  const tahun = waktuTransaksi.getFullYear();
  const namaHari = [
    "Minggu",
    "Senin",
    "Selasa",
    "Rabu",
    "Kamis",
    "Jumat",
    "Sabtu",
  ];

  return {
    nama: namaSantri,
    nominal,
    tanggal: `${hari}/${bulan}/${tahun}`,
    hari: namaHari[waktuTransaksi.getDay()],
  };
}

// Menghitung status jumlah hari dari hari ini menuju tanggal jatuh tempo.
function hariMenujuJatuhTempo(tanggalJatuhTempo) {
  const [tahun, bulan, hari] = tanggalJatuhTempo.split("-").map(Number);
  const hariIni = new Date();
  const tanggalHariIni = new Date(
    hariIni.getFullYear(),
    hariIni.getMonth(),
    hariIni.getDate(),
  );
  const tanggalTujuan = new Date(tahun, bulan - 1, hari);
  const selisihHari = Math.round(
    (tanggalTujuan - tanggalHariIni) / (1000 * 60 * 60 * 24),
  );

  if (selisihHari === 0) {
    return "Jatuh tempo hari ini!";
  }
  if (selisihHari > 0) {
    return `${selisihHari} hari lagi`;
  }
  return `Sudah lewat ${Math.abs(selisihHari)} hari`;
}

const dataTransaksiMentah = [
  {
    namaSantri: "  ahmad fauzi  ",
    kodeKupon: "diskon15",
    totalBelanja: "45000.75",
  },
  { namaSantri: "usman ali", kodeKupon: "DISKON0", totalBelanja: "60000" },
  {
    namaSantri: "siti aminah",
    kodeKupon: "tanpa-kupon",
    totalBelanja: "27500.50",
  },
];

const hasilTransaksi = dataTransaksiMentah.map(prosesTransaksi);

console.log("=== Uji Soal 1 ===");
hasilTransaksi.forEach((transaksi) => console.log(transaksi));

console.log("\n=== Uji Soal 2: Closure ===");
const tabunganAhmad = buatTabunganSantri("Ahmad Fauzi", 100000);
const tabunganUsman = buatTabunganSantri("Usman Ali", 50000);
tabunganAhmad.setor(25000);
tabunganUsman.tarik(10000);
tabunganAhmad.setor(-5000);
tabunganUsman.tarik(100000);
console.log("Akses saldo langsung Ahmad:", tabunganAhmad.saldo);
console.log("Saldo Ahmad dan Usman independen:");
tabunganAhmad.cekSaldo();
tabunganUsman.cekSaldo();

console.log("\n=== Uji Soal 3: Tanggal ===");
const contohCatatan = catatTransaksi("Ahmad Fauzi", 25000);
console.log(contohCatatan);
console.log("Status jatuh tempo:", hariMenujuJatuhTempo("2026-09-01"));

console.log("\n=== Riwayat Transaksi Koperasi ===");
const tabunganBerdasarkanNama = {
  "Ahmad Fauzi": tabunganAhmad,
  "Usman Ali": tabunganUsman,
  "Siti Aminah": buatTabunganSantri("Siti Aminah", 0),
};
const riwayatTransaksi = hasilTransaksi.map((transaksi) => {
  const catatan = catatTransaksi(transaksi.nama, Number(transaksi.totalAkhir));
  tabunganBerdasarkanNama[transaksi.nama].setor(Number(transaksi.totalAkhir));
  return catatan;
});

riwayatTransaksi.forEach((transaksi, indeks) => {
  console.log(
    `${indeks + 1}. ${transaksi.nama} | Rp ${transaksi.nominal.toFixed(2)} | ${transaksi.tanggal} (${transaksi.hari})`,
  );
});
console.log(
  "Status jatuh tempo iuran bulan ini:",
  hariMenujuJatuhTempo("2026-09-01"),
);

if (typeof module !== "undefined") {
  module.exports = {
    prosesTransaksi,
    buatTabunganSantri,
    catatTransaksi,
    hariMenujuJatuhTempo,
  };
}

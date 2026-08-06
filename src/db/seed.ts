import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { campaigns } from "./schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql);

const data = [
  {
    title: "Bantu Biaya Operasi Balita Kurang Gizi",
    slug: "operasi-balita-kurang-gizi",
    description:
      "Anisa (2 tahun) terdiagnosa gizi buruk dan harus segera menjalani operasi. Kami menggalang dana untuk biaya operasi, rawat inap, dan terapi gizi agar Anisa bisa tumbuh sehat. Setiap rupiah Anda sangat berarti.",
    imageUrl: "https://picsum.photos/seed/operasi-balita/600/400",
    category: "Kesehatan",
    targetAmount: "50000000",
    minDonation: "10000",
  },
  {
    title: "Pembangunan Masjid Desa Sukamaju",
    slug: "pembangunan-masjid-desa-sukamaju",
    description:
      "Masjid Al-Ikhlas di Desa Sukamaju sudah tidak layak menampung jamaah. Mari bersama-sama wujudkan tempat ibadah yang layak dan nyaman bagi seluruh warga desa.",
    imageUrl: "https://picsum.photos/seed/masjid-sukamaju/600/400",
    category: "Keagamaan",
    targetAmount: "250000000",
    minDonation: "10000",
  },
  {
    title: "Beasiswa Pendidikan Anak Yatim",
    slug: "beasiswa-pendidikan-anak-yatim",
    description:
      "Beasiswa ini membantu biaya sekolah dan perlengkapan belajar 50 anak yatim agar mereka tetap bisa bersekolah, berprestasi, dan meraih cita-citanya.",
    imageUrl: "https://picsum.photos/seed/beasiswa-yatim/600/400",
    category: "Pendidikan",
    targetAmount: "100000000",
    minDonation: "10000",
  },
  {
    title: "Bantuan Korban Banjir Bandang",
    slug: "bantuan-korban-banjir-bandang",
    description:
      "Banjir bandang melanda tiga desa di Kabupaten Cianjur. Bantuan digunakan untuk kebutuhan mendesak: makanan, air bersih, pakaian, selimut, dan obat-obatan bagi 200 keluarga terdampak.",
    imageUrl: "https://picsum.photos/seed/banjir-bandang/600/400",
    category: "Bencana Alam",
    targetAmount: "150000000",
    minDonation: "10000",
  },
  {
    title: "Santunan Lansia & Dhuafa",
    slug: "santunan-lansia-dhuafa",
    description:
      "Santunan bulanan untuk 100 lansia dan keluarga dhuafa berupa sembako dan kebutuhan pokok, agar mereka dapat menjalani hari-hari dengan lebih layak dan sejahtera.",
    imageUrl: "https://picsum.photos/seed/santunan-lansia/600/400",
    category: "Sosial",
    targetAmount: "75000000",
    minDonation: "10000",
  },
  {
    title: "Air Bersih untuk Desa Terpencil",
    slug: "air-bersih-desa-terpencil",
    description:
      "Desa Cibitung belum memiliki akses air bersih yang memadai. Dana dialokasikan untuk pembangunan sumur bor dan instalasi pipa bagi 150 keluarga di desa tersebut.",
    imageUrl: "https://picsum.photos/seed/air-bersih/600/400",
    category: "Sosial",
    targetAmount: "120000000",
    minDonation: "10000",
  },
];

async function main() {
  await db
    .insert(campaigns)
    .values(data)
    .onConflictDoNothing({ target: campaigns.slug });
  console.log(`✅ Seeded ${data.length} campaign`);
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});

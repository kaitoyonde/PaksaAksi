/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CivicIssue } from './types';

export const INITIAL_ISSUES: CivicIssue[] = [
  {
    id: 'issue-1',
    title: 'Lapak PKL Liar Menyerobot Trotoar Layanan Difabel depan Kebun Raya',
    description: 'Banyak lapak PKL kuliner liar dan motor parkir menyerobot jalur ubin taktil difabel di trotoar sepanjang lingkar Kebun Raya. Pejalan kaki terpaksa turun ke bahu jalan raya yang ramai kendaraan cepat.',
    category: 'Pelanggaran',
    reporterName: 'KawalBogor_AntiSlop',
    avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100',
    distanceMetres: 250,
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(), // 30 mins ago
    locationName: 'Jl. Pajajaran (depan Pintu 3 Kebun Raya Bogor, Bogor Tengah)',
    latitude: -6.5985,
    longitude: 106.8045,
    imageUrl: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=800',
    stage: 'pending',
    subStatus: 'pending_moderation',
    verificationsCount: 1,
    verifiedByMe: false,
    district: 'Bogor Tengah',
    reporterUserId: 'user-diff-1',
    isApprovedByAdmin: false
  },
  {
    id: 'issue-2',
    title: 'Lubang Jalan Menganga Lebar Rawan Kecelakaan di Lajur Pajajaran',
    description: 'Sebuah lubang yang sangat dalam berdiameter 1 meter terbentuk di tengah lajur cepat Jl. Raya Pajajaran. Sering memicu pengereman mendadak yang rawan tabrakan beruntun.',
    category: 'Infrastruktur',
    reporterName: 'WargaSetyawan',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
    distanceMetres: 410,
    timestamp: new Date(Date.now() - 3.5 * 3600000).toISOString(), // 3.5 hrs ago
    locationName: 'Jl. Raya Pajajaran No. 42 (dekat Mal Botani Square, Bogor Tengah)',
    latitude: -6.6015,
    longitude: 106.8055,
    imageUrl: 'https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=800',
    stage: 'reported',
    subStatus: 'pending_verification',
    verificationsCount: 3, // with N=5 default, this is waiting on community verification
    verifiedByMe: false,
    district: 'Bogor Tengah',
    reporterUserId: 'user-diff-2',
    isApprovedByAdmin: false
  },
  {
    id: 'issue-3',
    title: 'Tumpukan Sampah Plastik Menutup Saluran Irigasi Sukasari',
    description: 'Masyarakat luar membuang kantong-kantong sampah plastik limbah rumah tangga di pinggiran jalur air irigasi Sukasari. Menimbulkan bau busuk menyengat, lalat hijau, dan menyumbat pintu air.',
    category: 'Lingkungan',
    reporterName: 'PeduliHijauBogor',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100',
    distanceMetres: 1200,
    timestamp: new Date(Date.now() - 25 * 3600000).toISOString(), // 25 hrs ago
    locationName: 'Jl. Sukasari I (Blok Selokan Pemukiman, Bogor Timur)',
    latitude: -6.6120,
    longitude: 106.8110,
    imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?auto=format&fit=crop&q=80&w=800',
    stage: 'reported',
    subStatus: 'validated', // meets community threshold (>5) or approved
    verificationsCount: 6,
    verifiedByMe: true,
    district: 'Bogor Timur',
    reporterUserId: 'user-diff-3',
    isApprovedByAdmin: true
  },
  {
    id: 'issue-4',
    title: 'Lampu PJU Jalan Utama Sholeh Iskandar Padam Berurutan Gelap Gulita',
    description: 'Ada 5 tiang lampu penerangan jalan umum (PJU) padam total berurutan di ruas jalan utama Underpass Sholeh Iskandar. Rawan aksi begal motor dan laka lantas saat malam.',
    category: 'Keamanan',
    reporterName: 'KomuterSabar_BGR',
    avatarUrl: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=100',
    distanceMetres: 1800,
    timestamp: new Date(Date.now() - 3 * 24 * 3600000).toISOString(), // 3 days ago
    locationName: 'Jl. Sholeh Iskandar (Lajur Underpass Terowongan, Bogor Utara)',
    latitude: -6.5615,
    longitude: 106.7932,
    imageUrl: 'https://images.unsplash.com/photo-1509023464722-18d996393ca8?auto=format&fit=crop&q=80&w=800',
    stage: 'acknowledged',
    subStatus: 'acknowledged',
    verificationsCount: 7,
    verifiedByMe: false,
    district: 'Bogor Utara',
    reporterUserId: 'user-diff-4',
    isApprovedByAdmin: true,
    governmentPromise: {
      screenshotUrl: 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&q=80&w=600',
      tweetUrl: 'https://twitter.com/DisperumkimBogor/status/17849104829',
      promisedDate: new Date(Date.now() + 3 * 24 * 3600000).toISOString(), // 3 days in future countdown
      sourceName: 'Disperumkim (Dinas Perumahan & Permukiman) Kota Bogor',
      notes: 'Laporan warga lewat portal PaksaAksi telah didisposisi ke bagian teknis PJU nomor penugasan #BGR-PJU-0092. Tim penanganan dijadwalkan mengganti sirkuit saklar penyearah arus otomatis pekan ini.',
      isApproved: true
    }
  },
  {
    id: 'issue-5',
    title: 'Pembatas Pengaman Baja Jembatan Sindangbarang Retak Parah',
    description: 'Pagar pembatas jembatan berbahan baja murni retak parah di sambungan fondasi beton jembatan pasca tersenggol truk kargo pekan kemarin. Sangat rawan roboh ke sungai.',
    category: 'Lalu Lintas',
    reporterName: 'WargaCerdas_88',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100',
    distanceMetres: 2900,
    timestamp: new Date(Date.now() - 10 * 24 * 3600000).toISOString(), // 10 days ago
    locationName: 'Jl. Letjen Ibrahim Adjie (Jembatan Sambungan Sindangbarang, Bogor Barat)',
    latitude: -6.5925,
    longitude: 106.7820,
    imageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800',
    stage: 'resolved',
    subStatus: 'fully_resolved',
    verificationsCount: 15,
    verifiedByMe: true,
    district: 'Bogor Barat',
    reporterUserId: 'user-diff-5',
    isApprovedByAdmin: true,
    governmentPromise: {
      promisedDate: new Date(Date.now() - 2 * 24 * 3600000).toISOString(),
      sourceName: 'PUPR Bidang Bina Marga Kota Bogor',
      tweetUrl: 'https://pupr.kotabogor.go.id/news',
      notes: 'Disposisi peninjauan teknis ke bidang pemeliharaan jembatan sela beton.',
      isApproved: true
    },
    resolutionData: {
      beforeImageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800',
      afterImageUrl: 'https://images.unsplash.com/photo-1533240332313-0db49b439ad3?auto=format&fit=crop&q=80&w=800',
      communityVotesYes: 11,
      communityVotesNo: 0,
      notes: 'Pihak Pemkot dan Dinas PUPR tanggap mengelas pagar baja baru, memperkuat dasar coran dengan semen mutu K-350, serta memasang rambu keselamatan.',
      isApproved: true
    }
  }
];

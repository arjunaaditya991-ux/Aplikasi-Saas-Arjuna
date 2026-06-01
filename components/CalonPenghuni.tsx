import React, { useState } from 'react';
import { Room, Tenant, Payment } from './Dashboard';
import { formatCurrency } from '../lib/utils';
import { 
  Users, 
  Search, 
  MapPin, 
  Briefcase, 
  Phone, 
  Calendar, 
  Check, 
  X, 
  Eye, 
  ExternalLink, 
  Copy, 
  CheckCircle2, 
  CreditCard,
  UserCheck,
  AlertCircle,
  FileText,
  QrCode,
  ShieldCheck,
  ClipboardCheck
} from 'lucide-react';

export interface RegistrationSubmission {
  id: string;
  name: string;
  phone: string;
  nik: string;
  address: string;
  occupation: string;
  emergencyContact: string;
  roomNumber: string;
  startDate: string;
  ktpFileName?: string;
  paymentProofFileName?: string;
  status: 'Menunggu Konfirmasi' | 'Disetujui' | 'Ditolak';
  submittedAt: string;
}

interface CalonPenghuniProps {
  submissions: RegistrationSubmission[];
  setSubmissions: React.Dispatch<React.SetStateAction<RegistrationSubmission[]>>;
  rooms: Room[];
  setRooms: React.Dispatch<React.SetStateAction<Room[]>>;
  tenants: Tenant[];
  setTenants: React.Dispatch<React.SetStateAction<Tenant[]>>;
  payments: Payment[];
  setPayments: React.Dispatch<React.SetStateAction<Payment[]>>;
  triggerAlert: (text: string, type?: 'success' | 'error') => void;
  onOpenPublicForm: () => void;
}

export const CalonPenghuni: React.FC<CalonPenghuniProps> = ({
  submissions,
  setSubmissions,
  rooms,
  setRooms,
  tenants,
  setTenants,
  payments,
  setPayments,
  triggerAlert,
  onOpenPublicForm
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'Semua' | 'Menunggu Konfirmasi' | 'Disetujui' | 'Ditolak'>('Semua');
  const [selectedSub, setSelectedSub] = useState<RegistrationSubmission | null>(null);

  const handleCopyLink = () => {
    const link = `${window.location.origin}?mode=register`;
    navigator.clipboard.writeText(link);
    triggerAlert('Tautan Formulir Pendaftaran berhasil disalin! Bagikan ke calon penyewa Anda.');
  };

  const handleApprove = (sub: RegistrationSubmission) => {
    // 1. Move to active list
    const roomDetails = rooms.find(r => r.number === sub.roomNumber);
    const rentPrice = roomDetails ? roomDetails.price : 750000;

    // Is there a room?
    const roomIdx = rooms.findIndex(r => r.number === sub.roomNumber);
    if (roomIdx === -1) {
      triggerAlert('Kesalahan: Kamar tidak ditemukan.', 'error');
      return;
    }

    // 2. Set room to occupied
    setRooms(prev => prev.map(r => 
      r.number === sub.roomNumber 
        ? { ...r, status: 'Terisi', tenant: sub.name } 
        : r
    ));

    // 3. Create Tenant
    const newTenant: Tenant = {
      id: 'T' + (tenants.length + 1),
      name: sub.name,
      roomNumber: sub.roomNumber,
      phone: sub.phone,
      dueDate: '25 ' + new Date().toLocaleString('id-ID', { month: 'long', year: 'numeric' }),
      status: sub.paymentProofFileName ? 'Lunas' : 'Belum Bayar',
      monthlyRent: rentPrice
    };

    setTenants(prev => [...prev, newTenant]);

    // 4. Create first bill/payment log
    const newPayment: Payment = {
      id: 'P' + (payments.length + 1),
      tenantName: sub.name,
      roomNumber: sub.roomNumber,
      amount: rentPrice,
      status: sub.paymentProofFileName ? 'Lunas' : 'Belum Lunas',
      date: new Date().toISOString().split('T')[0]
    };
    setPayments(prev => [newPayment, ...prev]);

    // 5. Update submission status to Disetujui
    setSubmissions(prev => prev.map(s => 
      s.id === sub.id ? { ...s, status: 'Disetujui' } : s
    ));

    triggerAlert(`Pendaftaran ${sub.name} DISETUJUI! Kamar ${sub.roomNumber} terisi dan lembar tagihan pertama otomatis dibuat.`);
    setSelectedSub(null);
  };

  const handleReject = (sub: RegistrationSubmission) => {
    // Update submission status to Ditolak
    setSubmissions(prev => prev.map(s => 
      s.id === sub.id ? { ...s, status: 'Ditolak' } : s
    ));

    // Revert room status to Tersedia
    setRooms(prev => prev.map(r => 
      r.number === sub.roomNumber 
        ? { ...r, status: 'Tersedia' } 
        : r
    ));

    triggerAlert(`Pendaftaran ${sub.name} untuk Kamar ${sub.roomNumber} telah DITOLAK. Kamar kini tersedia kembali.`);
    setSelectedSub(null);
  };

  const handleContactWhatsApp = (sub: RegistrationSubmission) => {
    const msg = `Halo ${sub.name}, saya pengelola KostManager. Terkait pengisian pendaftaran Anda untuk Kamar ${sub.roomNumber}...`;
    const cleanPhone = sub.phone.replace(/[^0-9]/g, '');
    const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = sub.name.toLowerCase().includes(search.toLowerCase()) || 
                          sub.roomNumber.toLowerCase().includes(search.toLowerCase()) || 
                          sub.phone.includes(search);
    const matchesFilter = filter === 'Semua' || sub.status === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-300" id="calon-penghuni-view">
      
      {/* SaaS workflow card */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 border border-slate-850 relative overflow-hidden shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6" id="dashboard-workflow-helper">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase rounded-full tracking-wider border border-emerald-500/20">
            <ClipboardCheck className="w-3.5 h-3.5" />
            Alur Pendaftaran Otomatis MVP
          </div>
          <h3 className="text-lg font-black tracking-tight text-white leading-snug">Metode Registrasi Semi-Otomatis (MVP)</h3>
          <p className="text-slate-400 text-xs leading-relaxed font-semibold">
            Bagikan link pendaftaran kepada calon penyewa agar mereka dapat mengisi data sendiri. Pemilik kost hanya perlu memeriksa dan menyetujui data secara instan dari dashboard.
          </p>
        </div>
        <div className="flex gap-2.5 flex-wrap w-full md:w-auto relative z-10">
          <button 
            onClick={onOpenPublicForm}
            className="flex-1 md:flex-none px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Buka Form Penyewa
          </button>
          <button 
            onClick={handleCopyLink}
            className="flex-1 md:flex-none px-4 py-3 bg-slate-800 hover:bg-slate-750 text-slate-205 border border-slate-700 font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            Salin Link Form
          </button>
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Pendaftaran Masuk (Calon Penyewa)</h2>
          <p className="text-sm text-slate-500">Tinjau, setujui, atau tolak pendaftaran mandiri yang diisi oleh calon penyewa Anda.</p>
        </div>
      </div>

      {/* Filters and search row */}
      <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
        {/* Search */}
        <div className="flex-1 bg-white border border-slate-200 px-4 py-3 rounded-xl flex items-center gap-3 shadow-xs">
          <Search className="w-5 h-5 text-slate-400" />
          <input 
            type="text" 
            placeholder="Cari calon penyewa, kamar, atau NIK..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-transparent outline-none text-xs sm:text-sm font-medium text-slate-800"
          />
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap gap-2">
          {(['Semua', 'Menunggu Konfirmasi', 'Disetujui', 'Ditolak'] as const).map((lbl) => (
            <button
              key={lbl}
              onClick={() => setFilter(lbl)}
              className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all ${
                filter === lbl
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Submissions List Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden" id="submissions-table-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase tracking-wider text-[10px]/none">
                <th className="py-4 px-6">Calon Penyewa</th>
                <th className="py-4 px-6">Kamar Pilihan</th>
                <th className="py-4 px-6">Kontak WhatsApp</th>
                <th className="py-4 px-6">Mulai Sewa</th>
                <th className="py-4 px-6">Bukti Bayar Awal</th>
                <th className="py-4 px-6">Status Pendaftaran</th>
                <th className="py-4 px-6 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 px-6 text-center text-slate-400 font-bold text-xs">
                    Tidak ada pendaftaran calon penyewa yang memenuhi kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/55 transition-colors" id={`sub-row-${sub.id}`}>
                    
                    {/* Calon Penyewa */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center font-black text-xs border border-slate-200 shadow-tiny uppercase">
                          {sub.name.slice(0, 2)}
                        </div>
                        <div>
                          <h4 className="font-extrabold text-slate-900 leading-none">{sub.name}</h4>
                          <span className="text-[10px] text-slate-400 font-mono block mt-1">NIK: {sub.nik}</span>
                        </div>
                      </div>
                    </td>

                    {/* Kamar Pilihan */}
                    <td className="py-4 px-6">
                      <span className="font-extrabold text-slate-800 bg-slate-100 border border-slate-200 px-3 py-1 rounded-xl font-mono text-[11px] uppercase tracking-wide">
                        Kamar {sub.roomNumber}
                      </span>
                    </td>

                    {/* Kontak WhatsApp */}
                    <td className="py-4 px-6 font-semibold">
                      <button 
                        onClick={() => handleContactWhatsApp(sub)}
                        className="text-emerald-600 hover:text-emerald-700 font-black text-xs flex items-center gap-1 hover:underline"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {sub.phone}
                      </button>
                    </td>

                    {/* Mulai Sewa */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-1 text-slate-550 font-bold text-xs">
                        <Calendar className="w-3.5 h-3.5" />
                        {sub.startDate}
                      </div>
                    </td>

                    {/* Pembayaran Bukti Status */}
                    <td className="py-4 px-6">
                      {sub.paymentProofFileName ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase border border-emerald-100 select-none">
                          <CheckCircle2 className="w-3 h-3" /> Ada Bukti
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase border border-amber-100 select-none">
                          <X className="w-3 h-3" /> Belum Kirim
                        </span>
                      )}
                    </td>

                    {/* Status Pendaftaran */}
                    <td className="py-4 px-6">
                      {sub.status === 'Menunggu Konfirmasi' && (
                        <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-205 text-[10px] font-black rounded-lg select-none uppercase tracking-wider">
                          Menunggu Review
                        </span>
                      )}
                      {sub.status === 'Disetujui' && (
                        <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-205 text-[10px] font-black rounded-lg select-none uppercase tracking-wider">
                          Disetujui
                        </span>
                      )}
                      {sub.status === 'Ditolak' && (
                        <span className="px-2.5 py-1 bg-red-50 text-red-700 border border-red-205 text-[10px] font-black rounded-lg select-none uppercase tracking-wider">
                          Ditolak
                        </span>
                      )}
                    </td>

                    {/* Action buttons */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setSelectedSub(sub)}
                          className="px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> Detail
                        </button>

                        {sub.status === 'Menunggu Konfirmasi' && (
                          <>
                            <button
                              onClick={() => handleApprove(sub)}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-extrabold transition-all hover:scale-102 flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Setuju
                            </button>
                            <button
                              onClick={() => handleReject(sub)}
                              className="px-2.5 py-1.5 bg-red-500 hover:bg-red-650 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detailed Applicant Approval/Denial Modal */}
      {selectedSub && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-55 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl relative border border-slate-100 animate-in zoom-in-95 duration-150 flex flex-col">
            
            <button 
              onClick={() => setSelectedSub(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 w-8 h-8 rounded-full hover:bg-slate-50 flex items-center justify-center text-sm font-bold"
            >
              ✕
            </button>

            <div className="flex items-start gap-4 mb-5 pb-4 border-b border-slate-200">
              <div className="w-12 h-12 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center font-black text-sm">
                AR
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">Detail Pendaftaran Calon Penyewa</h3>
                <p className="text-xs text-slate-400 font-bold mt-1">Diserahkan tanggal {selectedSub.submittedAt} • ID: {selectedSub.id}</p>
              </div>
            </div>

            {/* Fields Grid inside detail modal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-6 max-h-[300px] overflow-y-auto custom-scrollbar">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Nama Lengkap</span>
                <span className="font-extrabold text-slate-800 text-sm mt-0.5 block">{selectedSub.name}</span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Kontak WhatsApp</span>
                <span className="font-extrabold text-slate-805 text-sm mt-0.5 block">{selectedSub.phone}</span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Nomor NIK / KTP</span>
                <span className="font-mono text-slate-800 text-sm mt-0.5 block">{selectedSub.nik}</span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Pekerjaan / Status</span>
                <span className="font-extrabold text-slate-800 text-sm mt-0.5 block">{selectedSub.occupation}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Alamat Asal</span>
                <span className="font-bold text-slate-850 text-sm mt-0.5 block">{selectedSub.address || '-'}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Kontak Darurat</span>
                <span className="font-extrabold text-slate-800 text-sm mt-0.5 block">{selectedSub.emergencyContact || '-'}</span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Fasilitas Unit Pilihan</span>
                <span className="font-extrabold text-slate-850 text-sm mt-1 block">
                  Kamar <span className="font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded border border-rose-100 font-mono">{selectedSub.roomNumber}</span>
                </span>
              </div>
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Mulai Tanggal Ngekos</span>
                <span className="font-extrabold text-slate-800 text-sm mt-0.5 block">{selectedSub.startDate}</span>
              </div>

              {/* Uploaded File Cards Row */}
              <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-4 border-t border-slate-100">
                {/* KTP Document Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col items-center text-center justify-between">
                  <div className="flex flex-col items-center">
                    <FileText className="w-8 h-8 text-slate-400 mb-1" />
                    <span className="text-[10px] text-slate-400 font-black uppercase text-center tracking-wider">Foto KTP / KTM</span>
                    <span className="text-xs text-slate-800 font-black mt-1 break-all">{selectedSub.ktpFileName || 'ktp_digital.png'}</span>
                  </div>
                  <span className="text-[9px] font-bold bg-emerald-50 border border-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full mt-2 select-none uppercase">
                    ✔ Document Valid
                  </span>
                </div>

                {/* Initial Rent Payment Card */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-col items-center text-center justify-between">
                  <div className="flex flex-col items-center">
                    <CreditCard className="w-8 h-8 text-slate-400 mb-1" />
                    <span className="text-[10px] text-slate-400 font-black uppercase text-center tracking-wider font-sans">Bukti Bayar Pertama</span>
                    <span className="text-xs text-slate-800 font-black mt-1 break-all">
                      {selectedSub.paymentProofFileName || 'Belum ditransfer'}
                    </span>
                  </div>
                  {selectedSub.paymentProofFileName ? (
                    <span className="text-[9px] font-bold bg-amber-50 border border-amber-100 text-amber-700 px-2 py-0.5 rounded-full mt-2 select-none uppercase flex items-center gap-1 font-mono">
                      <QrCode className="w-3 h-3" /> QRIS Review
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold bg-slate-200 text-slate-505 px-2 py-0.5 rounded-full mt-2 select-none uppercase">
                      Bayar Manual Nanti
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Call Action Panel inside modal */}
            <div className="pt-4 border-t border-slate-150 flex flex-col sm:flex-row items-center gap-2">
              <button 
                onClick={() => handleContactWhatsApp(selectedSub)}
                className="w-full sm:w-auto px-5 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Phone className="w-4 h-4" /> Hubungi WhatsApp
              </button>

              <div className="flex-1 w-full flex items-center gap-2 sm:justify-end">
                <button 
                  onClick={() => setSelectedSub(null)}
                  className="w-1/2 sm:w-auto px-5 py-3.5 text-slate-400 hover:text-slate-600 hover:bg-slate-50 font-bold rounded-xl text-xs transition-colors text-center"
                >
                  Tutup
                </button>
                {selectedSub.status === 'Menunggu Konfirmasi' ? (
                  <>
                    <button 
                      onClick={() => handleReject(selectedSub)}
                      className="w-1/2 sm:w-auto px-5 py-3.5 bg-red-50 hover:bg-red-100 text-red-650 border border-red-200 font-bold rounded-xl text-xs transition-colors"
                    >
                      Tolak Pengajuan
                    </button>
                    <button 
                      onClick={() => handleApprove(selectedSub)}
                      className="w-full sm:w-auto px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 active:scale-98 shadow-sm transition-all shadow-emerald-650/40"
                    >
                      <UserCheck className="w-4 h-4 text-emerald-250" /> Setujui & Beri Kamar
                    </button>
                  </>
                ) : (
                  <span className="text-xs bg-slate-105 px-4 py-2.5 rounded-lg border border-slate-200 font-extrabold text-slate-500 uppercase tracking-wider">
                    Pendaftaran Telah {selectedSub.status}
                  </span>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

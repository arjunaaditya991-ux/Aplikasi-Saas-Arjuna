import React, { useState } from 'react';
import { Room } from './Dashboard';
import { formatCurrency } from '../lib/utils';
import { 
  User, 
  Phone, 
  FileText, 
  MapPin, 
  Briefcase, 
  Users, 
  Calendar, 
  Upload, 
  CheckCircle2, 
  Info, 
  ArrowLeft, 
  CreditCard,
  QrCode,
  Sparkles
} from 'lucide-react';

interface FormulirPendaftaranProps {
  rooms: Room[];
  onSubmitSubmission: (data: {
    name: string;
    phone: string;
    nik: string;
    address: string;
    occupation: string;
    emergencyContact: string;
    roomNumber: string;
    startDate: string;
    ktpFileName: string;
    paymentProofFileName: string;
  }) => void;
  onBackToAdmin: () => void;
}

export const FormulirPendaftaran: React.FC<FormulirPendaftaranProps> = ({
  rooms,
  onSubmitSubmission,
  onBackToAdmin
}) => {
  // Navigation steps or states
  const [success, setSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState<any>(null);

  // Form states
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [nik, setNik] = useState('');
  const [address, setAddress] = useState('');
  const [occupation, setOccupation] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Simulated file uploads
  const [ktpFileName, setKtpFileName] = useState('');
  const [paymentProofFileName, setPaymentProofFileName] = useState('');
  const [isUploadingKtp, setIsUploadingKtp] = useState(false);
  const [isUploadingProof, setIsUploadingProof] = useState(false);

  // QRIS Payment simulation toggle
  const [showQris, setShowQris] = useState(false);

  // Available rooms are rooms that are 'Tersedia' and not in maintenance
  const availableRooms = rooms.filter(r => r.status === 'Tersedia');
  const selectedRoomDetails = rooms.find(r => r.number === roomNumber);

  const simulateKtpUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIsUploadingKtp(true);
      const name = e.target.files[0].name;
      setTimeout(() => {
        setKtpFileName(name);
        setIsUploadingKtp(false);
      }, 800);
    }
  };

  const simulateProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setIsUploadingProof(true);
      const name = e.target.files[0].name;
      setTimeout(() => {
        setPaymentProofFileName(name);
        setIsUploadingProof(false);
      }, 800);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !nik.trim() || !roomNumber || !startDate) {
      alert('Mohon lengkapi semua field wajib yang diberi tanda bintang (*).');
      return;
    }

    const data = {
      name: name.trim(),
      phone: phone.trim(),
      nik: nik.trim(),
      address: address.trim(),
      occupation: occupation.trim() || 'Pelajar/Mahasiswa',
      emergencyContact: emergencyContact.trim(),
      roomNumber,
      startDate,
      ktpFileName: ktpFileName || 'KTP_Simulasi.png',
      paymentProofFileName: paymentProofFileName || ''
    };

    onSubmitSubmission(data);
    setSubmittedData(data);
    setSuccess(true);
  };

  const resetForm = () => {
    setName('');
    setPhone('');
    setNik('');
    setAddress('');
    setOccupation('');
    setEmergencyContact('');
    setRoomNumber('');
    setStartDate(new Date().toISOString().split('T')[0]);
    setKtpFileName('');
    setPaymentProofFileName('');
    setSuccess(false);
    setSubmittedData(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 py-12 px-4 sm:px-6 lg:px-8 relative" id="tenant-registration-form-view">
      
      {/* Dev Toggle HUD in Top Area */}
      <div className="max-w-3xl mx-auto mb-8 flex justify-between items-center bg-slate-800 border border-slate-700/80 rounded-2xl p-4 shadow-xl relative z-10">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
          <div>
            <p className="text-[10px] font-black uppercase text-emerald-400 tracking-wider font-mono">PREVIEW MODE ACTIVE</p>
            <p className="text-xs text-slate-300 font-bold">Simulator Formulir Pendaftaran Penyewa Kos</p>
          </div>
        </div>
        <button
          onClick={onBackToAdmin}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-950 text-slate-200 hover:text-white border border-slate-700 hover:border-slate-600 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Kembali ke Dashboard Pemilik
        </button>
      </div>

      <div className="max-w-3xl mx-auto bg-slate-850/60 backdrop-blur-md rounded-3xl border border-slate-800 shadow-2xl overflow-hidden relative z-10">
        {/* Decorative Top Accent */}
        <div className="h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 w-full" />
        
        {success ? (
          <div className="p-8 sm:p-12 text-center flex flex-col items-center" id="submission-success-panel">
            <div className="w-20 h-20 bg-emerald-500/10 text-emerald-400 rounded-3xl border border-emerald-500/20 flex items-center justify-center mb-6 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Form Pendaftaran Terkirim!</h2>
            <p className="text-slate-400 text-sm mt-3 leading-relaxed max-w-lg">
              Terima kasih <span className="text-emerald-400 font-black">{submittedData?.name}</span>, pendaftaran Anda untuk <span className="text-emerald-400 font-black">Kamar {submittedData?.roomNumber}</span> berhasil masuk ke sistem KostManager pemilik kost.
            </p>

            <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 text-left w-full max-w-md my-8 space-y-3.5 text-xs text-slate-350">
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="font-semibold text-slate-400">Nomor Registrasi:</span>
                <span className="font-black text-white font-mono">REG-{Math.floor(1000 + Math.random() * 9000)}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="font-semibold text-slate-400">Pilihan Kamar:</span>
                <span className="font-black text-white">Kamar {submittedData?.roomNumber}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800/60 pb-2">
                <span className="font-semibold text-slate-400">Status Pendaftaran:</span>
                <span className="px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-black text-[9px] uppercase tracking-wider">
                  Menunggu Konfirmasi
                </span>
              </div>
              {submittedData?.paymentProofFileName ? (
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-400">Bukti Pembayaran QRIS:</span>
                  <span className="font-bold text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ada ({submittedData.paymentProofFileName})
                  </span>
                </div>
              ) : (
                <div className="flex justify-between">
                  <span className="font-semibold text-slate-400">Status Pembayaran awal:</span>
                  <span className="font-bold text-amber-400">Belum Bayar (Bayar Manual Nanti)</span>
                </div>
              )}
            </div>

            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-5 text-emerald-400 text-xs sm:text-sm font-semibold max-w-md text-left flex gap-3 mb-8">
              <Info className="w-5 h-5 flex-shrink-0 text-emerald-400" />
              <p className="leading-relaxed">
                Pemilik kost akan segera meninjau berkas pendaftaran Anda. Setelah disetujui, Anda akan dihubungi via WhatsApp untuk konfirmasi serah terima kunci.
              </p>
            </div>

            <div className="flex gap-4 flex-wrap justify-center w-full max-w-md">
              <button 
                onClick={onBackToAdmin}
                className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl text-xs sm:text-sm active:scale-98 transition-all shadow-lg shadow-emerald-900/20"
              >
                Lihat di Dashboard Pemilik
              </button>
              <button 
                onClick={resetForm}
                className="px-5 py-3.5 bg-slate-805 hover:bg-slate-750 text-slate-400 hover:text-white font-bold rounded-xl text-xs sm:text-sm transition-all"
              >
                Daftar Lagi
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8" id="tenant-form-flow">
            {/* Form Title */}
            <div>
              <span className="px-3.5 py-1.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase rounded-full tracking-wider border border-emerald-500/20">
                Pendaftaran Mandiri Penyewa
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-3">Formulir Pendaftaran Penyewa</h2>
              <p className="text-xs sm:text-sm text-slate-450 mt-1.5 leading-relaxed">
                Silakan lengkapi biodata dan berkas Anda di bawah ini secara akurat untuk memicu pendaftaran sewa kamar kos di sistem kami.
              </p>
            </div>

            {/* Field Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Nama Lengkap */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nama Lengkap *</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="text" 
                    required
                    placeholder="Contoh: Andi Wijaya"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/10 rounded-xl pl-11 pr-4 py-3 text-slate-100 placeholder-slate-550 text-xs sm:text-sm outline-none transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Nomor WhatsApp */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nomor WhatsApp *</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="tel" 
                    required
                    placeholder="Contoh: 081298765432"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/10 rounded-xl pl-11 pr-4 py-3 text-slate-100 placeholder-slate-550 text-xs sm:text-sm outline-none transition-all font-semibold"
                  />
                </div>
              </div>

              {/* NIK / No KTP */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nomor NIK / KTP *</label>
                <div className="relative">
                  <FileText className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="text" 
                    required
                    maxLength={16}
                    placeholder="Contoh: 3273011212950001"
                    value={nik}
                    onChange={(e) => setNik(e.target.value.replace(/[^0-9]/g, ''))}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/10 rounded-xl pl-11 pr-4 py-3 text-slate-100 placeholder-slate-550 text-xs sm:text-sm outline-none transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Pekerjaan / Status */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Pekerjaan / Status</label>
                <div className="relative">
                  <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Contoh: Mahasiswa, Karyawan"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/10 rounded-xl pl-11 pr-4 py-3 text-slate-100 placeholder-slate-550 text-xs sm:text-sm outline-none transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Alamat Asal */}
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Alamat Asal Asli</label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Contoh: Jl. Merdeka No. 45, Batam"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/10 rounded-xl pl-11 pr-4 py-3 text-slate-100 placeholder-slate-550 text-xs sm:text-sm outline-none transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Kontak Darurat */}
              <div className="md:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Nama & HP Kontak Darurat</label>
                <div className="relative">
                  <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Contoh: Ibu Fatmawati (081299998888)"
                    value={emergencyContact}
                    onChange={(e) => setEmergencyContact(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/10 rounded-xl pl-11 pr-4 py-3 text-slate-100 placeholder-slate-550 text-xs sm:text-sm outline-none transition-all font-semibold"
                  />
                </div>
              </div>

              {/* Pilihan Kamar */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Pilih Kamar Kost Tersedia *</label>
                <select
                  required
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/10 rounded-xl px-4 py-3 text-slate-100 text-xs sm:text-sm outline-none transition-all font-semibold"
                >
                  <option value="">-- Pilih Kamar Tersedia --</option>
                  {availableRooms.map(r => (
                    <option key={r.number} value={r.number}>
                      Kamar {r.number} - {r.type} ({formatCurrency(r.price)}/bln)
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-slate-500 mt-1.5 font-bold">
                  Hanya menampilkan kamar berstatus <span className="text-emerald-400">Tersedia</span>.
                </p>
              </div>

              {/* Tanggal Mulai Masuk */}
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Tanggal Mulai Ngekos *</label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-500" />
                  <input 
                    type="date" 
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/10 rounded-xl pl-11 pr-4 py-3 text-slate-100 text-xs sm:text-sm outline-none transition-all font-semibold"
                  />
                </div>
              </div>

            </div>

            {/* File Uploads (Identity Card / KTP Card) */}
            <div className="bg-slate-900/40 p-5 rounded-2xl border border-slate-800/80 space-y-4">
              <h3 className="text-white text-xs sm:text-sm font-black flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                Upload Dokumen Identitas (KTP / KTM)
              </h3>
              
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <label className="w-full sm:w-auto h-12 bg-slate-800 hover:bg-slate-750 border border-slate-700 hover:border-slate-600 rounded-xl px-5 text-slate-300 font-extrabold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all">
                  <Upload className="w-4 h-4 text-emerald-400" />
                  {isUploadingKtp ? 'Mengunggah...' : 'Pilih Foto KTP'}
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={simulateKtpUpload}
                    className="hidden" 
                  />
                </label>
                <div className="text-xs text-slate-450 font-bold text-center sm:text-left">
                  {ktpFileName ? (
                    <span className="text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-lg border border-emerald-500/15 flex items-center gap-1.5">
                      ✔ {ktpFileName}
                    </span>
                  ) : (
                    'Belum ada file terpilih. Pastikan gambar terbaca jelas.'
                  )}
                </div>
              </div>
            </div>

            {/* QRIS Payments Section */}
            <div className="border border-slate-800 rounded-2xl p-5 bg-gradient-to-b from-slate-900/60 to-slate-900/20 space-y-5">
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl flex items-center justify-center">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-white text-sm">Pembayaran Awal / DP Sewa (Opsional)</h4>
                    <p className="text-slate-400 text-xs mt-1">Anda dapat melakukan pembayaran awal melalui scan QRIS untuk memesan kamar langsung.</p>
                  </div>
                </div>
                
                <button
                  type="button"
                  onClick={() => setShowQris(!showQris)}
                  className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700 text-xs font-black rounded-lg transition-all"
                >
                  {showQris ? 'Sembunyikan QRIS' : 'Tampilkan QRIS'}
                </button>
              </div>

              {/* QRIS Core Box */}
              {(showQris || roomNumber) && (
                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-850 flex flex-col items-center justify-center text-center animate-in fade-in duration-200">
                  <span className="text-[10px] bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1 rounded-full font-black uppercase tracking-wider mb-3">
                    MANUAL QRIS VERIFICATION
                  </span>
                  
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm relative">
                    {/* Simulated QRIS Grid Representation */}
                    <div className="w-36 h-36 bg-slate-100 flex flex-col items-center justify-center text-slate-900 border border-dashed border-slate-350 rounded-lg">
                      <QrCode className="w-20 h-20 text-slate-900" />
                      <span className="text-[10px] font-black tracking-widest mt-1">QRIS KOSTMANAGER</span>
                    </div>
                  </div>

                  <p className="text-slate-300 text-xs font-bold mt-4">
                    Nominal Transfer Sewa:{' '}
                    <span className="text-emerald-400 font-extrabold text-base">
                      {selectedRoomDetails ? formatCurrency(selectedRoomDetails.price) : 'Pilih Kamar terlebih dahulu'}
                    </span>
                  </p>
                  
                  <p className="text-slate-500 text-[11px] font-bold mt-1 max-w-sm">
                    Silakan scan kode QRIS menggunakan m-Banking atau dompet digital Anda (Gopay, OVO, ShopeePay, Dana).
                  </p>

                  <div className="h-[1px] bg-slate-900 w-full my-4" />

                  {/* Submission payment proof */}
                  <div className="w-full flex flex-col items-center gap-3">
                    <p className="text-slate-400 text-xs font-bold">Punya Bukti Transfer? Unggah di sini:</p>
                    
                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full justify-center">
                      <label className="w-full sm:w-auto h-11 bg-slate-900 hover:bg-slate-805 border border-slate-800 rounded-xl px-4 text-slate-300 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all">
                        <Upload className="w-3.5 h-3.5 text-emerald-400" />
                        {isUploadingProof ? 'Mengunggah...' : 'Pilih Bukti Pembayaran'}
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={simulateProofUpload}
                          className="hidden" 
                        />
                      </label>
                      <div className="text-[11px] text-slate-500 font-bold">
                        {paymentProofFileName ? (
                          <span className="text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/15 flex items-center gap-1">
                            ✔ {paymentProofFileName}
                          </span>
                        ) : (
                          'Format file: JPG, PNG maksimal 2MB.'
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Consent note & Submit Button */}
            <div className="space-y-4">
              <div className="flex items-start gap-2 text-[11px] text-slate-400 font-bold">
                <input type="checkbox" required defaultChecked className="mt-0.5 rounded accent-emerald-500" />
                <span>
                  SAYA MENYATAKAN bahwa seluruh informasi biodata dan dokumen penunjang yang saya berikan adalah sah, benar, dan milik saya pribadi.
                </span>
              </div>

              <div className="flex justify-between items-center gap-4 flex-wrap pt-4">
                <button
                  type="button"
                  onClick={onBackToAdmin}
                  className="px-5 py-3.5 bg-slate-900 hover:bg-slate-950 text-slate-300 hover:text-white border border-slate-800 hover:border-slate-700 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                >
                  Kembali ke Dashboard Pemilik
                </button>
                <button
                  type="submit"
                  id="btn-submit-registration-tenant"
                  className="px-8 py-3.5 bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-extrabold text-xs sm:text-sm rounded-xl flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-950/40 transform active:scale-98 transition-all"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  Kirim Pendaftaran Penyewa
                </button>
              </div>
            </div>

          </form>
        )}
      </div>

    </div>
  );
};

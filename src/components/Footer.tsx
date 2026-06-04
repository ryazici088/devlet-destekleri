import { useState } from 'react';
import { Landmark, ShieldAlert, FileText, X } from 'lucide-react';

export default function Footer() {
  const [activeLegalModal, setActiveLegalModal] = useState<'kvkk' | 'terms' | null>(null);

  return (
    <footer className="w-full bg-white text-slate-500 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12">
        
        {/* Önemli Bilgilendirme Uyarı Kutusu (Privacy / Legal Disclaimer Alert Requirement) */}
        <div className="mb-10 bg-amber-50 rounded-2xl p-4 sm:p-5 border border-amber-200/60 flex items-start gap-3.5 text-left text-amber-900 shadow-xs">
          <ShieldAlert className="w-5.5 h-5.5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <span className="block text-xs font-bold text-amber-800 uppercase tracking-wide">DestekBul Önemli Bilgilendirme</span>
            <p className="font-sans text-xs text-amber-700 font-medium leading-relaxed mt-1">
              <strong>DestekBul resmi bir kurum değildir.</strong> Platformda yer alan tüm hibe, teşvik ve destek bilgileri yalnızca bilgilendirme amaçlıdır. Bilgilerin doğruluğu ve güncelliği hususunda nihai karar merci resmi makamlardır. Başvuru yapmadan önce lütfen resmi kaynakları ve mevzuatları kontrol ediniz.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Brand info */}
          <div className="md:col-span-1 space-y-4 text-left">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <Landmark className="w-4.5 h-4.5" />
              </div>
              <span className="font-sans text-lg font-bold text-slate-800 tracking-tight">
                Destek<span className="text-blue-600">Bul</span>
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed font-sans mt-2">
              Türkiye Cumhuriyeti devlet hibe, teşvik, kredi ve sosyal yardım programlarını vatandaşlar ve girişimcilerle buluşturan akıllı rehberlik platformu.
            </p>
            <div className="text-[10px] font-sans font-bold text-blue-600 uppercase tracking-widest mt-2 border-l-2 border-blue-600 pl-2">
              Resmi Hibe Veri Analitği
            </div>
          </div>

          {/* Col 2: Hizmetler */}
          <div className="space-y-3 text-left">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-sans">Kurumlar</h4>
            <ul className="text-xs space-y-2 font-sans font-medium">
              <li><a href="https://www.kosgeb.gov.tr" target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 text-slate-500 transition-colors">e-KOSGEB Teşvikleri</a></li>
              <li><a href="https://www.tubitak.gov.tr" target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 text-slate-500 transition-colors">TÜBİTAK Ar-Ge Hibeleri</a></li>
              <li><a href="https://www.tarimorman.gov.tr" target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 text-slate-500 transition-colors">Tarım ve Orman Yardımları</a></li>
              <li><a href="https://www.iskur.gov.tr" target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 text-slate-500 transition-colors">İŞKUR İstihdam Destekleri</a></li>
            </ul>
          </div>

          {/* Col 3: Sosyal Medya / Duyurular */}
          <div className="space-y-3 text-left">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-sans">Destek Kategorileri</h4>
            <ul className="text-xs space-y-2 font-sans font-medium">
              <li><span className="hover:text-blue-600 text-slate-500 cursor-pointer transition-colors">Teknoloji & Yazılım</span></li>
              <li><span className="hover:text-blue-600 text-slate-500 cursor-pointer transition-colors">Kadın Girişimcilik</span></li>
              <li><span className="hover:text-blue-600 text-slate-500 cursor-pointer transition-colors">Kırsal Kalkınma & Arıcılık</span></li>
              <li><span className="hover:text-blue-600 text-slate-500 cursor-pointer transition-colors">Sosyal Yardımlaşma</span></li>
            </ul>
          </div>

          {/* Col 4: Hükümlülük Bildirisi */}
          <div className="space-y-3 text-left">
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-sans">Yasal Sorumluluk</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              DestekBul, yapay zeka entegrasyonuyla çalışan bağımsız ve tarafsız bir devlet hibe bilgi rehberidir. Platform üzerinde yer alan teşvikler, hibe şartlarının değişebileceği göz önünde bulundurularak asıl kurumların resmi kanallarından kesinleştirilmelidir.
            </p>
          </div>

        </div>

        {/* Bottom copyright line with legal policy links */}
        <div className="flex flex-col md:flex-row justify-between items-center pt-6 mt-12 border-t border-slate-200 text-[11px] text-slate-400 font-medium uppercase tracking-wider">
          <div className="flex flex-wrap items-center justify-center gap-6">
            <span>© 2026 DestekBul Teknoloji A.Ş.</span>
            <button 
              onClick={() => setActiveLegalModal('kvkk')}
              className="hover:text-slate-600 font-bold transition-colors cursor-pointer"
            >
              KVKK Politikası
            </button>
            <button 
              onClick={() => setActiveLegalModal('terms')}
              className="hover:text-slate-600 font-bold transition-colors cursor-pointer"
            >
              Kullanım Koşulları
            </button>
          </div>
          <div className="flex items-center space-x-2 mt-4 md:mt-0 font-semibold text-slate-500">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 border border-emerald-300 animate-pulse" />
            <span>Tüm Sistemler Çalışıyor</span>
          </div>
        </div>

      </div>

      {/* KVKK & PRIVACY POLICY MODAL */}
      {activeLegalModal === 'kvkk' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in" id="kvkk-modal-backdrop">
          <div className="bg-white rounded-2xl border border-slate-100 max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl relative">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-blue-600">
                <FileText className="w-5 h-5 shrink-0" />
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-800">KVKK Aydınlatma Metni & Gizlilik Politikası</h3>
              </div>
              <button 
                onClick={() => setActiveLegalModal(null)}
                className="p-1.5 text-gray-400 hover:text-slate-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                id="close-kvkk-modal-btn"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto text-left space-y-4 font-sans text-xs text-slate-600 leading-relaxed">
              <p className="font-bold text-slate-800">1. Veri Sorumlusu</p>
              <p>
                6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") uyarınca, kişisel verileriniz veri sorumlusu sıfatıyla <strong>DestekBul Teknoloji A.Ş.</strong> (" 플랫폼 ") tarafından aşağıda açıklanan kapsamda işlenebilecektir.
              </p>

              <p className="font-bold text-slate-800">2. Hangi Kişisel Verileriniz İşleniyor?</p>
              <p>
                Destek bulma deneyiminizi mükemmelleştirmek amacıyla platformumuzda; adınız, soyadınız, e-posta adresiniz, yaşınız, ikamet ettiğiniz il, eğitim durumunuz ve teşvik eşleştirmesinde beyan ettiğiniz demografik iş kriterleri (öğrenci/kadın girişimci vb.) işlenmektedir.
              </p>

              <p className="font-bold text-slate-800">3. Kişisel Verilerin İşlenme Amaçları</p>
              <p>
                Toplanan kişisel verileriniz, uygun hibe programlarının tespit edilmesi, "Eşleştirme Sihirbazı" hesaplamalarının yapılması, son başvuru sürelerine dair tarafınıza e-posta hatırlatması (tercihinize bağlı olarak) iletilmesi ve yasal bildirim gerekliliklerinin yerine getirilmesi amaçlarıyla işlenmektedir.
              </p>

              <p className="font-bold text-slate-800">4. Verilerin Aktarılması</p>
              <p>
                DestekBul, kişisel verilerinizi ticari veya reklam amaçlarıyla asla satmaz, kiralamaz ve üçüncü şahıslara kesinlikle aktarmaz. Tüm verileriniz modern şifreleme yöntemleri ve güvenli Supabase veri tabanı sunucularında saklanmaktadır.
              </p>

              <p className="font-bold text-slate-800">5. Kişisel Veri Sahibinin Hakları (Madde 11)</p>
              <p>
                Dilediğiniz zaman DestekBul'a başvurarak; kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, işlenme amacına uygun kullanılıp kullanılmadığını öğrenme, eksik veya yanlış işlenmiş olması hâlinde bunların düzeltilmesini isteme ve silinmesini talep etme hakkına sahipsiniz.
              </p>
            </div>

            <div className="p-4 sm:p-5 border-t border-slate-100 bg-gray-50 flex justify-end rounded-b-2xl">
              <button 
                onClick={() => setActiveLegalModal(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-950 text-white font-sans text-xs font-bold rounded-xl cursor-pointer"
              >
                Kabul Ediyorum ve Kapat
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TERMS OF USE MODAL */}
      {activeLegalModal === 'terms' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-fade-in" id="terms-modal-backdrop">
          <div className="bg-white rounded-2xl border border-slate-100 max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl relative">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-blue-600">
                <FileText className="w-5 h-5 shrink-0" />
                <h3 className="font-display text-sm sm:text-base font-bold text-slate-800">Kullanım Koşulları ve Sözleşmesi</h3>
              </div>
              <button 
                onClick={() => setActiveLegalModal(null)}
                className="p-1.5 text-gray-400 hover:text-slate-700 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                id="close-terms-modal-btn"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto text-left space-y-4 font-sans text-xs text-slate-600 leading-relaxed">
              <p className="font-bold text-slate-800">1. Kabul Edilme ve Sınırlar</p>
              <p>
                DestekBul platformuna giriş yaparak veya "Eşleştirme Sihirbazı" hizmetini kullanarak işbu kullanım koşullarını peşinen kabul etmiş bulunmaktasınız. Koşulları kabul etmemeniz halinde hizmet kullanımını derhal durdurunuz.
              </p>

              <p className="font-bold text-slate-800">2. Bilgilendirme Niteliği ve Bağımsızlık Beyanı</p>
              <p>
                Platformda yer alan tüm devlet hibe oranları, mevzuatlar ve destek şartları, entegre bakanlık api'leri ve veri kaynaklarından derlenmiş bilgi amaçlı materyallerdir. <strong>DestekBul, devlet temsilciliği veya resmi kurum statüsüne sahip değildir.</strong> Program şartlarında oluşabilecek geciken güncellemelerden platfomumuz sorumlu tutulamaz.
              </p>

              <p className="font-bold text-slate-800">3. Sorumluluk Muafiyeti</p>
              <p>
                Kullanıcının platformdaki hesaplamalara güvenerek resmi onay öncesinde yapacağı ticari veya hukuki işlemlerin (kuruluş sözleşmeleri, arsa alımları vb.) sonuçlarından yahut evrak teslim tarihlerinin kaçırılmasından ötürü DestekBul hiçbir şekilde yasal ortak, muhatap veya sorumlu kılınamaz.
              </p>

              <p className="font-bold text-slate-800">4. Kötüye Kullanım Yasağı</p>
              <p>
                Platform üzerindeki yapay zeka rehberlik asistanını, veri tabanını veya sunucu altyapısını manipüle etmeye yönelik otomatik istek göndermek, kazımak (scraping) ve genel işleyişi aksatıcı siber eylemlerde bulunmak yasaktır. Tespit halinde yasal başvuru haklarımız saklıdır.
              </p>
            </div>

            <div className="p-4 sm:p-5 border-t border-slate-100 bg-gray-50 flex justify-end rounded-b-2xl">
              <button 
                onClick={() => setActiveLegalModal(null)}
                className="px-5 py-2.5 bg-slate-800 hover:bg-slate-950 text-white font-sans text-xs font-bold rounded-xl cursor-pointer"
              >
                Kullanım Koşullarını Kabul Ediyorum
              </button>
            </div>
          </div>
        </div>
      )}

    </footer>
  );
}

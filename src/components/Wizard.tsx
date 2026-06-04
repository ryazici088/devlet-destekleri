import { useState } from 'react';
import { 
  ArrowRight, ArrowLeft, GraduationCap, 
  Sprout, Briefcase, Sparkles, Calendar, User, 
  CheckCircle2, HeartHandshake
} from 'lucide-react';
import { UserWizardAnswers } from '../types';

interface WizardProps {
  onComplete: (answers: UserWizardAnswers) => void;
}

export default function Wizard({ onComplete }: WizardProps) {
  const [step, setStep] = useState(1);
  const totalSteps = 5;

  // Answers State
  const [age, setAge] = useState<number>(28);
  const [city, setCity] = useState<string>('İstanbul');
  const [gender, setGender] = useState<string>('Kadın');
  const [education, setEducation] = useState<string>('Lisans');
  const [isStudent, setIsStudent] = useState<boolean>(false);
  const [employment, setEmployment] = useState<string>('Çallışmıyor');
  const [isEntrepreneur, setIsEntrepreneur] = useState<boolean>(false);
  const [hasDisabilityReport, setHasDisabilityReport] = useState<boolean>(false);
  const [isFarmer, setIsFarmer] = useState<boolean>(false);
  const [income, setIncome] = useState<number>(15000);

  const PROGRESS_PERCENT = Math.round((step / totalSteps) * 100);

  const TURKISH_CITIES = [
    'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Amasya', 'Ankara', 'Antalya', 'Artvin', 'Aydın', 'Balıkesir',
    'Bilecik', 'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum', 'Denizli',
    'Diyarbakır', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir', 'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkari',
    'Hatay', 'Isparta', 'Mersin', 'İstanbul', 'İzmir', 'Kars', 'Kastamonu', 'Kayseri', 'Kırklareli', 'Kırşehir',
    'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa', 'Kahramanmaraş', 'Mardin', 'Muğla', 'Muş', 'Nevşehir',
    'Niğde', 'Ordu', 'Rize', 'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Tekirdağ', 'Tokat',
    'Trabzon', 'Tunceli', 'Şanlıurfa', 'Uşak', 'Van', 'Yozgat', 'Zonguldak', 'Aksaray', 'Bayburt', 'Karaman',
    'Kırıkkale', 'Batman', 'Şırnak', 'Bartın', 'Ardahan', 'Iğdır', 'Yalova', 'Karabük', 'Kilis', 'Osmaniye', 'Düzce'
  ].sort((a, b) => a.localeCompare(b, 'tr'));

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      // Calibrate isFemaleEntrepreneur dynamically based on gender & entrepreneur interest
      const isFemaleEntrepreneur = gender === 'Kadın' && isEntrepreneur;
      
      const finalAnswers: UserWizardAnswers = {
        age,
        city,
        gender,
        education,
        employment,
        isStudent,
        isFarmer,
        isEntrepreneur,
        isFemaleEntrepreneur,
        hasDisabilityReport,
        income
      };
      onComplete(finalAnswers);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-8 px-4 animate-fade-in" id="wizard-container">
      
      {/* Header */}
      <h2 className="font-sans text-2xl font-bold text-slate-800 text-center mb-1 tracking-tight">
        Teşvik ve Destek Eşleştirme Sihirbazı
      </h2>
      <p className="font-sans text-xs text-slate-400 text-center mb-8">
        Adımları takip ederek durumunuza en uygun hibe ve teşvikleri anında eşleştirin.
      </p>

      {/* Main Container */}
      <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-slate-200 relative overflow-hidden">
        
        {/* Progress Timeline Indicator */}
        <div className="mb-8">
          <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            <span>Adım {step} / {totalSteps}</span>
            <span className="text-blue-600 font-extrabold">{PROGRESS_PERCENT}% Tamamlandı</span>
          </div>
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 transition-all duration-300 rounded-full" 
              style={{ width: `${PROGRESS_PERCENT}%` }} 
            />
          </div>
        </div>

        {/* Wizard Form Sections */}
        <div className="min-h-[260px] flex flex-col justify-between gap-6" id={`wizard-step-container-${step}`}>
          
          {/* Step 1: Personal Information */}
          {step === 1 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-wider block w-fit mb-2">AŞAMA 1</span>
                <h3 className="font-display text-base font-bold text-slate-800 mb-1">Kişisel Bilgiler</h3>
                <p className="font-sans text-xs text-slate-400">Doğru hibe ve teşvik eşleşmesi için yaş, ikamet ve cinsiyet bilgilerinizi giriniz.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Yaşınız</label>
                  <input
                    type="number"
                    min="15"
                    max="100"
                    value={age}
                    onChange={(e) => setAge(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-sans focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors font-medium text-slate-800"
                    id="wizard-input-age"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Şehir</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-sans focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors font-medium text-slate-800"
                    id="wizard-select-city"
                  >
                    {TURKISH_CITIES.map((c, i) => <option key={i} value={c}>{c}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Cinsiyet</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-xs font-sans focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-colors font-medium text-slate-800"
                    id="wizard-select-gender"
                  >
                    <option value="Kadın">Kadın</option>
                    <option value="Erkek">Erkek</option>
                    <option value="Belirtmek İstemiyorum">Belirtmek İstemiyorum</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Education */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-wider block w-fit mb-2">AŞAMA 2</span>
                <h3 className="font-display text-base font-bold text-slate-800 mb-1">Eğitim Durumu</h3>
                <p className="font-sans text-xs text-slate-400">Mezun olduğunuz en son seviye ve hala eğitiminizin devam edip etmediği bilgisidir.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">Eğitim Seviyeniz</label>
                  <div className="grid grid-cols-2 gap-3" id="education-option-grid">
                    {['Lise', 'Ön Lisans', 'Lisans', 'Lisansüstü'].map((level) => (
                      <label key={level} className="cursor-pointer">
                        <input
                          type="radio"
                          name="education"
                          checked={education === level}
                          onChange={() => setEducation(level)}
                          className="sr-only"
                        />
                        <div className={`p-4 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-2 ${
                          education === level 
                            ? 'bg-blue-50/50 border-blue-600 text-blue-600 ring-1 ring-blue-600 font-bold' 
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}>
                          <GraduationCap className="w-5 h-5 text-blue-500" />
                          <span className="text-xs">{level}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Halen Öğrenci Misiniz?</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setIsStudent(true)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                        isStudent 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10' 
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                      id="student-yes-btn"
                    >
                      Evet, Öğrenciyim
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsStudent(false)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                        !isStudent 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10' 
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                      id="student-no-btn"
                    >
                      Hayır, Öğrenci Değilim
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Employment */}
          {step === 3 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-wider block w-fit mb-2">AŞAMA 3</span>
                <h3 className="font-display text-base font-bold text-slate-800 mb-1">İstihdam & Girişimcilik</h3>
                <p className="font-sans text-xs text-slate-400">Güncel iş durumunuz ve yeni bir iş kurup girişimci olma hedefleriniz teşvikleri şekillendirir.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5">Mevcut Çalışma Durumunuz</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="employment-option-grid">
                    {[
                      { value: 'Özel Sektör', desc: 'SSK Kapsamında Aktif Çalışan' },
                      { value: 'Kamu Personeli', desc: 'Devlet Memuru / Sözleşmeli' },
                      { value: 'Esnaf / Kendi İşi', desc: 'Şirket sahibi veya Vergi Levhalı Esnaf' },
                      { value: 'Çalışmıyor', desc: 'Aktif bir işi yok' }
                    ].map((item) => (
                      <label key={item.value} className="cursor-pointer">
                        <input
                          type="radio"
                          name="employment"
                          checked={employment === item.value}
                          onChange={() => setEmployment(item.value)}
                          className="sr-only"
                        />
                        <div className={`p-4 rounded-xl border text-left transition-all flex items-center gap-3.5 h-full ${
                          employment === item.value 
                            ? 'bg-blue-50/50 border-blue-600 text-blue-600 ring-1 ring-blue-600 font-bold' 
                            : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-300'
                        }`}>
                          <Briefcase className="w-5 h-5 flex-shrink-0 text-blue-500" />
                          <div>
                            <p className="text-xs">{item.value}</p>
                            <p className="text-[10px] text-gray-400 font-normal mt-0.5">{item.desc}</p>
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Yeni Bir İş Kurmayı / Girişimci Olmayı Planlıyor Musunuz?</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setIsEntrepreneur(true)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                        isEntrepreneur 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10' 
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                      id="entrepreneur-yes-btn"
                    >
                      Evet, Planlıyorum
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEntrepreneur(false)}
                      className={`p-3 rounded-xl border text-xs font-bold transition-all ${
                        !isEntrepreneur 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10' 
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                      id="entrepreneur-no-btn"
                    >
                      Hayır, Düşünmüyorum
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Special Conditions */}
          {step === 4 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-wider block w-fit mb-2">AŞAMA 4</span>
                <h3 className="font-display text-base font-bold text-slate-800 mb-1">Özel Koşullar ve Gelir</h3>
                <p className="font-sans text-xs text-slate-400">Ekstra avantajlar sağlayan engellilik raporu, tarımsal faaliyetler ve aylık hane halkı net geliri bilgileri.</p>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Disability Status */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex justify-between items-center mb-2.5">
                      <span className="text-xs font-bold text-slate-700">Engelli Raporu (%40+)</span>
                      <input
                        type="checkbox"
                        checked={hasDisabilityReport}
                        onChange={(e) => setHasDisabilityReport(e.target.checked)}
                        className="w-4.5 h-4.5 text-blue-600 bg-white border-slate-300 rounded focus:ring-blue-500"
                        id="wizard-checkbox-disability"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal">En az %40 oranında engellilik heyet raporuna sahibim.</p>
                  </div>

                  {/* Agriculture activity */}
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
                    <div className="flex justify-between items-center mb-2.5">
                      <span className="text-xs font-bold text-slate-700">Tarımsal Faaliyet</span>
                      <input
                        type="checkbox"
                        checked={isFarmer}
                        onChange={(e) => setIsFarmer(e.target.checked)}
                        className="w-4.5 h-4.5 text-blue-600 bg-white border-slate-300 rounded focus:ring-blue-500"
                        id="wizard-checkbox-farmer"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 leading-normal">Çiftçilikle, tarımla veya hayvancılıkla ilgileniyorum.</p>
                  </div>
                </div>

                {/* Income range */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold text-slate-700">Hanehalkı Aylık Net Gelir</span>
                    <span className="font-display text-sm font-extrabold text-blue-600">
                      {income.toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  
                  <input
                    type="range"
                    min="5000"
                    max="100000"
                    step="2500"
                    value={income}
                    onChange={(e) => setIncome(Number(e.target.value))}
                    className="w-full h-2 bg-blue-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  
                  <div className="flex justify-between text-[9px] text-slate-400 font-semibold mt-2">
                    <span>5.000 ₺</span>
                    <span>Asgari Limit</span>
                    <span>50.000 ₺</span>
                    <span>100.000 ₺</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Review & Submit */}
          {step === 5 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase tracking-wider block w-fit mb-2">AŞAMA 5</span>
                <h3 className="font-display text-base font-bold text-slate-800 mb-1">Beyanınızı Onaylayın</h3>
                <p className="font-sans text-xs text-slate-400">Verdiğiniz yanıtlar doğrultusunda saniyeler içinde sizinle en uyumlu programları eşleştiriyoruz.</p>
              </div>

              {/* Summary View Grid */}
              <div className="bg-slate-50 rounded-xl p-4.5 border border-slate-200 space-y-3.5 text-xs">
                <div className="grid grid-cols-2 gap-4 border-b border-slate-200/50 pb-3">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Kişisel Bilgiler</span>
                    <span className="font-semibold text-slate-800">{age} Yaş, {city}, {gender}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Eğitim</span>
                    <span className="font-semibold text-slate-800">{education} ({isStudent ? 'Öğrenci' : 'Mezun'})</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-b border-slate-200/50 pb-3">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Girişimcilik ve Sektör</span>
                    <span className="font-semibold text-slate-800">
                      {isEntrepreneur ? (
                        <span className="text-blue-600 font-bold">Girişim Fikri Var</span>
                      ) : 'Girişim Planı Yok'}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">İstihdam</span>
                    <span className="font-semibold text-slate-800">{employment}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Hanehalkı Net Gelir</span>
                    <span className="font-semibold text-slate-800">{income.toLocaleString('tr-TR')} ₺ / Ay</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Özel Durumlar</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {hasDisabilityReport && <span className="bg-blue-100 text-blue-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Engelli Raporu (%40+)</span>}
                      {isFarmer && <span className="bg-emerald-100 text-emerald-700 text-[10px] px-2 py-0.5 rounded-full font-bold">Tarımsal Faaliyet</span>}
                      {!hasDisabilityReport && !isFarmer && <span className="text-slate-500 font-medium">Standart Statü</span>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="flex gap-2.5 items-start p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                <p className="text-[10px] text-blue-800 font-medium leading-relaxed">
                  Yukarıda beyan ettiğim her bilginin resmi verilerimle uyuştuğunu kabul ediyor, eşleştirme motorunu bu doğrultuda çalıştırmak istiyorum.
                </p>
              </div>
            </div>
          )}

          {/* Navigation Action controls */}
          <div className="flex justify-between items-center pt-6 border-t border-slate-100 mt-4">
            <button
              onClick={handleBack}
              disabled={step === 1}
              className={`font-sans text-xs font-bold py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-colors focus:outline-none ${
                step === 1 
                  ? 'text-slate-300 cursor-not-allowed' 
                  : 'text-slate-400 hover:text-slate-800 cursor-pointer'
              }`}
              id="wizard-back-btn"
            >
              <ArrowLeft className="w-4 h-4" />
              Geri
            </button>

            <button
              onClick={handleNext}
              className="premium-btn text-white font-sans text-xs font-bold py-3 px-6 rounded-xl flex items-center gap-2 cursor-pointer hover:opacity-95"
              id="wizard-next-btn"
            >
              {step === totalSteps ? (
                <>
                  <Sparkles className="w-4 h-4 animate-pulse text-yellow-300" />
                  Eşleştir & Destekleri Bul
                </>
              ) : (
                <>
                  Devam Et
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}

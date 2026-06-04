export interface SupportProgram {
  id: string;
  title: string;
  category: string; // 'Girişimcilik' | 'Tarım & Hayvancılık' | 'Teknoloji & İnovasyon' | 'Sosyal Yardım' | 'Eğitim & İstihdam'
  description: string;
  details: string;
  amount: number; // in TL, e.g. 1500000
  ratio: number; // in percentage, e.g. 75
  type: string; // 'Geri Ödemesiz (Hibe)' | 'Sermaye Desteği' | 'Faizsiz Kredi' | 'Sosyal Destek'
  sector: string; // e.g. 'İmalat', 'Yazılım', 'Tarım', 'Tümü'
  deadline: string; // e.g. '15 Mart 2026' or 'Sürekli Açık'
  institution: string; // 'KOSGEB' | 'TÜBİTAK' | 'Tarım Bakanlığı' | 'Aile Bakanlığı' | 'İŞKUR'
  officialUrl: string;
  eligibilityCriteria: string;
  eligibilityRules?: string;
  requiredDocuments: string[];
  conditions: {
    minAge?: number;
    maxAge?: number;
    studentOnly?: boolean;
    farmerOnly?: boolean;
    entrepreneurOnly?: boolean;
    femaleOnly?: boolean;
    disabilityOnly?: boolean;
    maxIncome?: number; // maximum monthly income for social aids
  };
}

export interface UserWizardAnswers {
  age: number;
  city: string;
  gender: string; // 'Kadın' | 'Erkek' | 'Belirtmek İstemiyorum'
  education: string; // 'Lise' | 'Ön Lisans' | 'Lisans' | 'Lisansüstü'
  employment: string; // 'Özel Sektör' | 'Kamu Personeli' | 'Esnaf / Kendi İşi' | 'Çalışmıyor'
  isStudent: boolean;
  isFarmer: boolean;
  isEntrepreneur: boolean;
  isFemaleEntrepreneur: boolean;
  hasDisabilityReport: boolean;
  income: number; // Net monthly household income
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: 'user' | 'admin';
}

export interface SavedProgram {
  id: string; // Saved item ID
  userId: string;
  programId: string;
  isFavorite: boolean;
  status: 'Kaydedildi' | 'Başvuru Yapıldı' | 'İncelemede' | 'Onaylandı' | 'Reddedildi';
  appliedAt?: string;
  notes?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

/**
 * DESTEKBUL - n8n WEBHOOK & WORKFLOW INTEGRATION UTILITY
 * 
 * Bu yardımcı modül, kullanıcının yaptığı işlemler (test tamamlama, başvuru takibi, yeni destek ekleme)
 * sonrasında n8n iş akışlarını (workflows) tetikleyerek otomatik e-mail gönderimi, SMS veya Slack/Telegram
 * bildirimleri almanızı sağlar.
 * 
 * Kurulum & Kullanım:
 * 1. n8n üzerinde bir "Webhook Node" oluşturun.
 * 2. Elde ettiğiniz Webhook URL'ini .env dosyasına VITE_N8N_WEBHOOK_URL olarak ekleyin.
 */

const N8N_WEBHOOK_URL = (import.meta as any).env.VITE_N8N_WEBHOOK_URL || '';

export interface N8NPayload {
  event: 'wizard_completed' | 'application_tracked' | 'support_created' | 'user_registered';
  timestamp: string;
  data: any;
}

/**
 * n8n Webhook Node'una veri gönderimi yapar.
 * Hata yönetimli ve asenkrondur. Webhook URL tanımlı değilse konsola bilgi yazdırır.
 */
export async function triggerN8NWorkflow(payload: N8NPayload): Promise<{ success: boolean; error?: string }> {
  const finalPayload = {
    ...payload,
    environment: (import.meta as any).env.MODE || 'development',
    timestamp: new Date().toISOString()
  };

  if (!N8N_WEBHOOK_URL) {
    console.log('[n8n Webhook Simülatörü] Tetiklenen Olay:', finalPayload.event);
    console.log('[n8n Webhook Simülatörü] Gönderilen Detaylar:', finalPayload.data);
    return { success: true };
  }

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(finalPayload),
    });

    if (!response.ok) {
      throw new Error(`n8n HTTP Hatası: ${response.status} ${response.statusText}`);
    }

    return { success: true };
  } catch (err: any) {
    console.error('n8n Webhook tetiklenirken hata oluştu:', err);
    return { success: false, error: err.message || 'Bilinmeyen bağlantı hatası' };
  }
}

/**
 * 1. Kullanıcı Çok Adımlı Eşleştirme Sihirbazını Tamamladığında
 */
export async function notifyWizardCompletion(userEmail: string, answers: any, matchedCount: number) {
  return triggerN8NWorkflow({
    event: 'wizard_completed',
    timestamp: new Date().toISOString(),
    data: {
      email: userEmail || 'Ziyaretçi',
      matched_supports_count: matchedCount,
      answers: {
        age: answers.age,
        city: answers.city,
        education: answers.education,
        employment: answers.employment,
        isStudent: answers.isStudent,
        isFarmer: answers.isFarmer,
        isEntrepreneur: answers.isEntrepreneur,
        hasDisabilityReport: answers.hasDisabilityReport,
        income: answers.income
      }
    }
  });
}

/**
 * 2. Kullanıcı Bir Desteği Favoriye Eklediğinde ya da Başvuru Sürecini Başlattığında
 */
export async function notifySupportTracking(userEmail: string, programTitle: string, status: string) {
  return triggerN8NWorkflow({
    event: 'application_tracked',
    timestamp: new Date().toISOString(),
    data: {
      email: userEmail,
      program_title: programTitle,
      status: status, // e.g. 'Başvuru Yapıldı', 'Kaydedildi'
    }
  });
}

/**
 * 3. Yönetici Tarafından Yeni Bir Teşvik Eklendiğinde (Tüm üyelere duyuru tetiklenebilir)
 */
export async function notifyNewSupportCreated(adminEmail: string, program: any) {
  return triggerN8NWorkflow({
    event: 'support_created',
    timestamp: new Date().toISOString(),
    data: {
      inserted_by: adminEmail,
      program_id: program.id,
      title: program.title,
      institution: program.institution,
      amount: program.amount,
      category: program.category
    }
  });
}

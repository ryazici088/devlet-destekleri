import { createClient } from '@supabase/supabase-js';
import { INITIAL_SUPPORTS } from '../data/mockSupports';
import { SupportProgram, User, SavedProgram } from '../types';

/**
 * DESTEKBUL - SUPABASE CLIENT CONFIGURATION
 * 
 * Exposes a unified client instance. It connects to the actual Supabase database 
 * if credentials (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) are provided, 
 * or falls back to a robust localStorage-backed emulator to ensure offline compatibility.
 */

const SUPABASE_URL = (import.meta as any).env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = (import.meta as any).env.VITE_SUPABASE_ANON_KEY || '';

// Check if credentials are valid (and not template placeholders)
const isSupabaseConfigured = 
  SUPABASE_URL && 
  SUPABASE_ANON_KEY && 
  !SUPABASE_URL.includes('YOUR_') && 
  !SUPABASE_ANON_KEY.includes('YOUR_') &&
  SUPABASE_URL.startsWith('http');

/**
 * Mock/Emulator client mapping table requests to LocalStorage
 */
class MockSupabaseClient {
  auth = {
    signUp: async ({ email, password, options }: any) => {
      console.log('[Supabase Emulator] signUp Request:', email);
      
      const users = JSON.parse(localStorage.getItem('destekbul_emu_users') || '[]');
      if (users.find((u: any) => u.email === email)) {
        return { data: { user: null }, error: { message: 'Bu e-posta adresi zaten kullanımda.' } };
      }

      const newUser = {
        id: 'user-' + Math.random().toString(36).substr(2, 9),
        email,
        full_name: options?.data?.full_name || 'DestekBul Üyesi',
        role: 'user',
        created_at: new Date().toISOString()
      };

      users.push({ ...newUser, password });
      localStorage.setItem('destekbul_emu_users', JSON.stringify(users));

      // Save as active logged user
      localStorage.setItem('destekbul_user', JSON.stringify({
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.full_name,
        role: newUser.role
      }));

      // Also seed an automatic matching notification for the new user
      const initialNotifs = [
        {
          id: 'n-new-user-1',
          title: 'Destekbul\'a Hoş Geldiniz! 🎉',
          message: 'Hibe ve devlet teşvikleri dünyasına başarıyla katıldınız. "Eşleştirme Sihirbazı" sekmesinden kriterlerinizi girerek anında size özel fon oranlarını listeleyebilirsiniz.',
          date: 'Az önce',
          isRead: false,
          type: 'success'
        }
      ];
      localStorage.setItem(`destekbul_notifications_${newUser.id}`, JSON.stringify(initialNotifs));

      return {
        data: { user: { id: newUser.id, email: newUser.email, user_metadata: { full_name: newUser.full_name } } },
        error: null
      };
    },

    signInWithPassword: async ({ email, password }: any) => {
      console.log('[Supabase Emulator] signIn Request:', email);
      
      // Auto register/allow email in dev simulator if user matches specific tests or is a new signin
      const users = JSON.parse(localStorage.getItem('destekbul_emu_users') || '[]');
      let existing = users.find((u: any) => u.email === email);

      if (!existing && email.includes('@')) {
        // Create auto developer account or test account
        const isAdmin = email === 'ryazici509@gmail.com';
        existing = {
          id: 'user-' + Math.random().toString(36).substr(2, 9),
          email,
          full_name: email.split('@')[0].toUpperCase(),
          role: isAdmin ? 'admin' : 'user',
          created_at: new Date().toISOString()
        };
        users.push({ ...existing, password });
        localStorage.setItem('destekbul_emu_users', JSON.stringify(users));
      }

      if (existing) {
        const uSession = {
          id: existing.id,
          email: existing.email,
          fullName: existing.full_name,
          role: existing.role
        };
        localStorage.setItem('destekbul_user', JSON.stringify(uSession));
        return {
          data: { user: { id: existing.id, email: existing.email, user_metadata: { full_name: existing.full_name, role: existing.role } } },
          error: null
        };
      }

      return { data: { user: null }, error: { message: 'Kullanıcı bulunamadı veya şifre yanlış.' } };
    },

    signOut: async () => {
      console.log('[Supabase Emulator] signOut Request');
      localStorage.removeItem('destekbul_user');
      return { error: null };
    },

    getUser: async () => {
      const active = localStorage.getItem('destekbul_user');
      if (active) {
        try {
          const parsed = JSON.parse(active);
          return { data: { user: { id: parsed.id, email: parsed.email, user_metadata: { full_name: parsed.fullName, role: parsed.role } } }, error: null };
        } catch {
          return { data: { user: null }, error: null };
        }
      }
      return { data: { user: null }, error: null };
    }
  };

  from(table: string) {
    const selectChain: any = {
      _filterCol: null as string | null,
      _filterVal: null as any,
      _single: false,
      _orderCol: null as string | null,

      select: (columns = '*') => {
        return selectChain;
      },

      order: (col: string, options: any) => {
        selectChain._orderCol = col;
        return selectChain;
      },

      eq: (col: string, val: any) => {
        selectChain._filterCol = col;
        selectChain._filterVal = val;
        return selectChain;
      },

      single: () => {
        selectChain._single = true;
        return selectChain;
      },

      then: (onfulfilled: any) => {
        let data: any = [];
        if (table === 'support_programs') {
          const localCustom = localStorage.getItem('destekbul_custom_supports');
          data = localCustom ? JSON.parse(localCustom) : INITIAL_SUPPORTS;
        } else if (table === 'categories') {
          data = [
            { id: '11111111-1111-1111-1111-111111111111', name: 'Girişimcilik', description: 'Yeni işletme kurma ve büyütme' },
            { id: '22222222-2222-2222-2222-222222222222', name: 'Tarım & Hayvancılık', description: 'Çiftçi ve tarımsal fonlar' },
            { id: '33333333-3333-3333-3333-333333333333', name: 'Teknoloji & İnovasyon', description: 'Ar-Ge ve yazılım fonları' },
            { id: '44444444-4444-4444-4444-444444444444', name: 'Sosyal Yardım', description: 'Engelli ve düşük gelir destekleri' },
            { id: '55555555-5555-5555-5555-555555555555', name: 'Eğitim & İstihdam', description: 'Nitelikli personel ve kurslar' }
          ];
        } else if (table === 'saved_supports' || table === 'applications') {
          const saved = localStorage.getItem('destekbul_saved_programs');
          data = saved ? JSON.parse(saved) : [];
        } else if (table === 'notifications') {
          const activeUser = localStorage.getItem('destekbul_user');
          if (activeUser) {
            const parsed = JSON.parse(activeUser);
            const notifs = localStorage.getItem(`destekbul_notifications_${parsed.id}`);
            data = notifs ? JSON.parse(notifs) : [];
          }
        } else if (table === 'profiles') {
          const users = JSON.parse(localStorage.getItem('destekbul_emu_users') || '[]');
          data = users.map((u: any) => ({
            id: u.id,
            full_name: u.full_name,
            email: u.email,
            role: u.role,
            wizard_answers: u.wizard_answers || null
          }));
        }

        // Apply eq filter if any
        if (selectChain._filterCol && selectChain._filterVal !== null) {
          const colname = selectChain._filterCol;
          const val = selectChain._filterVal;
          // Support both snake_case in db and camelCase in app for virtual flexibility
          if (Array.isArray(data)) {
            data = data.filter((item: any) => {
              const mappedCol = colname === 'user_id' ? 'userId' : colname === 'program_id' ? 'programId' : colname;
              return item[colname] === val || item[mappedCol] === val;
            });
          }
        }

        // Apply single filter
        if (selectChain._single) {
          data = Array.isArray(data) && data.length > 0 ? data[0] : (Array.isArray(data) ? null : data);
        }

        // Reset state for chain re-use
        selectChain._filterCol = null;
        selectChain._filterVal = null;
        selectChain._single = false;

        return Promise.resolve(onfulfilled({ data, error: null }));
      }
    };

    const chain = {
      select: (columns = '*') => {
        return selectChain;
      },

      insert: (values: any) => {
        return {
          then: (onfulfilled: any) => {
            if (table === 'support_programs') {
              const current = localStorage.getItem('destekbul_custom_supports');
              const list = current ? JSON.parse(current) : [...INITIAL_SUPPORTS];
              const record = Array.isArray(values) ? values[0] : values;
              
              if (!record.id) record.id = 'prog-' + Math.random().toString(36).substr(2, 9);
              list.unshift(record);
              localStorage.setItem('destekbul_custom_supports', JSON.stringify(list));
              return Promise.resolve(onfulfilled({ data: [record], error: null }));
            } else if (table === 'saved_supports' || table === 'applications') {
              const current = localStorage.getItem('destekbul_saved_programs');
              const list = current ? JSON.parse(current) : [];
              const record = Array.isArray(values) ? values[0] : values;
              
              if (!record.id) record.id = 'track-' + Math.random().toString(36).substr(2, 9);
              list.push(record);
              localStorage.setItem('destekbul_saved_programs', JSON.stringify(list));
              return Promise.resolve(onfulfilled({ data: [record], error: null }));
            } else if (table === 'notifications') {
              const activeUser = localStorage.getItem('destekbul_user');
              const record = Array.isArray(values) ? values[0] : values;
              if (activeUser) {
                const parsed = JSON.parse(activeUser);
                const current = localStorage.getItem(`destekbul_notifications_${parsed.id}`);
                const list = current ? JSON.parse(current) : [];
                if (!record.id) record.id = 'n-' + Math.random().toString(36).substr(2, 9);
                if (record.isRead === undefined) record.isRead = record.is_read !== undefined ? record.is_read : false;
                if (!record.date) record.date = 'Az önce';
                list.unshift(record);
                localStorage.setItem(`destekbul_notifications_${parsed.id}`, JSON.stringify(list));
              }
              return Promise.resolve(onfulfilled({ data: [record], error: null }));
            }
            return Promise.resolve(onfulfilled({ data: values, error: null }));
          }
        };
      },

      update: (values: any) => {
        return {
          eq: (col: string, val: any) => {
            return {
              then: (onfulfilled: any) => {
                if (table === 'support_programs') {
                  const current = localStorage.getItem('destekbul_custom_supports');
                  let list = current ? JSON.parse(current) : [...INITIAL_SUPPORTS];
                  list = list.map((item: any) => item[col] === val ? { ...item, ...values } : item);
                  localStorage.setItem('destekbul_custom_supports', JSON.stringify(list));
                } else if (table === 'saved_supports' || table === 'applications') {
                  const current = localStorage.getItem('destekbul_saved_programs');
                  let list = current ? JSON.parse(current) : [];
                  list = list.map((item: any) => item[col] === val || item.programId === val ? { ...item, ...values } : item);
                  localStorage.setItem('destekbul_saved_programs', JSON.stringify(list));
                } else if (table === 'notifications') {
                  const activeUser = localStorage.getItem('destekbul_user');
                  if (activeUser) {
                    const parsed = JSON.parse(activeUser);
                    const current = localStorage.getItem(`destekbul_notifications_${parsed.id}`);
                    if (current) {
                      let list = JSON.parse(current);
                      list = list.map((item: any) => item[col] === val ? { ...item, ...values } : item);
                      localStorage.setItem(`destekbul_notifications_${parsed.id}`, JSON.stringify(list));
                    }
                  }
                } else if (table === 'profiles') {
                  const current = localStorage.getItem('destekbul_emu_users');
                  let list = current ? JSON.parse(current) : [];
                  list = list.map((item: any) => item[col] === val || item.id === val ? { ...item, ...values } : item);
                  localStorage.setItem('destekbul_emu_users', JSON.stringify(list));

                  const activeUser = localStorage.getItem('destekbul_user');
                  if (activeUser) {
                    const parsed = JSON.parse(activeUser);
                    if (parsed.id === val) {
                      localStorage.setItem('destekbul_user', JSON.stringify({
                        ...parsed,
                        fullName: values.full_name || parsed.fullName,
                        role: values.role || parsed.role
                      }));
                    }
                  }
                }
                return Promise.resolve(onfulfilled({ data: [values], error: null }));
              }
            };
          }
        };
      },

      delete: () => {
        return {
          eq: (col: string, val: any) => {
            return {
              then: (onfulfilled: any) => {
                if (table === 'support_programs') {
                  const current = localStorage.getItem('destekbul_custom_supports');
                  let list = current ? JSON.parse(current) : [...INITIAL_SUPPORTS];
                  list = list.filter((item: any) => item[col] !== val);
                  localStorage.setItem('destekbul_custom_supports', JSON.stringify(list));
                } else if (table === 'saved_supports' || table === 'applications') {
                  const current = localStorage.getItem('destekbul_saved_programs');
                  let list = current ? JSON.parse(current) : [];
                  list = list.filter((item: any) => item[col] !== val && item.programId !== val);
                  localStorage.setItem('destekbul_saved_programs', JSON.stringify(list));
                }
                return Promise.resolve(onfulfilled({ data: [], error: null }));
              }
            };
          }
        };
      }
    };
    return chain;
  }
}

// Instantiate the transparent proxy client
export function checkNetworkAndSignal() {
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  const isSimulatedOffline = typeof window !== 'undefined' && localStorage.getItem('destekbul_simulated_offline') === 'true';
  
  if (!isOnline || isSimulatedOffline) {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('supabase-api-offline', {
        detail: {
          timestamp: new Date().toISOString(),
          message: 'Yapay Zeka ve Supabase veritabanıyla iletişim kurulamadı. Cihazınız çevrimdışı.'
        }
      }));
    }
    return false;
  }
  return true;
}

const baseClient = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : (new MockSupabaseClient() as any);

export const supabase = new Proxy(baseClient, {
  get(target, prop) {
    if (prop === 'from' || prop === 'auth' || prop === 'functions') {
      checkNetworkAndSignal();
    }
    return target[prop];
  }
});

/**
 * Supabase Edge Function Caller: sendEmailNotification
 * Invokes 'send_email_notification' or simulated fallback
 */
export async function sendEmailNotification(
  to: string,
  type: 'application_status' | 'reminder',
  data: {
    fullName: string;
    programName: string;
    statusText?: string;
    reminderDate?: string;
    reminderNote?: string;
    actionUrl?: string;
  },
  subject?: string
) {
  checkNetworkAndSignal();
  
  const payload = {
    to,
    type,
    subject,
    data
  };

  try {
    if (isSupabaseConfigured) {
      const { data: resData, error } = await supabase.functions.invoke('send_email_notification', {
        body: payload
      });
      if (error) throw error;
      return { success: true, mode: 'live', data: resData };
    } else {
      console.log('[Supabase Edge Function Emulator] send_email_notification invoked:', payload);
      
      const mockedResponse = {
        success: true,
        deliveryStatus: 'SIMULATED_SUCCESS_LOCAL',
        message: 'DestekBul Edge Function simülatörü başarıyla tetiklendi.',
        payload: {
          to,
          type,
          subject: subject || (type === 'application_status' ? `Hibe Başvuru Durum Güncellemesi: ${data.programName}` : `Hibe Son Başvuru Hatırlatması: ${data.programName}`),
          timestamp: new Date().toISOString()
        }
      };

      return { success: true, mode: 'emulator', data: mockedResponse };
    }
  } catch (e: any) {
    console.error('send_email_notification execution failed:', e);
    return { success: false, mode: 'failed', error: e.message || e };
  }
}

console.log(
  isSupabaseConfigured
    ? '[Supabase Connection Status] Active connected database client.'
    : '[Supabase Connection Status] LocalStorage emulator activated. (Provide valid secrets VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY to go live)'
);

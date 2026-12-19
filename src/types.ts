import { Timestamp } from 'firebase/firestore';

export type ListingCategory = 'has_room' | 'seeking_room';

export type GenderOption = 'male' | 'female';

export type ContactType = 'telegram' | 'whatsapp';

export type ListingStatus = 'active' | 'blocked';

export type TraitKey =
  | 'non_smoker'
  | 'quiet'
  | 'clean'
  | 'no_pets'
  | 'night_owl'
  | 'morning_person'
  | 'student_only'
  | 'guests_rare';

export type ReportReason = 'broker' | 'spam' | 'inappropriate' | 'fake';

export const CITIES = [
  'Bakı',
  'Sumqayıt',
  'Gəncə',
  'Xırdalan',
  'Mingəçevir',
  'Lənkəran',
  'Naxçıvan',
  'Şəki',
  'Ağcabədi',
  'Ağdam',
  'Ağdaş',
  'Ağdərə',
  'Ağstafa',
  'Ağsu',
  'Astara',
  'Babək',
  'Balakən',
  'Beyləqan',
  'Bərdə',
  'Biləsuvar',
  'Cəbrayıl',
  'Cəlilabad',
  'Culfa',
  'Daşkəsən',
  'Füzuli',
  'Gədəbəy',
  'Goranboy',
  'Göyçay',
  'Göygöl',
  'Hacıqabul',
  'İmişli',
  'İsmayıllı',
  'Kəlbəcər',
  'Kəngərli',
  'Kürdəmir',
  'Laçın',
  'Lerik',
  'Masallı',
  'Naftalan',
  'Neftçala',
  'Oğuz',
  'Ordubad',
  'Qax',
  'Qazax',
  'Qəbələ',
  'Qobustan',
  'Quba',
  'Qubadlı',
  'Qusar',
  'Saatlı',
  'Sabirabad',
  'Salyan',
  'Samux',
  'Sədərək',
  'Siyəzən',
  'Şabran',
  'Şahbuz',
  'Şamaxı',
  'Şəmkir',
  'Şərur',
  'Şirvan',
  'Şuşa',
  'Tərtər',
  'Tovuz',
  'Ucar',
  'Xaçmaz',
  'Xankəndi',
  'Xızı',
  'Xocalı',
  'Xocavənd',
  'Yardımlı',
  'Yevlax',
  'Zaqatala',
  'Zəngilan',
  'Zərdab',
  'Digər',
] as const;

export type CityOption = (typeof CITIES)[number];

export const BAKU_METROS: string[] = [
  'Elmlər Akademiyası',
  'Gənclik',
  '28 May',
  'Nəriman Nərimanov',
  'İnşaatçılar',
  'Memar Əcəmi',
  'Xalqlar Dostluğu',
  'Əhmədli',
  'Koroğlu',
  'Nizami',
  'Sahil',
  'İçərişəhər',
  '20 Yanvar',
  'Nəsimi',
  'Azadlıq prospekti',
  'Dərnəgül',
  'Qara Qarayev',
  'Neftçilər',
  'Həzi Aslanov',
  'Xətai',
  'Avtovağzal',
  'Ulduz',
  'Bakmil',
  '8 Noyabr',
  'Xocəsən',
  'Digər ərazi',
];

export const AZ_UNIVERSITIES: string[] = [
  'Bakı Dövlət Universiteti (BDU)',
  'Azərbaycan Dövlət İqtisad Universiteti (UNEC)',
  'Azərbaycan Dövlət Neft və Sənaye Universiteti (ADNSU)',
  'ADA Universiteti',
  'Bakı Ali Neft Məktəbi (BANM)',
  'Azərbaycan Texniki Universiteti (AzTU)',
  'Azərbaycan Tibb Universiteti (ATU)',
  'Azərbaycan Dillər Universiteti (ADU)',
  'Azərbaycan Dövlət Pedaqoji Universiteti (ADPU)',
  'Bakı Mühəndislik Universiteti (BMU)',
  'Azərbaycan Memarlıq və İnşaat Universiteti (AzMİU)',
  'Xəzər Universiteti',
  'Qərbi Kaspi Universiteti',
  'Sumqayıt Dövlət Universiteti (SDU)',
  'Gəncə Dövlət Universiteti (GDU)',
  'Mingəçevir Dövlət Universiteti (MDU)',
  'Lənkəran Dövlət Universiteti (LDU)',
  'Naxçıvan Dövlət Universiteti (NDU)',
];

export const TRAIT_OPTIONS: { key: TraitKey; label: string }[] = [
  { key: 'non_smoker', label: 'Siqaret çəkmir' },
  { key: 'quiet', label: 'Sakit mühit' },
  { key: 'clean', label: 'Təmizkar' },
  { key: 'no_pets', label: 'Ev heyvanı yoxdur' },
  { key: 'night_owl', label: 'Gecə dərs oxuyur' },
  { key: 'morning_person', label: 'Erkən oyanır' },
  { key: 'student_only', label: 'Yalnız tələbələr' },
  { key: 'guests_rare', label: 'Qonaq az gəlir' },
];

export const TRAIT_LABELS: Record<TraitKey, string> = TRAIT_OPTIONS.reduce(
  (acc, item) => {
    acc[item.key] = item.label;
    return acc;
  },
  {} as Record<TraitKey, string>,
);

export const REPORT_REASONS: { key: ReportReason; label: string; hint: string }[] = [
  {
    key: 'broker',
    label: 'Makler / vasitəçi',
    hint: 'Komissiya istəyir və ya klassik kirayə elanıdır',
  },
  {
    key: 'spam',
    label: 'Spam / təkrar elan',
    hint: 'Reklam, lazımsız link və ya təkrar məzmun',
  },
  {
    key: 'fake',
    label: 'Yanlış / saxta məlumat',
    hint: 'Qiymət, əlaqə və ya şərtlər doğru deyil',
  },
  {
    key: 'inappropriate',
    label: 'Uyğunsuz məzmun',
    hint: 'Qaydalara və etik normalara ziddir',
  },
];

// Synchronized verbatim with firebase-blueprint.json & firestore.rules
export const LIMITS = {
  AUTHOR_NAME_MIN: 2,
  AUTHOR_NAME_MAX: 60,
  AREA_MIN: 1,
  AREA_MAX: 60,
  BUDGET_MIN: 20,
  BUDGET_MAX: 2000,
  UNIVERSITY_MAX: 100,
  TRAITS_MAX: 8,
  DESCRIPTION_MIN: 10,
  DESCRIPTION_MAX: 250,
  CONTACT_MIN: 3,
  CONTACT_MAX: 32,
  REPORT_NOTE_MAX: 200,
  EXPIRY_DAYS: 30,
  AUTO_BLOCK_REPORTS: 3,
} as const;

export const REGEX = {
  SAFE_ID: /^[a-zA-Z0-9_-]+$/,
  TELEGRAM_USERNAME: /^[a-zA-Z0-9_]{3,32}$/,
  WHATSAPP_DIGITS: /^[0-9]{9,15}$/,
} as const;

export interface UserProfile {
  uid: string;
  displayName: string;
  photoURL: string;
  email: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Listing {
  ownerId: string;
  authorName: string;
  authorPhotoURL: string;
  category: ListingCategory;
  city: CityOption;
  area: string;
  budget: number;
  gender: GenderOption;
  university: string;
  traits: TraitKey[];
  description: string;
  contactType: ContactType;
  status: ListingStatus;
  reportCount: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  expiresAt: Timestamp;
}

export interface ListingContact {
  ownerId: string;
  contactType: ContactType;
  contactValue: string;
  updatedAt: Timestamp;
}

export interface ListingFormInput {
  authorName: string;
  category: ListingCategory;
  city: CityOption;
  area: string;
  budget: string;
  gender: GenderOption;
  university: string;
  traits: TraitKey[];
  description: string;
  contactType: ContactType;
  contactValue: string;
}

export type SortOption = 'newest' | 'budget_asc' | 'budget_desc' | 'expiring_soon';

export interface FilterState {
  category: ListingCategory;
  city: CityOption | 'all';
  area: string;
  gender: GenderOption | 'all';
  maxBudget: string;
  search: string;
  traits: TraitKey[];
  sort: SortOption;
  onlySaved: boolean;
}

export type AppView = 'feed' | 'my-listing' | 'rules';

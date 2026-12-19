import { LIMITS } from '../types';

interface RulesViewProps {
  onGoCreate: () => void;
}

const RULES_LIST = [
  {
    number: '01',
    title: 'Maklersiz və tamamilə pulsuz',
    body: 'OtaqYoldaşım klassik kirayə saytı deyil. Yalnız real tələbələrin bir-birini tapması üçün yaradılıb. Vasitəçi haqqı, ödənişli irəli çəkmə və reklam yoxdur.',
  },
  {
    number: '02',
    title: 'İstənilən e-poçt və Google ilə açıq giriş',
    body: 'Birinci kurs tələbələrinin hələ universitet (.edu.az) e-poçtu olmadığı üçün mail.ru, inbox.ru, yandex, outlook, gmail və Google hesabı ilə qeydiyyat hər kəsə açıqdır.',
  },
  {
    number: '03',
    title: 'Eyni anda yalnız 1 aktiv elan',
    body: 'Spamın və maklerlərin qarşısını almaq üçün hər hesab eyni anda yalnız 1 elan paylaşa bilər. Yeni elan yaratmaq üçün mövcud elanı redaktə edə və ya silə bilərsiniz.',
  },
  {
    number: '04',
    title: '30 gündən sonra avtomatik gizlətmə',
    body: 'Köhnə və artıq aktuallığını itirmiş elanların lentdə qalmaması üçün hər elan 30 gün sonra gizlənir. İstəsəniz profilinizdən 1 kliklə müddəti +30 gün uzada bilərsiniz.',
  },
  {
    number: '05',
    title: `${LIMITS.AUTO_BLOCK_REPORTS} şikayətlə avtomatik bloklama`,
    body: `Əgər bir elan ${LIMITS.AUTO_BLOCK_REPORTS} fərqli istifadəçi tərəfindən makler, saxta və ya spam kimi şikayət edilərsə, elan sistem tərəfindən avtomatik olaraq bloklanır və lentdən çıxarılır.`,
  },
  {
    number: '06',
    title: 'Şəkil yoxdur, sıfır xərc və məxfilik',
    body: 'Serverdə heç bir ev şəkli və ya ağır fayl saxlanılmır — tətbiq mobil internetdə dərhal açılır. Əlaqə nömrəsi və Telegram ünvanı isə botlardan qorumaq üçün yalnız təsdiqlənmiş istifadəçilərə göstərilir.',
  },
];

export function RulesView({ onGoCreate }: RulesViewProps) {
  return (
    <section className="mx-auto max-w-3xl space-y-10 py-2">
      <div className="space-y-3">
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-[-0.03em] text-[#132A51]">
          Qaydalar və təhlükəsizlik
        </h1>
        <p className="text-base text-neutral-500 leading-relaxed max-w-xl">
          Tələbələrin sakit, etibarlı və maklersiz şəkildə uyğun otaq yoldaşı
          tapması üçün əsas prinsiplər.
        </p>
      </div>

      <div className="bg-white border border-[#132A51]/[0.07] rounded-3xl divide-y divide-[#132A51]/[0.06]">
        {RULES_LIST.map((item) => (
          <div key={item.number} className="p-6 sm:p-7 flex gap-5">
            <span className="font-mono text-sm font-semibold text-[#D9880A] tabular-nums pt-0.5 shrink-0">
              {item.number}
            </span>
            <div>
              <h2 className="text-base font-bold text-[#132A51]">
                {item.title}
              </h2>
              <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed">
                {item.body}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 pt-2 border-t border-[#132A51]/[0.07]">
        <div className="max-w-md">
          <h2 className="text-sm font-bold text-[#132A51]">
            Təhlükəsizlik xatırlatması
          </h2>
          <p className="mt-1 text-sm text-neutral-500 leading-relaxed">
            Evi şəxsən görmədən və sənədlərlə tanış olmadan heç kimə
            əvvəlcədən beh göndərməyin.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoCreate}
          className="h-11 px-6 rounded-full bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          Elan yerləşdir
        </button>
      </div>
    </section>
  );
}

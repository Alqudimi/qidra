import { NavLink } from 'react-router-dom';

/** التنقل السفلي — مصمم أولًا للجوال حيث أغلب مستخدمي اليمن يتصفحون. */
const NAV_ITEMS = [
  { to: '/', label: 'الرئيسية' },
  { to: '/cook', label: 'ماذا أطبخ؟' },
  { to: '/recipes', label: 'الوصفات' },
  { to: '/contribute', label: 'مساهمة' },
  { to: '/about', label: 'عن قِدرة' },
] as const;

export function BottomNav(): JSX.Element {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-clay-900/95 backdrop-blur"
      aria-label="التنقل الرئيسي"
    >
      <div className="mx-auto grid max-w-3xl grid-cols-5">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium ${
                isActive ? 'text-ember-400' : 'text-stone-400 hover:text-stone-200'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

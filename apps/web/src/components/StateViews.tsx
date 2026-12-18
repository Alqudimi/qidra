import type { ReactNode } from 'react';

/** عروض الحالة الموحدة: تحميل، خطأ مع إعادة محاولة، وإطار مقطع رئيسي. */
export function LoadingView({ label = 'جارٍ التحميل...' }: { label?: string }): JSX.Element {
  return (
    <div aria-busy="true" aria-label={label} className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="card animate-pulse">
          <div className="h-3 w-20 rounded bg-white/10" />
          <div className="mt-3 h-7 w-28 rounded bg-white/10" />
          <div className="mt-2 h-3 w-24 rounded bg-white/10" />
        </div>
      ))}
    </div>
  );
}

export function ErrorView({ message, onRetry }: { message: string; onRetry: () => void }): JSX.Element {
  return (
    <div className="card mt-6 text-center">
      <p className="font-semibold text-red-300">تعذر تحميل البيانات</p>
      <p className="mt-1 text-sm text-slate-400">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-3 rounded-lg bg-ember-500 px-4 py-2 text-sm font-semibold text-field-950 hover:bg-ember-400"
      >
        إعادة المحاولة
      </button>
    </div>
  );
}

export function SectionTitle({ title, children }: { title: string; children?: ReactNode }): JSX.Element {
  return (
    <div className="mb-2 flex items-center justify-between">
      <h2 className="text-sm font-semibold text-slate-300">{title}</h2>
      {children}
    </div>
  );
}

/** لافتة حالة (دون اتصال / مزامنة معلقة) أعلى الصفحة. */
export function Banner({ tone, children }: { tone: 'warn' | 'info'; children: ReactNode }): JSX.Element {
  const styles =
    tone === 'warn'
      ? 'border-amber-400/30 bg-amber-400/10 text-amber-200'
      : 'border-green-400/30 bg-green-400/10 text-green-200';
  return <div className={`mb-4 rounded-xl border px-4 py-2.5 text-sm ${styles}`}>{children}</div>;
}

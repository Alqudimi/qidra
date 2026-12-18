import { Link } from 'react-router-dom';
import { useOnline } from '../lib/hooks';

/** الترويسة الثابتة — الشعار ومؤشر حالة الاتصال. */
export function Header(): JSX.Element {
  const online = useOnline();
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-clay-900/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2.5 text-lg font-bold">
          <img src="/logo.svg" alt="شعار قِدرة" className="h-9 w-9" />
          <span>قِدرة</span>
        </Link>
        <span className={`chip ${online ? 'text-ember-400' : 'text-amber-300'}`}>
          {online ? 'متصل' : 'دون اتصال'}
        </span>
      </div>
    </header>
  );
}

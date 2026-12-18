import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { AboutPage } from './pages/AboutPage';
import { CookPage } from './pages/CookPage';
import { ContributePage } from './pages/ContributePage';
import { Dashboard } from './pages/Dashboard';
import { RecipePage } from './pages/RecipePage';
import { RecipesPage } from './pages/RecipesPage';

/** هيكل التطبيق — صفحات عربية RTL مع تنقل سفلي للجوال. */
export function App(): JSX.Element {
  return (
    <BrowserRouter>
      <Header />
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/cook" element={<CookPage />} />
          <Route path="/recipes" element={<RecipesPage />} />
          <Route path="/recipes/:slug" element={<RecipePage />} />
          <Route path="/contribute" element={<ContributePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route
            path="*"
            element={
              <div className="card mt-10 text-center">
                <p className="text-lg font-bold">الصفحة غير موجودة</p>
                <p className="mt-2 text-sm text-stone-400">
                  عُد إلى <Link className="text-ember-400" to="/">الصفحة الرئيسية</Link>.
                </p>
              </div>
            }
          />
        </Routes>
      </main>
      <BottomNav />
    </BrowserRouter>
  );
}


import React, { useState, useEffect } from 'react';
import { LayoutGrid, TrendingUp, TrendingDown, BookOpen, HandCoins, Database, Menu, X } from 'lucide-react';
import { ViewType, IncomeItem, ExpenseItem, LoanItem, SchoolExpense } from './types.ts';
import Dashboard from './Dashboard.tsx';
import IncomeModule from './IncomeModule.tsx';
import ExpenseModule from './ExpenseModule.tsx';
import LoanModule from './LoanModule.tsx';
import SchoolModule from './SchoolModule.tsx';
import BackupModule from './BackupModule.tsx';
import SecurityOverlay from './SecurityOverlay.tsx';

const App: React.FC = () => {
  const [view, setView] = useState<ViewType>('DASHBOARD');
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 1024);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [income, setIncome] = useState<IncomeItem[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [loans, setLoans] = useState<LoanItem[]>([]);
  const [school, setSchool] = useState<SchoolExpense[]>([]);

  useEffect(() => {
    try {
      const savedIncome = localStorage.getItem('bh_income');
      const savedExpenses = localStorage.getItem('bh_expenses');
      const savedLoans = localStorage.getItem('bh_loans');
      const savedSchool = localStorage.getItem('bh_school');

      if (savedIncome) setIncome(JSON.parse(savedIncome));
      if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
      if (savedLoans) setLoans(JSON.parse(savedLoans));
      if (savedSchool) setSchool(JSON.parse(savedSchool));
    } catch (e) {
      console.error("Data loading error", e);
    }

    const handleResize = () => {
      if (window.innerWidth <= 1024) setIsSidebarOpen(false);
      else setIsSidebarOpen(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => { localStorage.setItem('bh_income', JSON.stringify(income)); }, [income]);
  useEffect(() => { localStorage.setItem('bh_expenses', JSON.stringify(expenses)); }, [expenses]);
  useEffect(() => { localStorage.setItem('bh_loans', JSON.stringify(loans)); }, [loans]);
  useEffect(() => { localStorage.setItem('bh_school', JSON.stringify(school)); }, [school]);

  if (!isAuthenticated) {
    return <SecurityOverlay onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  const renderView = () => {
    switch (view) {
      case 'DASHBOARD': return <Dashboard income={income} expenses={expenses} loans={loans} school={school} />;
      case 'INCOME': return <IncomeModule data={income} setData={setIncome} />;
      case 'EXPENSE': return <ExpenseModule data={expenses} setData={setExpenses} />;
      case 'LOAN': return <LoanModule data={loans} setData={setLoans} />;
      case 'SCHOOL': return <SchoolModule data={school} setData={setSchool} />;
      case 'BACKUP':
        return (
          <BackupModule 
            income={income} expenses={expenses} loans={loans} school={school}
            onImport={(data) => {
              localStorage.setItem('bh_income', JSON.stringify(data.income || []));
              localStorage.setItem('bh_expenses', JSON.stringify(data.expenses || []));
              localStorage.setItem('bh_loans', JSON.stringify(data.loans || []));
              localStorage.setItem('bh_school', JSON.stringify(data.school || []));
              window.location.reload();
            }}
          />
        );
      default: return <Dashboard income={income} expenses={expenses} loans={loans} school={school} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-100 font-['Hind_Siliguri'] text-slate-950">
      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && window.innerWidth <= 1024 && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={() => setIsSidebarOpen(false)}></div>
      )}
      
      <aside className={`fixed lg:static inset-y-0 left-0 ${isSidebarOpen ? 'w-72 translate-x-0' : 'w-0 lg:w-24 -translate-x-full lg:translate-x-0'} bg-white border-r-4 border-slate-200 flex flex-col z-50 transition-all duration-300 shadow-2xl lg:shadow-none overflow-hidden`}>
        <div className="p-6 flex items-center justify-between border-b-2 border-slate-200 min-w-[280px]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-800 rounded-xl flex items-center justify-center text-white font-black shadow-lg text-xl">ভ</div>
            <h1 className="font-black text-xl text-black tracking-tight">ব্যক্তিগত হিসাব</h1>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 hover:bg-slate-100 rounded-xl text-black border border-slate-200">
            <X size={24} />
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-3 min-w-[280px] overflow-y-auto">
          <NavItem active={view === 'DASHBOARD'} onClick={() => {setView('DASHBOARD'); if(window.innerWidth <= 1024) setIsSidebarOpen(false);}} icon={<LayoutGrid size={24}/>} label="ওভারভিউ / ড্যাশবোর্ড" isOpen={isSidebarOpen || window.innerWidth <= 1024} />
          <NavItem active={view === 'INCOME'} onClick={() => {setView('INCOME'); if(window.innerWidth <= 1024) setIsSidebarOpen(false);}} icon={<TrendingUp size={24}/>} label="আয় ব্যবস্থাপনা" isOpen={isSidebarOpen || window.innerWidth <= 1024} />
          <NavItem active={view === 'EXPENSE'} onClick={() => {setView('EXPENSE'); if(window.innerWidth <= 1024) setIsSidebarOpen(false);}} icon={<TrendingDown size={24}/>} label="বাজার ও অন্যান্য খরচ" isOpen={isSidebarOpen || window.innerWidth <= 1024} />
          <NavItem active={view === 'LOAN'} onClick={() => {setView('LOAN'); if(window.innerWidth <= 1024) setIsSidebarOpen(false);}} icon={<HandCoins size={24}/>} label="ঋণ (দেনা-পাওনা)" isOpen={isSidebarOpen || window.innerWidth <= 1024} />
          <NavItem active={view === 'SCHOOL'} onClick={() => {setView('SCHOOL'); if(window.innerWidth <= 1024) setIsSidebarOpen(false);}} icon={<BookOpen size={24}/>} label="তাহসিনের স্কুল খরচ" isOpen={isSidebarOpen || window.innerWidth <= 1024} />
          
          <div className="pt-6 mt-6 border-t-4 border-slate-100">
            <NavItem active={view === 'BACKUP'} onClick={() => {setView('BACKUP'); if(window.innerWidth <= 1024) setIsSidebarOpen(false);}} icon={<Database size={24}/>} label="ব্যাকআপ ও রিস্টোর" isOpen={isSidebarOpen || window.innerWidth <= 1024} />
          </div>
        </nav>
        
        <div className="p-4 bg-slate-50 border-t-2 border-slate-200 min-w-[280px]">
          <div className="text-[12px] font-black text-slate-600 uppercase tracking-widest text-center">Version 2.0.2</div>
        </div>
      </aside>

      <main className="flex-1 overflow-hidden flex flex-col relative bg-slate-50">
        <header className="h-20 bg-white border-b-2 border-slate-200 flex items-center justify-between px-4 sm:px-10 shrink-0 z-30 shadow-sm">
           <div className="flex items-center gap-4">
              <button onClick={() => setIsSidebarOpen(true)} className={`${isSidebarOpen ? 'hidden lg:flex' : 'flex'} p-2.5 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors border-2 border-emerald-200 text-emerald-900`}>
                 <Menu size={28} />
              </button>
              <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight leading-none">
                {view === 'DASHBOARD' && 'ওভারভিউ'}
                {view === 'INCOME' && 'আয় এন্ট্রি'}
                {view === 'EXPENSE' && 'বাজার ও খরচ'}
                {view === 'LOAN' && 'ঋণ হিসাব'}
                {view === 'SCHOOL' && 'তাহসিনের স্কুল খরচ'}
                {view === 'BACKUP' && 'ব্যাকআপ সেন্টার'}
              </h2>
           </div>
           <div className="text-sm font-black text-emerald-900 bg-emerald-100 px-4 py-2 rounded-xl border-2 border-emerald-200 hidden md:flex shadow-sm">
             {new Date().toLocaleDateString('bn-BD', { weekday: 'long', month: 'long', day: 'numeric' })}
           </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-10">
           <div className="max-w-7xl mx-auto pb-20">
             {renderView()}
           </div>
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label, isOpen }: any) => (
  <button onClick={onClick} className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all group ${active ? 'bg-emerald-800 text-white shadow-xl ring-2 ring-emerald-500' : 'text-slate-900 hover:bg-emerald-50 hover:text-emerald-900 border border-transparent hover:border-emerald-200'}`}>
    <span className={`${active ? 'text-white' : 'text-slate-700 group-hover:text-emerald-800'}`}>{icon}</span>
    {isOpen && <span className="font-black text-[15px] tracking-tight text-inherit">{label}</span>}
  </button>
);

export default App;

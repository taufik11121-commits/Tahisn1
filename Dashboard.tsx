
import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { IncomeItem, ExpenseItem, LoanItem, SchoolExpense } from './types.ts';

interface DashboardProps {
  income: IncomeItem[];
  expenses: ExpenseItem[];
  loans: LoanItem[];
  school: SchoolExpense[];
}

const COLORS = ['#065f46', '#991b1b', '#1e40af', '#92400e', '#5b21b6', '#9d174d'];

const Dashboard: React.FC<DashboardProps> = ({ income, expenses, loans, school }) => {
  const totalIncome = useMemo(() => income.reduce((sum, item) => sum + item.amount, 0), [income]);
  const totalExpenses = useMemo(() => expenses.reduce((sum, item) => sum + item.total, 0), [expenses]);
  const totalSchool = useMemo(() => school.reduce((sum, item) => sum + item.amount, 0), [school]);
  
  const totalUnpaidLoan = useMemo(() => 
    loans.filter(l => l.status === 'বাকি' && l.type === 'নিয়েছি').reduce((sum, l) => sum + l.amount, 0)
  , [loans]);

  const netBalance = totalIncome - (totalExpenses + totalSchool);

  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {};
    expenses.forEach(item => {
      categories[item.category] = (categories[item.category] || 0) + item.total;
    });
    if (totalSchool > 0) categories['তাহসিনের স্কুল খরচ'] = totalSchool;
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [expenses, totalSchool]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <SummaryCard title="মোট আয়" amount={totalIncome} color="text-emerald-900" bg="bg-emerald-100" border="border-emerald-300" />
        <SummaryCard title="মোট ব্যয়" amount={totalExpenses} color="text-rose-900" bg="bg-rose-100" border="border-rose-300" />
        <SummaryCard title="তাহসিনের স্কুল খরচ" amount={totalSchool} color="text-blue-900" bg="bg-blue-100" border="border-blue-300" />
        <SummaryCard title="অবশিষ্ট ব্যালেন্স" amount={netBalance} color={netBalance >= 0 ? 'text-emerald-950' : 'text-rose-950'} bg={netBalance >= 0 ? 'bg-emerald-200' : 'bg-rose-200'} border={netBalance >= 0 ? 'border-emerald-400' : 'border-rose-400'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-md h-[450px]">
          <h3 className="font-black text-black mb-6 text-xl">ব্যয় বিশ্লেষণ</h3>
          <div className="h-full pb-10">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={70} outerRadius={90} paddingAngle={5} dataKey="value" label={({name}) => name}>
                  {categoryData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }} />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-3xl border-2 border-slate-200 shadow-md h-[450px] overflow-hidden flex flex-col">
          <h3 className="font-black text-black mb-4 text-xl">ঋণের অবস্থা (বকেয়া)</h3>
          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {loans.filter(l => l.status === 'বাকি').length === 0 ? 
              <div className="flex flex-col items-center justify-center h-full text-slate-500 font-black italic">কোনো বকেয়া ঋণ নেই</div> :
              loans.filter(l => l.status === 'বাকি').map(l => (
                <div key={l.id} className={`p-4 rounded-2xl flex justify-between items-center border-2 ${l.type === 'নিয়েছি' ? 'bg-amber-50 border-amber-200' : 'bg-blue-50 border-blue-200'}`}>
                  <div>
                    <span className="block font-black text-black text-lg">{l.person}</span>
                    <span className={`text-[12px] font-black px-3 py-1 rounded-full ${l.type === 'নিয়েছি' ? 'bg-amber-200 text-amber-950' : 'bg-blue-200 text-blue-950'}`}>
                      {l.type === 'নিয়েছি' ? 'আমার ঋণ (বাকি)' : 'পাবো (বাকি)'}
                    </span>
                  </div>
                  <span className="font-black text-black text-xl">৳ {l.amount.toLocaleString('bn-BD')}</span>
                </div>
              ))
            }
          </div>
          <div className="mt-4 pt-4 border-t-4 border-slate-100 font-black text-black flex justify-between text-xl">
            <span>মোট বকেয়া (নিয়েছি):</span>
            <span className="text-rose-800">৳ {totalUnpaidLoan.toLocaleString('bn-BD')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const SummaryCard = ({ title, amount, color, bg, border }: any) => (
  <div className={`p-6 ${bg} ${border} rounded-3xl border-2 shadow-sm transition-transform hover:scale-[1.02]`}>
    <p className="text-black font-black mb-1 text-[15px]">{title}</p>
    <h3 className={`text-2xl font-black ${color}`}>৳ {amount.toLocaleString('bn-BD')}</h3>
  </div>
);

export default Dashboard;

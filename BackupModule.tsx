
import React, { useRef } from 'react';
import { Download, Upload, AlertTriangle, FileCheck } from 'lucide-react';
import { IncomeItem, ExpenseItem, LoanItem, SchoolExpense } from './types.ts';

interface BackupModuleProps {
  income: IncomeItem[];
  expenses: ExpenseItem[];
  loans: LoanItem[];
  school: SchoolExpense[];
  onImport: (data: any) => void;
}

const BackupModule: React.FC<BackupModuleProps> = ({ income, expenses, loans, school, onImport }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = { 
      income, 
      expenses, 
      loans, 
      school, 
      exportedAt: new Date().toISOString(), 
      app: 'BaktigotoHisab',
      version: '1.0.1'
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); 
    a.href = url;
    a.download = `ব্যক্তিগত_হিসাব_ব্যাকআপ_${new Date().toLocaleDateString().replace(/\//g, '-')}.json`; 
    a.click(); 
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; 
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (json.app === 'BaktigotoHisab') {
          if (confirm('রিস্টোর করলে আপনার বর্তমান সব হিসাব মুছে গিয়ে ব্যাকআপ ফাইলের তথ্য সেট হবে। আপনি কি নিশ্চিত?')) {
            onImport(json);
            alert('ডেটা সফলভাবে রিস্টোর হয়েছে। অ্যাপটি এখন রিলোড হবে।');
          }
        } else {
          alert('দুঃখিত, এটি এই অ্যাপের সঠিক ব্যাকআপ ফাইল নয়।');
        }
      } catch (err) { 
        alert('ফাইলটি পড়তে সমস্যা হয়েছে। সঠিক JSON ফাইল সিলেক্ট করুন।'); 
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 space-y-8">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-inner">
            <FileCheck size={32}/>
          </div>
          <h3 className="text-2xl font-black text-slate-800">ব্যাকআপ ও রিস্টোর সেন্টার</h3>
          <p className="text-slate-500 font-medium px-4">আপনার হিসাবের সব তথ্য নিরাপদে রাখতে ডাউনলোড করুন অথবা আগের তথ্য ফিরিয়ে আনুন।</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button 
            onClick={handleExport} 
            className="flex flex-col items-center gap-4 p-8 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 rounded-[1.5rem] transition-all group"
          >
            <div className="p-4 bg-white rounded-xl shadow-sm text-emerald-600 group-hover:scale-110 transition-transform">
              <Download size={24}/>
            </div>
            <span className="font-black text-emerald-700">ব্যাকআপ ডাউনলোড</span>
          </button>

          <button 
            onClick={() => fileInputRef.current?.click()} 
            className="flex flex-col items-center gap-4 p-8 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-[1.5rem] transition-all group"
          >
            <div className="p-4 bg-white rounded-xl shadow-sm text-blue-600 group-hover:scale-110 transition-transform">
              <Upload size={24}/>
            </div>
            <span className="font-black text-blue-700">ফাইল রিস্টোর</span>
          </button>
        </div>

        <div className="flex items-center gap-3 p-4 bg-amber-50 border border-amber-100 rounded-2xl text-amber-800">
          <AlertTriangle size={24} className="shrink-0 text-amber-500" />
          <p className="text-xs font-bold leading-relaxed">সতর্কতা: রিস্টোর করলে বর্তমান সব তথ্য হারিয়ে যাবে। সবসময় লেটেস্ট ব্যাকআপ ফাইলটি নিরাপদ স্থানে সংরক্ষণ করুন।</p>
        </div>

        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleImport} 
          className="hidden" 
          accept=".json" 
        />
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-100 text-center">
        <p className="text-slate-400 text-xs font-bold italic">সব ডেটা আপনার ব্রাউজারে (অফলাইনে) সংরক্ষিত থাকে। অ্যাপ মুছে ফেললে ডেটা ডিলিট হতে পারে, তাই নিয়মিত ব্যাকআপ নিন।</p>
      </div>
    </div>
  );
};

export default BackupModule;

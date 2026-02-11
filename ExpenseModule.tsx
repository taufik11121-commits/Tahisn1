
import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Edit3, ShoppingCart, Truck, Heart } from 'lucide-react';
import { ExpenseItem, CategoryType } from './types.ts';
import { PREFILLED_ITEMS } from './constants.ts';

interface ExpenseModuleProps {
  data: ExpenseItem[];
  setData: React.Dispatch<React.SetStateAction<ExpenseItem[]>>;
}

const UNITS = [
  { label: 'কেজি (KG)', value: 'কেজি' },
  { label: 'গ্রাম (Gram)', value: 'গ্রাম' },
  { label: 'পিস (PCs)', value: 'পিস' },
  { label: 'লিটার (Ltr)', value: 'লিটার' },
  { label: 'মিলি (ML)', value: 'মিলি' },
  { label: 'টাকা (TK)', value: 'টাকা' },
];

const ExpenseModule: React.FC<ExpenseModuleProps> = ({ data, setData }) => {
  const [activeTab, setActiveTab] = useState<'ITEMS' | 'PERSONAL' | 'UTILITY'>('ITEMS');
  const [category, setCategory] = useState<CategoryType>(CategoryType.VEGETABLES);
  const [selectedItem, setSelectedItem] = useState('');
  const [customItem, setCustomItem] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('কেজি');
  const [unitPrice, setUnitPrice] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  const isOtherSelected = selectedItem === 'অন্যান্য';

  const calculatedTotal = useMemo(() => {
    const q = parseFloat(quantity) || 0;
    const p = parseFloat(unitPrice) || 0;
    if (unit === 'গ্রাম' || unit === 'মিলি') return (q / 1000) * p;
    return q * p;
  }, [quantity, unit, unitPrice]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const finalItem = isOtherSelected ? customItem : selectedItem;
    if (!finalItem || !unitPrice) return;

    setData([{
      id: crypto.randomUUID(),
      category: category,
      item: finalItem,
      quantity: parseFloat(quantity),
      unit: unit,
      unitPrice: parseFloat(unitPrice),
      total: calculatedTotal,
      date
    }, ...data]);
    
    setSelectedItem(''); setCustomItem(''); setUnitPrice(''); setQuantity('1');
  };

  const removeItem = (id: string) => setData(data.filter(i => i.id !== id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 p-1.5 bg-slate-300/50 rounded-2xl w-fit border border-slate-300 shadow-inner">
        <button onClick={() => {setActiveTab('ITEMS'); setCategory(CategoryType.VEGETABLES);}} className={`px-5 py-3 rounded-xl font-black transition-all flex items-center gap-2 ${activeTab === 'ITEMS' ? 'bg-white shadow text-emerald-900' : 'text-slate-800 hover:text-black'}`}><ShoppingCart size={20}/> বাজার</button>
        <button onClick={() => {setActiveTab('PERSONAL'); setCategory(CategoryType.PERSONAL);}} className={`px-5 py-3 rounded-xl font-black transition-all flex items-center gap-2 ${activeTab === 'PERSONAL' ? 'bg-white shadow text-emerald-900' : 'text-slate-800 hover:text-black'}`}><Heart size={20}/> ব্যক্তিগত ও পরিবার</button>
        <button onClick={() => {setActiveTab('UTILITY'); setCategory(CategoryType.TRANSPORT);}} className={`px-5 py-3 rounded-xl font-black transition-all flex items-center gap-2 ${activeTab === 'UTILITY' ? 'bg-white shadow text-emerald-900' : 'text-slate-800 hover:text-black'}`}><Truck size={20}/> যাতায়াত ও ইউটিলিটি</button>
      </div>

      <div className="bg-white p-6 rounded-3xl border-4 border-slate-200 shadow-xl">
        <h3 className="font-black mb-6 flex items-center gap-2 text-black text-xl">
          <Edit3 size={24} className="text-emerald-800"/> 
          {activeTab === 'ITEMS' ? 'বাজার খরচ এন্ট্রি' : activeTab === 'PERSONAL' ? 'ব্যক্তিগত ও পরিবার খরচ' : 'যাতায়াত ও ইউটিলিটি এন্ট্রি'}
        </h3>
        <form onSubmit={handleAdd} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="space-y-1">
              <label className="text-[13px] font-black text-black ml-1 uppercase">ক্যাটাগরি</label>
              <select value={category} onChange={(e) => {
                const val = e.target.value as CategoryType;
                setCategory(val);
                setSelectedItem('');
                if (val === CategoryType.PERSONAL || val === CategoryType.TRANSPORT || val === CategoryType.UTILITY) setUnit('টাকা');
                else setUnit('কেজি');
              }} className="w-full p-3.5 bg-slate-50 border-2 border-slate-400 rounded-xl outline-none font-black text-black focus:border-emerald-600">
                {Object.values(CategoryType).filter(c => ![CategoryType.INCOME, CategoryType.LOAN, CategoryType.SCHOOL].includes(c)).map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            
            <div className="space-y-1">
              <label className="text-[13px] font-black text-black ml-1 uppercase">আইটেম</label>
              <select value={selectedItem} onChange={(e) => setSelectedItem(e.target.value)} className="w-full p-3.5 border-2 border-slate-400 rounded-xl outline-none font-black text-black focus:border-emerald-600">
                <option value="">বাছুন</option>
                {PREFILLED_ITEMS[category]?.map(i => <option key={i} value={i}>{i}</option>)}
                <option value="অন্যান্য">অন্যান্য...</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[13px] font-black text-black ml-1 uppercase">পরিমাণ</label>
              <div className="flex">
                <input type="number" step="any" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-1/2 p-3.5 border-2 border-r-0 border-slate-400 rounded-l-xl outline-none font-black text-black focus:border-emerald-600" placeholder="0"/>
                <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-1/2 p-3.5 bg-slate-100 border-2 border-slate-400 rounded-r-xl outline-none text-[12px] font-black text-black">
                  {UNITS.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[13px] font-black text-black ml-1 uppercase">মূল্য (টাকা)</label>
              <input type="number" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} className="w-full p-3.5 border-2 border-slate-400 rounded-xl outline-none font-black text-black focus:border-emerald-600" placeholder="0.00"/>
            </div>
            
            <div className="space-y-1">
              <label className="text-[13px] font-black text-emerald-900 ml-1 text-center block uppercase">মোট হিসাব</label>
              <div className="p-3.5 bg-emerald-100 text-emerald-950 font-black rounded-xl text-center flex items-center justify-center border-2 border-emerald-300 text-xl">৳ {calculatedTotal.toLocaleString('bn-BD')}</div>
            </div>
          </div>

          {isOtherSelected && (
            <div className="animate-in slide-in-from-top-2 duration-300">
              <label className="text-[13px] font-black text-black ml-1 uppercase">আইটেমের নাম লিখুন</label>
              <input type="text" value={customItem} onChange={(e) => setCustomItem(e.target.value)} className="w-full p-3.5 border-2 border-emerald-300 rounded-xl outline-none font-black text-black focus:border-emerald-600" placeholder="যেমন: নতুন সবজি বা খরচের নাম..." />
            </div>
          )}

          <div className="flex flex-wrap justify-between items-center gap-4 pt-6 border-t-2 border-slate-100">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="p-3.5 border-2 border-slate-400 rounded-xl font-black text-black focus:border-emerald-600 outline-none" />
            <button type="submit" className="bg-emerald-800 text-white px-10 py-4 rounded-xl font-black text-xl flex items-center gap-2 shadow-lg hover:bg-emerald-950 transition-all active:scale-95"><Plus size={28}/> যোগ করুন</button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-3xl border-2 border-slate-200 overflow-hidden shadow-xl">
        <div className="p-5 bg-slate-50 border-b-2 border-slate-300 flex justify-between items-center">
          <h4 className="font-black text-black text-lg">বিস্তারিত তালিকা</h4>
          <span className="text-[13px] font-black px-4 py-2 bg-white rounded-full border-2 border-slate-300 text-slate-900 shadow-sm">মোট: {data.length} টি আইটেম</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-200/50 border-b-2 border-slate-200">
                <th className="px-6 py-4 text-[13px] font-black text-black uppercase">তারিখ</th>
                <th className="px-6 py-4 text-[13px] font-black text-black uppercase">ক্যাটাগরি</th>
                <th className="px-6 py-4 text-[13px] font-black text-black uppercase">আইটেম</th>
                <th className="px-6 py-4 text-[13px] font-black text-black uppercase text-right">টাকা</th>
                <th className="px-6 py-4 text-center">মুছুন</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-slate-100">
              {data.map(item => (
                <tr key={item.id} className="hover:bg-slate-100 transition-colors group">
                  <td className="px-6 py-5 text-[15px] font-black text-slate-800">{new Date(item.date).toLocaleDateString('bn-BD')}</td>
                  <td className="px-6 py-5">
                    <span className="text-[11px] font-black px-3 py-1 bg-slate-200 rounded-lg text-black border border-slate-300">{item.category}</span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="font-black text-black text-[16px]">{item.item}</div>
                    <div className="text-[12px] text-slate-700 font-black">{item.quantity} {item.unit} x ৳{item.unitPrice}</div>
                  </td>
                  <td className="px-6 py-5 text-right font-black text-black text-xl">৳ {item.total.toLocaleString('bn-BD')}</td>
                  <td className="px-6 py-5 text-center">
                    <button onClick={() => removeItem(item.id)} className="text-rose-500 group-hover:text-rose-700 p-3 hover:bg-rose-100 rounded-2xl transition-all"><Trash2 size={24}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.length === 0 && (
            <div className="p-20 text-center">
              <ShoppingCart size={48} className="text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500 font-black text-lg italic">কোনো খরচ পাওয়া যায়নি!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpenseModule;

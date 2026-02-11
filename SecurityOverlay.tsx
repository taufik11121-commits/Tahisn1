
import React, { useState, useEffect } from 'react';
import { Lock, ShieldCheck, Delete } from 'lucide-react';

interface SecurityOverlayProps {
  onAuthenticated: () => void;
}

const SecurityOverlay: React.FC<SecurityOverlayProps> = ({ onAuthenticated }) => {
  const [pin, setPin] = useState('');
  const [storedPin, setStoredPin] = useState<string | null>(null);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [setupStep, setSetupStep] = useState(1);
  const [tempPin, setTempPin] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const savedPin = localStorage.getItem('bh_security_pin');
    if (!savedPin) {
      setIsSettingUp(true);
    } else {
      setStoredPin(savedPin);
    }
  }, []);

  const handleKeyClick = (key: string) => {
    setError('');
    if (pin.length < 4) {
      const newPin = pin + key;
      setPin(newPin);
      
      if (newPin.length === 4) {
        setTimeout(() => {
          if (isSettingUp) {
            if (setupStep === 1) {
              setTempPin(newPin);
              setPin('');
              setSetupStep(2);
            } else {
              if (newPin === tempPin) {
                localStorage.setItem('bh_security_pin', newPin);
                onAuthenticated();
              } else {
                setError('পিন মেলেনি! আবার চেষ্টা করুন।');
                setPin('');
                setSetupStep(1);
              }
            }
          } else {
            if (newPin === storedPin) {
              onAuthenticated();
            } else {
              setError('ভুল পিন! আবার চেষ্টা করুন।');
              setPin('');
            }
          }
        }, 200);
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
  };

  return (
    <div className="fixed inset-0 z-[100] bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-950 flex flex-col items-center justify-center text-white px-6">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-emerald-500/20 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 bg-teal-500/20 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-sm flex flex-col items-center animate-in fade-in zoom-in duration-700">
        {/* Header Section */}
        <div className="mb-12 text-center">
          <div className="w-20 h-20 bg-white/10 backdrop-blur-md rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-2xl border border-white/20 animate-pulse">
            <Lock size={40} className="text-white drop-shadow-lg" />
          </div>
          <h1 className="text-4xl font-black mb-3 tracking-tighter drop-shadow-md">ব্যক্তিগত হিসাব</h1>
          <p className="text-emerald-100/70 font-bold text-lg">
            {isSettingUp 
              ? (setupStep === 1 ? 'নতুন পিন সেট করুন' : 'পিনটি নিশ্চিত করুন')
              : 'সিকিউরিটি পিন দিন'}
          </p>
        </div>

        {/* PIN Indicators */}
        <div className="flex gap-6 mb-12">
          {[0, 1, 2, 3].map((i) => (
            <div 
              key={i} 
              className={`w-4 h-4 rounded-full border-2 border-white/30 transition-all duration-300 shadow-lg ${
                pin.length > i 
                ? 'bg-white scale-150 border-white shadow-white/40' 
                : 'bg-transparent'
              }`} 
            />
          ))}
        </div>

        {error && (
          <div className="mb-8 animate-bounce">
            <p className="text-rose-100 font-black bg-rose-600/40 px-6 py-2 rounded-full border border-rose-400/30 backdrop-blur-sm text-sm shadow-lg">
              {error}
            </p>
          </div>
        )}

        {/* Numeric Keypad Grid */}
        <div className="grid grid-cols-3 gap-x-10 gap-y-6 w-full px-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleKeyClick(num)}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/5 hover:bg-white/15 active:bg-white/20 text-3xl font-black flex items-center justify-center transition-all active:scale-90 border border-white/10 shadow-xl backdrop-blur-md"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            onClick={() => handleKeyClick('0')}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-white/5 hover:bg-white/15 active:bg-white/20 text-3xl font-black flex items-center justify-center transition-all active:scale-90 border border-white/10 shadow-xl backdrop-blur-md"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center text-white/40 hover:text-white transition-all active:scale-75"
          >
            <Delete size={36} />
          </button>
        </div>

        {/* Bottom Safety Info */}
        <div className="mt-16 flex items-center gap-2 text-emerald-100/50 text-xs font-black uppercase tracking-widest bg-black/10 px-6 py-3 rounded-full border border-white/5 backdrop-blur-sm">
          <ShieldCheck size={16} className="text-emerald-400" />
          আপনার সব ডেটা অফলাইনে সুরক্ষিত
        </div>
      </div>
    </div>
  );
};

export default SecurityOverlay;

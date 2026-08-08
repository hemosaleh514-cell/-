import React, { useState, useEffect } from "react";
import { Input } from "./Input";

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

const toEnglishDigits = (str: string) => {
  if (!str) return "";
  const arabicNumbers = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return str.replace(/[٠-٩]/g, w => arabicNumbers.indexOf(w).toString()).replace(/[^\d]/g, '');
};

export function HijriDateInput({ label, value, onChange, error }: Props) {
  const [year, setYear] = useState("");
  const [month, setMonth] = useState("");
  const [day, setDay] = useState("");

  useEffect(() => {
    if (value) {
      const parts = value.split(/[-/]/);
      if (parts.length === 3) {
        setYear(parts[0]);
        setMonth(parts[1]);
        setDay(parts[2]);
      }
    } else {
      setYear("");
      setMonth("");
      setDay("");
    }
  }, [value]);

  const handleChange = (y: string, m: string, d: string) => {
    const ey = toEnglishDigits(y);
    const em = toEnglishDigits(m);
    const ed = toEnglishDigits(d);
    
    setYear(ey);
    setMonth(em);
    setDay(ed);
    
    if (ey || em || ed) {
      onChange(`${ey}-${em}-${ed}`);
    } else {
      onChange("");
    }
  };

  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="flex gap-2" dir="rtl">
        <div className="flex-1">
          <Input 
            placeholder="اليوم (02)" 
            type="text" 
            inputMode="numeric"
            value={day} 
            onChange={(e) => handleChange(year, month, e.target.value)}
            className="text-center"
          />
        </div>
        <div className="flex-1">
          <Input 
            placeholder="الشهر (09)" 
            type="text" 
            inputMode="numeric"
            value={month} 
            onChange={(e) => handleChange(year, e.target.value, day)}
            className="text-center"
          />
        </div>
        <div className="flex-1">
          <Input 
            placeholder="السنة (1445)" 
            type="text" 
            inputMode="numeric"
            value={year} 
            onChange={(e) => handleChange(e.target.value, month, day)} 
            className="text-center"
          />
        </div>
      </div>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
  );
}

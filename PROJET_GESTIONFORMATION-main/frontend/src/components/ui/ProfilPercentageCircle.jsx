import React from "react";
import Circle from 'react-circle';

export default function ProfilPercentageCircle({ profil, value, total }) {
  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
  const safeProfil = String(profil || "Profil");
  const safeValue = Number(value) || 0;

  return (
    <div className="text-center">
      <Circle
        progress={percentage}
        size={120}
        lineWidth={12}
        progressColor="#2563eb"
        textColor="#0f172a"
        bgColor="#e5e7eb"
        showPercentage={true}
        textStyle={{ fontSize: '18px', fontWeight: 'bold' }}
      />
      <div className="text-center mt-2 text-sm font-medium text-slate-700">
        {safeProfil}
      </div>
      <div className="text-center text-xs text-slate-500">
        {safeValue} participants
      </div>
    </div>
  );
}
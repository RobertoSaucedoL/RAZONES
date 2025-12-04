import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';

// --- ICONS ---
const Icons = {
  TrendingUp: (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>,
  AlertTriangle: (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>,
  Activity: (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>,
  Briefcase: (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><rect x="2" y="7" width="20" height="14" rx="2" ry="2"></rect><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path></svg>,
  ChevronUp: (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polyline points="18 15 12 9 6 15"></polyline></svg>,
  Edit2: (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>,
  DollarSign: (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>,
  Info: (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>,
  X: (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>,
  ArrowDown: (props) => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>,
};

// --- DATA & LIBRARY ---
const initialFinancialData = {
  activoCirculante: 16250326.22,
  pasivoCirculante: 13283580.02,
  inventarios: 2473736.53,
  activoTotal: 13830676.89,
  totalDeudas: 10134518.47,
  ventasNetasCredito: 35056638.42,
  promedioCtasCobrar: 11258138.00,
  ingresoNeto: -50763.08,
  activosTotalesFinales: 13830676.89,
  patrimonioNeto: 3696158.41,
  inversionInicial: 3000000.00
};

const financialLibrary = {
  liquidezGeneral: {
    description: "Mide la capacidad de la empresa para cubrir sus deudas a corto plazo usando TODOS sus activos circulantes (Caja + Bancos + Inventarios + Cuentas por Cobrar).",
    formula: "Activo Circulante / Pasivo Circulante",
    ranges: [
      { max: 1.0, label: "Crítico", color: "text-red-600", bg: "bg-red-100", advice: "Los activos no alcanzan a cubrir las deudas inmediatas." },
      { max: 1.5, label: "Ajustado", color: "text-amber-500", bg: "bg-amber-100", advice: "Se cubren deudas, pero con poco margen de maniobra." },
      { max: 99, label: "Saludable", color: "text-emerald-600", bg: "bg-emerald-100", advice: "Existe buena capacidad de pago a corto plazo." }
    ]
  },
  liquidez: { // Prueba Acida
    description: "Es más estricta que la liquidez general. Mide si se pueden pagar deudas SIN VENDER los inventarios.",
    formula: "(Activo Circulante - Inventarios) / Pasivo Circulante",
    ranges: [
      { max: 1.0, label: "Crítico", color: "text-red-600", bg: "bg-red-100", advice: "Alta dependencia de vender inventario para pagar deudas." },
      { max: 1.5, label: "Aceptable", color: "text-amber-500", bg: "bg-amber-100", advice: "Operación viable, vigilar flujo de efectivo." },
      { max: 99, label: "Sólido", color: "text-emerald-600", bg: "bg-emerald-100", advice: "Excelente liquidez inmediata." }
    ]
  },
  diasCartera: {
    description: "Tiempo promedio que tarda la empresa en cobrar sus ventas a crédito.",
    formula: "365 / (Ventas Crédito / Prom. Ctas por Cobrar)",
    ranges: [
      { max: 60, label: "Óptimo", color: "text-emerald-600", bg: "bg-emerald-100", advice: "Excelente gestión de cobranza." },
      { max: 90, label: "Regular", color: "text-amber-500", bg: "bg-amber-100", advice: "El ciclo de cobro se está alargando." },
      { max: 999, label: "Crítico", color: "text-red-600", bg: "bg-red-100", advice: "Requiere acción inmediata." }
    ]
  },
  endeudamiento: {
    description: "Porcentaje de los activos totales que han sido financiados por acreedores (deuda).",
    formula: "Total Deuda / Activo Total",
    ranges: [
      { max: 0.40, label: "Bajo", color: "text-emerald-600", bg: "bg-emerald-100", advice: "Poca dependencia de bancos, muy conservador." },
      { max: 0.60, label: "Saludable", color: "text-blue-600", bg: "bg-blue-100", advice: "Estructura de capital equilibrada." },
      { max: 99, label: "Alto Riesgo", color: "text-red-600", bg: "bg-red-100", advice: "La empresa pertenece mayormente a los acreedores." }
    ]
  },
  solvencia: {
    description: "Indica cuántos pesos de activo tiene la empresa por cada peso de deuda. Mide la garantía frente a acreedores.",
    formula: "Activo Total / Total Deudas",
    ranges: [
      { max: 1.0, label: "Crítico", color: "text-red-600", bg: "bg-red-100", advice: "Los activos apenas cubren las deudas." },
      { max: 1.5, label: "Aceptable", color: "text-amber-500", bg: "bg-amber-100", advice: "Cobertura razonable, fortalecer patrimonio." },
      { max: 99, label: "Sólido", color: "text-emerald-600", bg: "bg-emerald-100", advice: "Excelente respaldo de activos." }
    ]
  },
  roa: {
    description: "Rentabilidad sobre Activos. Indica qué tan eficiente es la gerencia usando los activos para generar ganancias.",
    formula: "Ingreso Neto / Activo Total",
    ranges: [
      { max: 0, label: "Pérdidas", color: "text-red-600", bg: "bg-red-100", advice: "Destrucción de valor. Revisar urgentemente costos." },
      { max: 0.05, label: "Bajo", color: "text-amber-500", bg: "bg-amber-100", advice: "Rentabilidad positiva pero baja." },
      { max: 99, label: "Excelente", color: "text-emerald-600", bg: "bg-emerald-100", advice: "Máquina eficiente de generar utilidades." }
    ]
  },
  roe: {
    description: "Rentabilidad sobre Patrimonio (ROE). Mide el rendimiento que obtienen los accionistas sobre su inversión.",
    formula: "Ingreso Neto / Patrimonio Neto",
    ranges: [
      { max: 0, label: "Pérdidas", color: "text-red-600", bg: "bg-red-100", advice: "El capital de los accionistas está disminuyendo." },
      { max: 0.10, label: "Bajo", color: "text-amber-500", bg: "bg-amber-100", advice: "Rendimiento inferior al costo de oportunidad." },
      { max: 99, label: "Atractivo", color: "text-emerald-600", bg: "bg-emerald-100", advice: "Excelente retorno para los socios." }
    ]
  }
};

// --- UTILS ---
const formatCurrency = (value) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(value);
const formatPercent = (value) => new Intl.NumberFormat('es-MX', { style: 'percent', minimumFractionDigits: 2 }).format(value);
const formatNumber = (value) => new Intl.NumberFormat('es-MX', { maximumFractionDigits: 2 }).format(value);

// Compact formatting for executive view (Millions/Thousands)
const formatCompactCurrency = (num) => {
  if (Math.abs(num) >= 1000000) {
    return '$ ' + (num / 1000000).toFixed(1) + ' M';
  } else if (Math.abs(num) >= 1000) {
    return '$ ' + (num / 1000).toFixed(0) + ' K';
  }
  return formatCurrency(num);
};

// --- COMPONENTS ---

const CurrencyInput = ({ value, onChange, placeholder }) => {
  const [isFocused, setIsFocused] = useState(false);
  const [displayValue, setDisplayValue] = useState('');

  const formatDisplay = (val) => {
    if (val === '' || val === null || isNaN(val)) return '';
    return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(val);
  };

  useEffect(() => {
    if (!isFocused) {
      setDisplayValue(formatDisplay(value));
    }
  }, [value, isFocused]);

  const handleFocus = () => {
    setIsFocused(true);
    setDisplayValue(Math.round(value).toString());
  };

  const handleChange = (e) => {
    const rawValue = e.target.value.replace(/,/g, '');
    if (/^-?\d*$/.test(rawValue)) {
      setDisplayValue(rawValue);
      const numberValue = parseFloat(rawValue);
      if (!isNaN(numberValue)) {
        onChange(numberValue);
      } else if (rawValue === '' || rawValue === '-') {
        onChange(0);
      }
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  return (
    <div className="relative">
      <span className="absolute left-3 top-2.5 text-gray-400 font-bold text-xs">$</span>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        className="w-full pl-6 pr-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent transition-all font-semibold text-primary"
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        placeholder={placeholder}
      />
    </div>
  );
};

function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm safe-top-padding">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex justify-center items-center h-16">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-white p-2 rounded-lg">
              <Icons.Activity size={20} />
            </div>
            <div className="leading-tight">
              <h1 className="text-lg font-bold text-primary tracking-tight">PORTA CFO</h1>
              <p className="text-[9px] text-secondary font-bold uppercase tracking-wider">Mobile Edition</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function ScoreBreakdownModal({ isOpen, onClose, breakdown, totalScore }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-primary p-4 flex justify-between items-center">
          <h3 className="text-white font-bold">Desglose del Puntaje</h3>
          <button onClick={onClose} className="text-white/70 hover:text-white"><Icons.X size={20}/></button>
        </div>
        <div className="p-6">
          <div className="text-center mb-6">
            <span className="text-5xl font-bold text-primary">{totalScore}</span>
            <span className="text-gray-400 text-sm">/100</span>
          </div>
          <div className="space-y-3">
            {breakdown.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-sm border-b border-gray-100 pb-2">
                <span className="text-gray-600">{item.reason}</span>
                <span className={`font-bold ${item.points >= 14 ? 'text-emerald-600' : item.points > 0 ? 'text-amber-500' : 'text-red-500'}`}>
                  {item.points} pts
                </span>
              </div>
            ))}
          </div>
          <button onClick={onClose} className="w-full mt-6 bg-gray-100 text-gray-600 py-3 rounded-xl font-bold text-sm">
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}

// Visual Story with Integrated Diagnosis
function IntegratedDiagnosis({ ratios, data }) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  // Scoring Logic
  const calculateScore = () => {
    let score = 0;
    let details = [];

    // 1. Liquidez General
    if (ratios.liquidez.indice >= 1.5) { score += 15; details.push({ points: 15, reason: "Liquidez General Óptima" }); }
    else if (ratios.liquidez.indice >= 1.2) { score += 8; details.push({ points: 8, reason: "Liquidez General Regular" }); }
    else { details.push({ points: 0, reason: "Liquidez General Baja" }); }

    // 2. Prueba Ácida
    if (ratios.liquidez.pruebaAcida >= 1.2) { score += 15; details.push({ points: 15, reason: "Prueba Ácida Sólida" }); }
    else if (ratios.liquidez.pruebaAcida >= 1.0) { score += 8; details.push({ points: 8, reason: "Prueba Ácida Aceptable" }); }
    else { details.push({ points: 0, reason: "Prueba Ácida Crítica" }); }

    // 3. Endeudamiento
    if (ratios.endeudamiento.ratio <= 0.60) { score += 14; details.push({ points: 14, reason: "Deuda Sana" }); }
    else if (ratios.endeudamiento.ratio <= 0.75) { score += 7; details.push({ points: 7, reason: "Deuda Elevada" }); }
    else { details.push({ points: 0, reason: "Sobreendeudamiento" }); }

    // 4. Solvencia
    if (ratios.endeudamiento.solvencia > 1.5) { score += 14; details.push({ points: 14, reason: "Solvencia Sólida" }); }
    else if (ratios.endeudamiento.solvencia >= 1.0) { score += 7; details.push({ points: 7, reason: "Solvencia Ajustada" }); }
    else { details.push({ points: 0, reason: "Insolvencia" }); }

    // 5. Días Cartera
    if (ratios.eficiencia.diasCartera <= 60) { score += 14; details.push({ points: 14, reason: "Cobranza Rápida" }); }
    else if (ratios.eficiencia.diasCartera <= 90) { score += 7; details.push({ points: 7, reason: "Cobranza Lenta" }); }
    else { details.push({ points: 0, reason: "Cobranza Crítica" }); }

    // 6. ROA
    if (ratios.rentabilidad.roa > 0.05) { score += 14; details.push({ points: 14, reason: "ROA Sólido" }); }
    else if (ratios.rentabilidad.roa > 0) { score += 7; details.push({ points: 7, reason: "ROA Positivo" }); }
    else { details.push({ points: 0, reason: "ROA Negativo" }); }

    // 7. ROE
    if (ratios.rentabilidad.roe > 0.15) { score += 14; details.push({ points: 14, reason: "ROE Excelente" }); }
    else if (ratios.rentabilidad.roe > 0) { score += 7; details.push({ points: 7, reason: "ROE Positivo" }); }
    else { details.push({ points: 0, reason: "ROE Negativo" }); }

    return { total: score, breakdown: details };
  };

  const { total, breakdown } = calculateScore();

  // Color logic
  let colorClass = total < 50 ? 'text-red-500' : total < 75 ? 'text-amber-500' : 'text-emerald-500';
  let barColor = total < 50 ? 'bg-red-500' : total < 75 ? 'bg-amber-500' : 'bg-emerald-500';
  let statusText = total < 50 ? 'Requiere Ajustes' : total < 75 ? 'Atención' : 'Saludable';

  // Story Logic
  const isSlowCollection = ratios.eficiencia.diasCartera > 90;
  const capitalTrapped = data.promedioCtasCobrar; 
  const isHighDebt = ratios.endeudamiento.ratio > 0.60;
  const isNegativeROA = ratios.rentabilidad.roa < 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-6 overflow-hidden">
      {/* INTEGRATED HEALTH HEADER (The Thermometer) */}
      <div className="bg-gray-50 border-b border-gray-100 p-4">
        <div className="flex justify-between items-center">
           <div>
             <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Diagnóstico de Salud</h2>
             <div className={`text-xl font-bold ${colorClass}`}>{statusText}</div>
           </div>
           <button 
            onClick={() => setShowBreakdown(true)}
            className="px-3 py-1 bg-white border border-gray-200 rounded-full text-xs font-bold text-gray-600 shadow-sm"
           >
             Puntaje: {total}/100
           </button>
        </div>
        {/* Simple Thermometer Bar */}
        <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className={`h-full ${barColor} transition-all duration-1000`} style={{ width: `${total}%` }}></div>
        </div>
      </div>

      <ScoreBreakdownModal isOpen={showBreakdown} onClose={() => setShowBreakdown(false)} breakdown={breakdown} totalScore={total} />

      {/* THE STORY CONTENT */}
      <div className="p-6">
        <h3 className="text-sm font-bold text-primary uppercase tracking-wider mb-6 flex items-center gap-2">
          <Icons.TrendingUp className="text-accent" size={18} />
          Historia Financiera
        </h3>
        
        <div className="relative">
          {/* Vertical Line */}
          <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-gray-100"></div>

          {/* Step 1: Collection */}
          <div className="relative pl-12 pb-8">
            <div className={`absolute left-0 w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 bg-white ${isSlowCollection ? 'border-red-500 text-red-500' : 'border-emerald-500 text-emerald-500'}`}>
              1
            </div>
            <div className={`${isSlowCollection ? 'bg-red-50' : 'bg-gray-50'} p-3 rounded-lg border ${isSlowCollection ? 'border-red-100' : 'border-gray-100'}`}>
              <h4 className={`text-xs font-bold uppercase ${isSlowCollection ? 'text-red-600' : 'text-gray-600'}`}>
                {isSlowCollection ? 'Cobranza Lenta' : 'Cobranza Eficiente'}
              </h4>
              <p className="text-sm font-bold text-primary mt-1">{Math.round(ratios.eficiencia.diasCartera)} días promedio de cobro</p>
            </div>
            <div className="absolute left-3.5 bottom-0 text-gray-300"><Icons.ArrowDown size={16} /></div>
          </div>

          {/* Step 2: Trapped Capital */}
          <div className="relative pl-12 pb-8">
            <div className="absolute left-0 w-8 h-8 rounded-full bg-white border-2 border-amber-500 text-amber-500 flex items-center justify-center z-10">
              2
            </div>
            <div className="bg-amber-50 p-3 rounded-lg border border-amber-100">
              <h4 className="text-xs font-bold text-amber-600 uppercase">Capital Inmovilizado</h4>
              <p className="text-sm font-bold text-primary mt-1">{formatCompactCurrency(capitalTrapped)} detenidos</p>
              <p className="text-xs text-amber-700 mt-1 opacity-80">Dinero que no está en caja hoy.</p>
            </div>
            <div className="absolute left-3.5 bottom-0 text-gray-300"><Icons.ArrowDown size={16} /></div>
          </div>

          {/* Step 3: Debt */}
          <div className="relative pl-12 pb-8">
            <div className={`absolute left-0 w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 bg-white ${isHighDebt ? 'border-red-500 text-red-500' : 'border-blue-500 text-blue-500'}`}>
              3
            </div>
            <div className={`${isHighDebt ? 'bg-red-50' : 'bg-blue-50'} p-3 rounded-lg border ${isHighDebt ? 'border-red-100' : 'border-blue-100'}`}>
              <h4 className={`text-xs font-bold uppercase ${isHighDebt ? 'text-red-600' : 'text-blue-600'}`}>
                {isHighDebt ? 'Necesidad de Deuda' : 'Deuda Controlada'}
              </h4>
              <p className="text-sm font-bold text-primary mt-1">
                Se financia el {formatPercent(ratios.endeudamiento.ratio)} del activo
              </p>
              {/* Explanation of calculation */}
              <p className="text-[10px] text-gray-500 mt-1 bg-white/50 p-1 rounded">
                Cálculo: Deuda Total ({formatCompactCurrency(data.totalDeudas)}) / Activo Total ({formatCompactCurrency(data.activoTotal)})
              </p>
              {isHighDebt && <p className="text-xs text-red-600 mt-1 opacity-80">Se requiere deuda para cubrir el hueco de efectivo.</p>}
            </div>
            <div className="absolute left-3.5 bottom-0 text-gray-300"><Icons.ArrowDown size={16} /></div>
          </div>

          {/* Step 4: Result */}
          <div className="relative pl-12">
             <div className={`absolute left-0 w-8 h-8 rounded-full flex items-center justify-center border-2 z-10 bg-white ${isNegativeROA ? 'border-red-500 text-red-500' : 'border-emerald-500 text-emerald-500'}`}>
              4
            </div>
            <div className={`${isNegativeROA ? 'bg-red-50' : 'bg-emerald-50'} p-3 rounded-lg border ${isNegativeROA ? 'border-red-100' : 'border-emerald-100'}`}>
              <h4 className={`text-xs font-bold uppercase ${isNegativeROA ? 'text-red-600' : 'text-emerald-600'}`}>
                Resultado Final
              </h4>
              <p className="text-sm font-bold text-primary mt-1">
                Rentabilidad (ROA): {formatPercent(ratios.rentabilidad.roa)}
              </p>
              {isNegativeROA && <p className="text-xs text-red-600 mt-1 opacity-80">Los intereses y costos operativos reducen la utilidad.</p>}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function SmartMetricCard({ 
  title, 
  value, 
  suffix = undefined, 
  status, 
  inputs,
  libraryKey,
  data,
  setData
}) {
  const [isOpen, setIsOpen] = useState(false);
  
  const lib = financialLibrary[libraryKey];
  const numericValue = parseFloat(value.toString().replace(/[^0-9.-]+/g,""));
  const rangeInfo = lib.ranges.find(r => numericValue <= r.max) || lib.ranges[lib.ranges.length - 1];

  const statusColors = {
    'saludable': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'aceptable': 'bg-amber-100 text-amber-700 border-amber-200',
    'critico': 'bg-red-100 text-red-700 border-red-200'
  };

  const currentStatusColor = statusColors[status] || statusColors['aceptable'];

  return (
    <div className={`bg-white rounded-xl border transition-all duration-300 overflow-hidden ${isOpen ? 'shadow-lg border-accent ring-1 ring-accent' : 'shadow-sm border-gray-100 hover:border-gray-300'}`}>
      
      {/* CARD HEADER */}
      <div 
        className="p-5 cursor-pointer select-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${currentStatusColor}`}>
              <Icons.Activity size={20} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{title}</p>
              <div className="flex items-baseline gap-1 mt-0.5">
                <span className="text-2xl font-bold text-primary">{value}</span>
                {suffix && <span className="text-sm font-medium text-gray-400">{suffix}</span>}
              </div>
            </div>
          </div>
          
          <div className="text-gray-400">
            {isOpen ? <Icons.ChevronUp size={20} /> : <Icons.Edit2 size={16} />}
          </div>
        </div>
        
        {/* Visual Bar */}
        {!isOpen && (
          <div className="mt-3 flex items-center gap-2">
            <div className="h-1.5 flex-1 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${status === 'critico' ? 'bg-red-500' : status === 'saludable' ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                style={{ width: '100%' }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* EXPANDED CONTENT */}
      {isOpen && (
        <div className="bg-gray-50 border-t border-gray-100 animate-fade-in">
          
          <div className="p-5 pb-2">
            <div className={`text-sm p-3 rounded-lg mb-4 border ${rangeInfo.bg} ${rangeInfo.color} border-current border-opacity-20`}>
              <strong>{rangeInfo.label}</strong>
              <p className="mt-1 opacity-90">{rangeInfo.advice}</p>
            </div>
            <p className="text-xs text-gray-500 mb-2 font-mono bg-white p-2 rounded border border-gray-200 inline-block">
              Fórmula: {lib.formula}
            </p>
          </div>

          <div className="px-5 pb-5">
            <h4 className="text-xs font-bold text-gray-400 uppercase mb-3">Editar Variables</h4>
            <div className="grid gap-3">
              {inputs.map((input, idx) => (
                <div key={idx} className="flex flex-col">
                  <div className="flex justify-between items-center mb-1">
                     <label className="text-xs font-semibold text-gray-600">{input.label}</label>
                  </div>
                  <CurrencyInput 
                    value={data[input.key]}
                    onChange={(val) => setData({ ...data, [input.key]: val })}
                    placeholder="0"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Simulator({ data, ratios }) {
  const [targetDays, setTargetDays] = useState(75);
  
  const currentDays = ratios.eficiencia.diasCartera;
  const dailySales = data.ventasNetasCredito / 365;
  const cashReleased = (currentDays - targetDays) * dailySales;
  const interestRate = 0.12; 
  const interestSaved = Math.max(0, cashReleased * interestRate);

  return (
    <div className="animate-fade-in mt-6">
      <div className="bg-primary rounded-2xl p-6 text-white mb-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10"><Icons.Briefcase size={100} /></div>
        <h2 className="text-xl font-bold mb-1 relative z-10">Simulador de Caja</h2>
        <p className="text-blue-200 text-xs mb-6 relative z-10 max-w-[80%]">
          ¿Cuánto dinero se liberaría si se cobra más rápido?
        </p>

        <div className="relative z-10">
          <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-blue-300 mb-2">
            <span>Meta Días Cartera</span>
            <span>{targetDays} días</span>
          </div>
          <input 
            type="range" 
            min="30" 
            max="120" 
            value={targetDays} 
            onChange={(e) => setTargetDays(Number(e.target.value))}
            className="w-full h-2 bg-blue-900 rounded-lg appearance-none cursor-pointer accent-accent"
          />
          <div className="flex justify-between text-[10px] text-blue-400 mt-2">
            <span>Agresivo (30d)</span>
            <span>Actual ({Math.round(currentDays)}d)</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {/* Efectivo Liberado */}
        <div className="bg-white p-5 rounded-xl border border-emerald-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-100 text-emerald-600 p-3 rounded-full">
              <Icons.DollarSign size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">Efectivo Liberado</p>
              <p className="text-2xl font-bold text-emerald-600">{formatCompactCurrency(Math.max(0, cashReleased))}</p>
              <p className="text-[10px] text-gray-400">Capital disponible para reinvertir</p>
            </div>
          </div>
          {/* Explanation Box */}
          <div className="mt-3 p-2 bg-gray-50 rounded border border-gray-100">
            <p className="text-[10px] text-gray-500">
              <span className="font-bold">Cálculo:</span> ({Math.round(currentDays)} - {targetDays}) días ahorrados × {formatCompactCurrency(dailySales)} (Venta Diaria)
            </p>
          </div>
        </div>

        {/* Ahorro Intereses */}
        <div className="bg-white p-5 rounded-xl border border-amber-100 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-amber-100 text-amber-600 p-3 rounded-full">
              <Icons.TrendingUp size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">Ahorro Anual Intereses</p>
              <p className="text-2xl font-bold text-amber-600">{formatCompactCurrency(interestSaved)}</p>
              <p className="text-[10px] text-gray-400">Estimado al 12% anual</p>
            </div>
          </div>
          {/* Explanation Box */}
          <div className="mt-3 p-2 bg-gray-50 rounded border border-gray-100">
             <p className="text-[10px] text-gray-500">
              <span className="font-bold">Cálculo:</span> {formatCompactCurrency(Math.max(0, cashReleased))} (Liberado) × 12% (Tasa Anual)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MonitorView({ data, setData, ratios }) {
  return (
    <div className="animate-fade-in space-y-4">
      
      {/* 1. Indicators Grid (First, per request) */}
      <h3 className="text-sm font-bold text-primary px-1 uppercase tracking-wider mb-2">Indicadores Clave</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
        
        {/* Cards */}
        <SmartMetricCard 
          title="Índice de Liquidez"
          value={formatNumber(ratios.liquidez.indice)}
          status={ratios.liquidez.indice < 1.0 ? 'critico' : ratios.liquidez.indice < 1.5 ? 'aceptable' : 'saludable'}
          libraryKey="liquidezGeneral"
          data={data}
          setData={setData}
          inputs={[
            { label: 'Activo Circulante', key: 'activoCirculante' },
            { label: 'Pasivo Circulante', key: 'pasivoCirculante' }
          ]}
        />

        <SmartMetricCard 
          title="Prueba Ácida"
          value={formatNumber(ratios.liquidez.pruebaAcida)}
          status={ratios.liquidez.pruebaAcida < 1.0 ? 'critico' : 'saludable'}
          libraryKey="liquidez"
          data={data}
          setData={setData}
          inputs={[
            { label: 'Activo Circulante', key: 'activoCirculante' },
            { label: 'Inventarios', key: 'inventarios' },
            { label: 'Pasivo Circulante', key: 'pasivoCirculante' }
          ]}
        />

        <SmartMetricCard 
          title="Días Cartera"
          value={Math.round(ratios.eficiencia.diasCartera)}
          suffix="días"
          status={ratios.eficiencia.diasCartera > 90 ? 'critico' : ratios.eficiencia.diasCartera > 60 ? 'aceptable' : 'saludable'}
          libraryKey="diasCartera"
          data={data}
          setData={setData}
          inputs={[
            { label: 'Ventas a Crédito', key: 'ventasNetasCredito' },
            { label: 'Promedio CxC', key: 'promedioCtasCobrar' }
          ]}
        />

        <SmartMetricCard 
          title="Solvencia Global"
          value={formatNumber(ratios.endeudamiento.solvencia)}
          status={ratios.endeudamiento.solvencia < 1.0 ? 'critico' : ratios.endeudamiento.solvencia < 1.5 ? 'aceptable' : 'saludable'}
          libraryKey="solvencia"
          data={data}
          setData={setData}
          inputs={[
            { label: 'Activo Total', key: 'activoTotal' },
            { label: 'Total Deuda', key: 'totalDeudas' }
          ]}
        />

        <SmartMetricCard 
          title="Nivel Endeudamiento (%)"
          value={formatPercent(ratios.endeudamiento.ratio)}
          status={ratios.endeudamiento.ratio > 0.75 ? 'critico' : ratios.endeudamiento.ratio > 0.60 ? 'aceptable' : 'saludable'}
          libraryKey="endeudamiento"
          data={data}
          setData={setData}
          inputs={[
            { label: 'Total Deuda', key: 'totalDeudas' },
            { label: 'Activo Total', key: 'activoTotal' }
          ]}
        />

        <SmartMetricCard 
          title="Rentabilidad (ROA)"
          value={formatPercent(ratios.rentabilidad.roa)}
          status={ratios.rentabilidad.roa < 0 ? 'critico' : 'aceptable'}
          libraryKey="roa"
          data={data}
          setData={setData}
          inputs={[
            { label: 'Ingreso Neto', key: 'ingresoNeto' },
            { label: 'Activos Totales', key: 'activosTotalesFinales' }
          ]}
        />
        
        <SmartMetricCard 
          title="Retorno Accionistas (ROE)"
          value={formatPercent(ratios.rentabilidad.roe)}
          status={ratios.rentabilidad.roe < 0 ? 'critico' : ratios.rentabilidad.roe < 0.10 ? 'aceptable' : 'saludable'}
          libraryKey="roe"
          data={data}
          setData={setData}
          inputs={[
            { label: 'Ingreso Neto', key: 'ingresoNeto' },
            { label: 'Patrimonio Neto', key: 'patrimonioNeto' }
          ]}
        />
      </div>

      {/* 2. Integrated Diagnosis (Health + Story) - AT THE END */}
      <IntegratedDiagnosis ratios={ratios} data={data} />

      {/* 3. Simulator (Tool at the end) */}
      <Simulator data={data} ratios={ratios} />

    </div>
  );
}

function App() {
  const [data, setData] = useState(initialFinancialData);

  const ratios = useMemo(() => {
    return {
      liquidez: { 
        indice: data.activoCirculante / data.pasivoCirculante, 
        pruebaAcida: (data.activoCirculante - data.inventarios) / data.pasivoCirculante 
      },
      endeudamiento: { 
        ratio: data.totalDeudas / data.activoTotal,
        solvencia: data.activoTotal / data.totalDeudas
      },
      eficiencia: { 
        diasCartera: 365 / (data.ventasNetasCredito / data.promedioCtasCobrar) 
      },
      rentabilidad: { 
        roa: data.ingresoNeto / data.activosTotalesFinales,
        roe: data.ingresoNeto / data.patrimonioNeto
      }
    };
  }, [data]);

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-primary selection:bg-accent selection:text-white pb-10">
      <Header />
      <main className="max-w-4xl mx-auto px-4 mt-6">
        <MonitorView data={data} setData={setData} ratios={ratios} />
      </main>
    </div>
  );
}

const root = createRoot(document.getElementById('root'));
root.render(<App />);
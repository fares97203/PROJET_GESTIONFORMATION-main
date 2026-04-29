import React, { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
  LineChart, Line
} from "recharts";
import { GraduationCap, Users, UserCheck, Building2, TrendingUp, Calendar, BarChart3 } from "lucide-react";
import {
  getFormations, getFormateurs, getParticipants,
  getStatParDomaine, getStatParAnnee
} from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";

// Palette de couleurs pour les structures
const STRUCTURE_COLORS = [
  "#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", 
  "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#84cc16",
  "#06b6d4", "#a855f7", "#eab308", "#22c55e", "#ef4444",
  "#d946ef", "#0ea5e9", "#f43f5e", "#84cc16", "#06b6d4"
];

// Palette de couleurs pour les domaines (chaque domaine a sa couleur unique)
const DOMAINE_COLORS = {
  "Informatique": "#3b82f6",
  "Marketing": "#10b981",
  "Finance": "#f59e0b",
  "RH": "#ef4444",
  "Commercial": "#8b5cf6",
  "Production": "#ec4899",
  "Logistique": "#14b8a6",
  "Juridique": "#f97316",
  "Achat": "#6366f1",
  "Qualité": "#84cc16",
  "Direction": "#06b6d4",
  "Communication": "#a855f7",
  "R&D": "#eab308",
  "Sécurité": "#22c55e",
  "Maintenance": "#d946ef",
  "Audit": "#0ea5e9",
  "Stratégie": "#2dd4bf",
  "Innovation": "#fb923c",
  "Autre": "#94a3b8"
};

// Couleurs par défaut pour les domaines non listés
const getDomaineColor = (domaine, index) => {
  if (DOMAINE_COLORS[domaine]) return DOMAINE_COLORS[domaine];
  const defaultColors = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#84cc16"];
  return defaultColors[index % defaultColors.length];
};

// Composant graphique professionnel pour les structures avec pourcentage sur le TOTAL
const ProfessionalStructureChart = ({ data }) => {
  const totalParticipants = data.reduce((sum, item) => sum + item.total, 0);
  
  return (
    <div className="space-y-4">
      {data.map((item, index) => {
        const percentage = totalParticipants > 0 ? (item.total / totalParticipants) * 100 : 0;
        const barColor = STRUCTURE_COLORS[index % STRUCTURE_COLORS.length];
        
        return (
          <div key={index} className="group">
            <div className="flex justify-between items-center mb-1">
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full" 
                  style={{ backgroundColor: barColor }}
                />
                <span className="text-sm font-medium text-slate-700">{item.nom}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{item.total}</span>
                <span className="text-xs text-slate-400">participants</span>
                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                  {percentage.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="relative h-10 bg-slate-100 rounded-lg overflow-hidden">
              <div 
                className="absolute inset-y-0 left-0 rounded-lg transition-all duration-500 ease-out flex items-center justify-end pr-3"
                style={{ 
                  width: `${percentage}%`,
                  background: `linear-gradient(90deg, ${barColor}, ${barColor}cc)`,
                }}
              >
                {percentage > 15 && (
                  <span className="text-xs text-white font-medium">
                    {percentage.toFixed(1)}%
                  </span>
                )}
              </div>
              {percentage <= 15 && (
                <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                  <span className="text-xs text-slate-500 font-medium">
                    {percentage.toFixed(1)}%
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Composant graphique pour les formations par année (courbe globale)
const FormationsParAnneeChart = ({ data }) => {
  const startYear = 2022;
  const endYear = 2026;
  const allYears = Array.from({ length: endYear - startYear + 1 }, (_, i) => (startYear + i).toString());
  
  const dataMap = new Map();
  data.forEach(item => {
    dataMap.set(item.annee, item.total);
  });
  
  const chartData = allYears.map(year => ({
    annee: year,
    total: dataMap.get(year) || 0
  }));

  const maxValue = Math.max(...chartData.map(item => item.total), 0);
  const yAxisMax = Math.ceil(maxValue / 5) * 5 + 5;

  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis 
            dataKey="annee" 
            axisLine={false} 
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
            label={{ value: 'Année', position: 'insideBottom', offset: -5, fill: '#64748b' }}
          />
          <YAxis 
            axisLine={false} 
            tickLine={false}
            tick={{ fill: '#64748b', fontSize: 12 }}
            domain={[0, yAxisMax]}
            tickCount={6}
            allowDecimals={false}
            label={{ value: 'Nombre de formations', angle: -90, position: 'insideLeft', fill: '#64748b' }}
          />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(value) => [`${value} formation(s)`, 'Total']}
          />
          <Line
            type="monotone"
            dataKey="total"
            name="Total des formations"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ r: 6, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }}
            activeDot={{ r: 8 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

// Composant graphique pour les formations par domaine (BarChart par année)
const FormationsParDomaineBarChart = ({ data, annee }) => {
  if (!data[annee]) {
    return <div className="text-center text-slate-500 py-8">Aucune donnée pour {annee}</div>;
  }
  
  const domaineList = Object.entries(data[annee]).map(([domaine, count]) => ({
    domaine,
    total: count
  })).sort((a, b) => b.total - a.total);
  
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={domaineList} margin={{ top: 20, right: 30, left: 20, bottom: 10 }} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
          <XAxis type="number" axisLine={false} tickLine={false} />
          <YAxis 
            type="category" 
            dataKey="domaine" 
            axisLine={false} 
            tickLine={false}
            width={100}
            tick={{ fill: '#64748b', fontSize: 12 }}
          />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            formatter={(value) => [`${value} formation(s)`, 'Nombre']}
          />
          <Bar dataKey="total" name="Formations">
            {domaineList.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={getDomaineColor(entry.domaine, index)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

// Composant Grand Cercle de Pourcentage
const GrandCirclePourcentage = ({ data }) => {
  const total = data.reduce((sum, item) => sum + (item.total || 0), 0);
  
  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#84cc16", "#06b6d4", "#a855f7"];
  
  let currentAngle = 0;
  const radius = 100;
  const center = 120;
  const size = 240;
  
  const drawArc = (startAngle, endAngle, color, index) => {
    const startRad = (startAngle - 90) * Math.PI / 180;
    const endRad = (endAngle - 90) * Math.PI / 180;
    
    const x1 = center + radius * Math.cos(startRad);
    const y1 = center + radius * Math.sin(startRad);
    const x2 = center + radius * Math.cos(endRad);
    const y2 = center + radius * Math.sin(endRad);
    
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    
    return (
      <path
        key={index}
        d={`M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`}
        fill={color}
      />
    );
  };
  
  return (
    <div className="text-center">
      <div className="inline-block">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {data.map((item, index) => {
            const percentage = total > 0 ? (item.total / total) * 100 : 0;
            const angle = (percentage / 100) * 360;
            const startAngle = currentAngle;
            const endAngle = startAngle + angle;
            const color = COLORS[index % COLORS.length];
            const section = drawArc(startAngle, endAngle, color, index);
            currentAngle = endAngle;
            return section;
          })}
          <circle cx={center} cy={center} r={65} fill="white" />
          <text x={center} y={center - 12} textAnchor="middle" dominantBaseline="middle" fill="#0f172a" fontSize="36" fontWeight="bold">
            {total}
          </text>
          <text x={center} y={center + 20} textAnchor="middle" dominantBaseline="middle" fill="#64748b" fontSize="16" fontWeight="500">
            Total
          </text>
          <text x={center} y={center + 42} textAnchor="middle" dominantBaseline="middle" fill="#94a3b8" fontSize="13">
            participants
          </text>
        </svg>
      </div>
      
      <div className="mt-8">
        <h4 className="text-sm font-semibold text-slate-500 mb-3 text-left">Répartition par profil</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {data.map((item, index) => {
            const percentage = total > 0 ? ((item.total / total) * 100).toFixed(1) : 0;
            const color = COLORS[index % COLORS.length];
            return (
              <div key={index} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                <div className="text-left">
                  <div className="text-sm font-medium text-slate-700">{item.profil}</div>
                  <div className="text-xs text-slate-500">{percentage}% ({item.total})</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Composant carte récapitulative
const StatsCard = ({ title, value, icon: Icon, color, bg }) => (
  <Card className="border-none shadow-sm hover:shadow-md transition-shadow duration-200">
    <CardContent className="p-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{value}</p>
        </div>
        <div className={`p-3 rounded-xl ${bg}`}>
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </CardContent>
  </Card>
);

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6", "#f97316", "#6366f1", "#84cc16"];

const cleanData = (data) => {
  if (!data) return [];
  if (!Array.isArray(data)) data = [data];
  
  return data.map(item => {
    const cleanItem = {};
    for (const key in item) {
      const value = item[key];
      if (value && typeof value === 'object' && value.$$typeof) {
        cleanItem[key] = String(value.props?.children || value.type || 'Valeur');
      }
      else if (value && typeof value === 'object' && !Array.isArray(value)) {
        cleanItem[key] = value.nom || value.name || value.label || JSON.stringify(value);
      }
      else {
        cleanItem[key] = value;
      }
    }
    return cleanItem;
  });
};

export default function Dashboard() {
  const { userRole } = useAuth();
  const [stats, setStats] = useState({ formations: 0, formateurs: 0, participants: 0 });
  const [domaineData, setDomaineData] = useState([]);
  const [yearData, setYearData] = useState([]);
  const [profilData, setProfilData] = useState([]);
  const [structureData, setStructureData] = useState([]);
  const [domaineEvolutionData, setDomaineEvolutionData] = useState({});
  const [selectedYear, setSelectedYear] = useState("2024");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const formations = await getFormations();
        const formateurs = await getFormateurs();
        const participants = await getParticipants();
        
        setStats({
          formations: formations.data?.length || 0,
          formateurs: formateurs.data?.length || 0,
          participants: participants.data?.length || 0,
        });
        
        if (userRole === "admin" || userRole === "responsable") {
          const domaines = await getStatParDomaine();
          const annees = await getStatParAnnee();
          const profils = await api.get("/statistiques/participants-par-profil");
          
          setDomaineData(cleanData(domaines.data).map(item => ({
            domaine: String(item.domaine || item.name || "Autre"),
            total: Number(item.total) || 0
          })));
          
          // Nettoyer les données des années
          const cleanedYearData = cleanData(annees.data).map(item => ({
            annee: String(item.annee || item.year || "N/A"),
            total: Number(item.total) || 0
          }));
          
          const existingYears = new Set(cleanedYearData.map(item => item.annee));
          const allYears = ["2022", "2023", "2024", "2025", "2026"];
          const completeYearData = [];
          
          for (const year of allYears) {
            const existing = cleanedYearData.find(item => item.annee === year);
            if (existing) {
              completeYearData.push(existing);
            } else {
              completeYearData.push({ annee: year, total: 0 });
            }
          }
          
          setYearData(completeYearData);
          
          // Récupérer l'évolution des formations par domaine
          try {
            const allFormations = formations.data || [];
            const evolutionParDomaine = {};
            
            for (let year = 2022; year <= 2026; year++) {
              evolutionParDomaine[year.toString()] = {};
            }
            
            allFormations.forEach(formation => {
              let annee = formation.annee;
              if (!annee && formation.date_debut) {
                annee = formation.date_debut.split('-')[0];
              }
              if (!annee && formation.date_creation) {
                annee = formation.date_creation.split('-')[0];
              }
              if (!annee) {
                annee = "2024";
              }
              
              let domaine = "Autre";
              if (formation.domaine) {
                if (typeof formation.domaine === 'string') domaine = formation.domaine;
                else if (formation.domaine.nom) domaine = formation.domaine.nom;
                else if (formation.domaine.libelle) domaine = formation.domaine.libelle;
              }
              
              if (!evolutionParDomaine[annee]) {
                evolutionParDomaine[annee] = {};
              }
              evolutionParDomaine[annee][domaine] = (evolutionParDomaine[annee][domaine] || 0) + 1;
            });
            
            setDomaineEvolutionData(evolutionParDomaine);
          } catch (error) {
            console.error("Erreur récupération évolution par domaine:", error);
            const testData = {
              "2022": { "Informatique": 2, "Marketing": 1, "Finance": 1 },
              "2023": { "Informatique": 3, "Marketing": 2, "Finance": 1, "RH": 1 },
              "2024": { "Informatique": 5, "Marketing": 3, "Finance": 2, "RH": 2, "Commercial": 1 },
              "2025": { "Informatique": 7, "Marketing": 5, "Finance": 3, "RH": 3, "Commercial": 2, "Production": 1 },
              "2026": { "Informatique": 10, "Marketing": 7, "Finance": 4, "RH": 5, "Commercial": 3, "Production": 2 }
            };
            setDomaineEvolutionData(testData);
          }
          
          setProfilData(cleanData(profils.data).map(item => {
            let profilName = "Profil";
            const profilValue = item.profil;
            if (profilValue) {
              if (typeof profilValue === 'string') profilName = profilValue;
              else if (profilValue.nom) profilName = String(profilValue.nom);
              else if (profilValue.name) profilName = String(profilValue.name);
              else profilName = String(profilValue);
            }
            if (profilName === '[object Object]') profilName = "Profil";
            return { profil: profilName, total: Number(item.total) || 0 };
          }));
          
          // Récupération des structures
          try {
            const structuresResponse = await api.get("/structures");
            const structures = structuresResponse.data || [];
            
            const structureMap = new Map();
            const participantsList = participants.data || [];
            
            participantsList.forEach(participant => {
              let structureName = "Structure inconnue";
              if (participant.structure?.libelle) {
                structureName = participant.structure.libelle;
              } else if (participant.structure_nom) {
                structureName = participant.structure_nom;
              } else if (participant.structure?.nom) {
                structureName = participant.structure.nom;
              }
              structureMap.set(structureName, (structureMap.get(structureName) || 0) + 1);
            });
            
            const structuresFormatted = Array.from(structureMap.entries())
              .map(([nom, total]) => ({ nom, total }))
              .filter(s => s.total > 0)
              .sort((a, b) => b.total - a.total);
            
            setStructureData(structuresFormatted);
          } catch (error) {
            console.error("Erreur récupération structures:", error);
            setStructureData([]);
          }
        }
      } catch (error) {
        console.error("Erreur globale:", error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [userRole]);

  const allYears = ["2022", "2023", "2024", "2025", "2026"];

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-slate-500">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Tableau de bord</h1>
        <p className="text-slate-500">Aperçu global de l'activité</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard title="Formations" value={stats.formations} icon={GraduationCap} color="text-blue-600" bg="bg-blue-50" />
        <StatsCard title="Formateurs" value={stats.formateurs} icon={UserCheck} color="text-emerald-600" bg="bg-emerald-50" />
        <StatsCard title="Participants" value={stats.participants} icon={Users} color="text-amber-600" bg="bg-amber-50" />
      </div>

      {(userRole === "admin" || userRole === "responsable") && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Participants par structure */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Participants par structure</CardTitle>
                  <p className="text-sm text-slate-500 mt-1">Classement par nombre de participants</p>
                </div>
                <Building2 className="w-5 h-5 text-slate-400" />
              </CardHeader>
              <CardContent>
                {structureData.length > 0 ? (
                  <ProfessionalStructureChart data={structureData} />
                ) : (
                  <div className="flex items-center justify-center h-64 text-slate-500">
                    Aucune donnée disponible
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Formations par année - Courbe globale */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Formations par année</CardTitle>
                  <p className="text-sm text-slate-500 mt-1">Évolution globale sur 5 ans</p>
                </div>
                <Calendar className="w-5 h-5 text-slate-400" />
              </CardHeader>
              <CardContent>
                {yearData.length > 0 ? (
                  <FormationsParAnneeChart data={yearData} />
                ) : (
                  <div className="flex items-center justify-center h-64 text-slate-500">
                    Aucune donnée disponible
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Formations par domaine par année - BarChart interactif */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Formations par domaine</CardTitle>
                <p className="text-sm text-slate-500 mt-1">Par année - cliquez sur une année</p>
              </div>
              <BarChart3 className="w-5 h-5 text-slate-400" />
            </CardHeader>
            <CardContent>
              {/* Sélecteur d'année */}
              <div className="flex gap-2 mb-6 flex-wrap">
                {allYears.map(year => (
                  <button
                    key={year}
                    onClick={() => setSelectedYear(year)}
                    className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                      selectedYear === year
                        ? "bg-blue-600 text-white shadow-md"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {year}
                  </button>
                ))}
              </div>
              
              {/* Graphique par domaine pour l'année sélectionnée */}
              {Object.keys(domaineEvolutionData).length > 0 ? (
                <FormationsParDomaineBarChart data={domaineEvolutionData} annee={selectedYear} />
              ) : (
                <div className="flex items-center justify-center h-80 text-slate-500">
                  Aucune donnée disponible
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle>Répartition par domaine</CardTitle></CardHeader>
              <CardContent className="h-80">
                {domaineData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={domaineData} dataKey="total" nameKey="domaine" cx="50%" cy="50%" innerRadius={60} outerRadius={80} label>
                        {domaineData.map((_, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-slate-500">
                    Aucune donnée
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Participants par profil</CardTitle>
              </CardHeader>
              <CardContent>
                {profilData.length > 0 ? (
                  <GrandCirclePourcentage data={profilData} />
                ) : (
                  <div className="text-center text-slate-500 py-8">
                    Aucune donnée disponible
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
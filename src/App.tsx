/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from 'react-i18next';
import { 
  Mountain, 
  Clock, 
  Footprints, 
  ArrowRight, 
  Map as MapIcon, 
  ShieldAlert, 
  Wind, 
  Layers,
  ChevronLeft,
  Languages,
  WifiOff,
  RefreshCw,
  Zap,
  Navigation,
  Bus,
  Car,
  MapPin
} from 'lucide-react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { cn } from './lib/utils';
import { TRAILS, Trail } from './data/trails';
import { getTrailRecommendations } from './lib/gemini';

// Haversine formula for distance
function getDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Fix for leaflet markers
const markerIcon = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png';
const markerShadow = 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

// User Icon
const UserIcon = L.divIcon({
  html: `<div class="w-4 h-4 bg-emerald-500 rounded-full border-2 border-white shadow-lg animate-pulse"></div>`,
  className: '',
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

// Quiz State
interface QuizState {
  time: string;
  gear: string;
  fitness: string;
}

// Map Updater Component
function MapController({ center, zoom = 14 }: { center: [number, number], zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  return null;
}

type Step = 'quiz' | 'options' | 'result';

export default function App() {
  const { t, i18n } = useTranslation();
  const [step, setStep] = useState<Step>('quiz');
  const [quiz, setQuiz] = useState<QuizState>({ time: '', gear: '', fitness: '' });
  const [recommendations, setRecommendations] = useState<Trail[]>([]);
  const [recommendedTrail, setRecommendedTrail] = useState<Trail | null>(null);
  const [transportTimes, setTransportTimes] = useState<{bus: string, car: string}>({ bus: '...', car: '...' });
  const [loading, setLoading] = useState(false);
  const [mapStyle, setMapStyle] = useState<'street' | 'satellite'>('street');

  // Geolocation state
  const [userPos, setUserPos] = useState<[number, number] | null>(null);
  const [distToTrail, setDistToTrail] = useState<number>(0);
  const [locStatus, setLocStatus] = useState<'idle' | 'detecting' | 'ready'>('idle');

  useEffect(() => {
    if ("geolocation" in navigator) {
      setLocStatus('detecting');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserPos([position.coords.latitude, position.coords.longitude]);
          setLocStatus('ready');
        },
        (err) => {
          console.warn("Geolocation failed, defaulting to Almaty city center", err);
          setUserPos([43.2389, 76.8897]); // Almaty Center
          setLocStatus('ready');
        }
      );
    }
  }, []);

  const toggleLang = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  const handleMatch = async () => {
    setLoading(true);
    const locStr = userPos ? `${userPos[0]}, ${userPos[1]}` : 'Almaty Center';
    const aiResults = await getTrailRecommendations(quiz, i18n.language, locStr);
    
    if (aiResults && aiResults.length > 0) {
      const trails = aiResults.map((result: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        ...result
      }));
      setRecommendations(trails);
      setStep('options');
    }
    setLoading(false);
  };

  const selectTrail = (trail: Trail) => {
    setRecommendedTrail(trail);
    if (userPos && trail.startPoint) {
      const d = getDistance(userPos[0], userPos[1], trail.startPoint[0], trail.startPoint[1]);
      setDistToTrail(Number(d.toFixed(1)));
    }
    setTransportTimes({
      bus: trail.transport?.bus || '...',
      car: trail.transport?.car || '...'
    });
    setStep('result');
  };

  const currentLang = i18n.language.split('-')[0];

  return (
    <div className="h-screen bg-white text-slate-900 font-sans flex flex-col overflow-hidden selection:bg-emerald-100">
      {/* Header Navigation */}
      <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
            <Mountain size={24} />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-emerald-900 uppercase">
            Shyń<span className="text-emerald-600">Guide</span>
          </h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {['en', 'kk', 'ru'].map((l) => (
              <button 
                key={l}
                onClick={() => toggleLang(l)}
                className={cn(
                  "px-4 py-1.5 rounded-md text-sm font-bold uppercase transition-all",
                  currentLang === l 
                    ? "bg-white shadow-sm text-slate-800" 
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                {l}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100/50">
            <div className={cn(
              "w-2 h-2 rounded-full animate-pulse",
              locStatus === 'ready' ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" : "bg-slate-400"
            )}></div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">
              {locStatus === 'detecting' ? t('location_detecting') : t('location_ready')}
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center p-8 text-center"
            >
              <div className="relative">
                <div className="w-24 h-24 border-4 border-slate-100 border-t-emerald-600 rounded-full animate-spin" />
                <Mountain className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-emerald-600" size={32} />
              </div>
              <p className="mt-8 font-black uppercase tracking-[0.3em] text-sm text-slate-400 animate-pulse">{t('loading_trails')}</p>
            </motion.div>
          ) : step === 'quiz' ? (
            <motion.div 
              key="quiz"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex"
            >
              <aside className="w-96 bg-white border-r border-slate-100 p-10 flex flex-col gap-8 shrink-0 overflow-y-auto">
                <div className="space-y-3">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">{t('app_name')}</span>
                  <h2 className="text-4xl font-black leading-tight tracking-tight text-slate-900">{t('quiz_title')}</h2>
                  <p className="text-slate-500 text-sm leading-relaxed">
                    {t('explore_peaks')}
                  </p>
                </div>

                <div className="flex-1 flex flex-col justify-center gap-4">
                  <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-100/50 flex items-center gap-4">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-emerald-600 shadow-sm">
                      <Zap size={20} />
                    </div>
                    <p className="text-xs font-semibold text-emerald-800 italic">"{t('explore_peaks')}"</p>
                  </div>
                  
                  {userPos && (
                    <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-center gap-3">
                      <Navigation className="text-blue-500" size={18} />
                      <div>
                        <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Active Tracking</p>
                        <p className="text-sm font-bold text-blue-900">Almaty Signal Linked</p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-auto">
                  {t('powered_by')}
                </div>
              </aside>

              <section className="flex-1 bg-slate-50 p-12 overflow-y-auto">
                <div className="max-w-2xl mx-auto space-y-12 pb-20">
                  <QuizSection 
                    icon={<Clock />} 
                    title={t('time_label')}
                    options={[
                      { id: 'short', label: t('time_short') },
                      { id: 'medium', label: t('time_medium') },
                      { id: 'long', label: t('time_long') }
                    ]}
                    value={quiz.time}
                    onChange={(v) => setQuiz({...quiz, time: v})}
                  />

                  <QuizSection 
                    icon={<Footprints />} 
                    title={t('gear_label')}
                    options={[
                      { id: 'sneakers', label: t('gear_sneakers') },
                      { id: 'boots', label: t('gear_boots') }
                    ]}
                    value={quiz.gear}
                    onChange={(v) => setQuiz({...quiz, gear: v})}
                  />

                  <QuizSection 
                    icon={<Wind />} 
                    title={t('fitness_label')}
                    options={[
                      { id: 'beginner', label: t('fitness_beginner') },
                      { id: 'regular', label: t('fitness_regular') },
                      { id: 'athlete', label: t('fitness_athlete') }
                    ]}
                    value={quiz.fitness}
                    onChange={(v) => setQuiz({...quiz, fitness: v})}
                  />

                  <button
                    id="match-button"
                    disabled={!quiz.time || !quiz.gear || !quiz.fitness || loading}
                    onClick={handleMatch}
                    className={cn(
                      "group relative w-full py-5 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xl rounded-[2rem] shadow-2xl shadow-emerald-200 transition-all active:scale-[0.98]",
                      "disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden flex items-center justify-center gap-4"
                    )}
                  >
                    <span>{t('result_button')}</span>
                    <ArrowRight className="group-hover:translate-x-2 transition-transform" />
                  </button>
                </div>
              </section>
            </motion.div>
          ) : step === 'options' ? (
            <motion.div 
              key="options"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 overflow-y-auto bg-slate-50 p-12"
            >
              <div className="max-w-6xl mx-auto space-y-12 pb-20">
                <div className="text-center space-y-4">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">{t('recommended_for_you')}</span>
                  <h2 className="text-5xl font-black tracking-tight text-slate-900 leading-tight">{t('select_trail')}</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {recommendations.map((trail) => (
                    <motion.div 
                      key={trail.id}
                      whileHover={{ y: -10 }}
                      className="group bg-white rounded-3xl border border-slate-200 p-8 shadow-sm hover:shadow-2xl hover:border-emerald-200 transition-all cursor-pointer flex flex-col"
                      onClick={() => selectTrail(trail)}
                    >
                      <div className="flex justify-between items-start mb-6">
                        <div className="flex flex-col gap-1">
                          <span className={cn(
                            "px-3 py-1 text-[10px] font-black uppercase rounded-full w-fit",
                            trail.difficulty === 'easy' ? "bg-emerald-100 text-emerald-700" :
                            trail.difficulty === 'moderate' ? "bg-blue-100 text-blue-700" :
                            "bg-orange-100 text-orange-700"
                          )}>
                            {trail.difficulty === 'easy' ? t('difficulty_easy') : 
                             trail.difficulty === 'moderate' ? t('difficulty_moderate') : 
                             t('difficulty_hard')}
                          </span>
                          <h3 className="text-2xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors uppercase pt-2">{trail.name}</h3>
                        </div>
                      </div>
                      <p className="text-slate-500 text-sm leading-relaxed mb-8 flex-grow">
                        {trail.description}
                      </p>
                      <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-100">
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('trail_distance')}</p>
                          <p className="text-lg font-black text-slate-900">{trail.distance} km</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('trail_time')}</p>
                          <p className="text-lg font-black text-slate-900">{Math.floor(trail.time / 60)}h {trail.time % 60}m</p>
                        </div>
                      </div>
                      <button className="mt-8 w-full py-4 bg-white border-2 border-slate-100 group-hover:border-emerald-600 group-hover:bg-emerald-600 group-hover:text-white text-slate-900 font-bold rounded-2xl transition-all flex items-center justify-center gap-2">
                        {t('view_details')}
                        <ArrowRight size={18} />
                      </button>
                    </motion.div>
                  ))}
                </div>

                <div className="text-center">
                  <button 
                    onClick={() => setStep('quiz')}
                    className="px-10 py-4 font-black border-2 border-slate-200 text-slate-400 rounded-2xl uppercase tracking-widest text-[10px] hover:border-slate-400 hover:text-slate-600 transition-all"
                  >
                    {t('get_back')}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex overflow-hidden"
            >
              {/* Left Sidebar: Details */}
              <aside className="w-80 bg-white border-r border-slate-100 p-8 flex flex-col gap-6 shrink-0 z-10 overflow-y-auto">
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">{t('match_results')}</span>
                  <h2 className="text-3xl font-black leading-tight text-slate-900 uppercase">{recommendedTrail?.name}</h2>
                </div>

                <div className="space-y-4">
                  <ResultCardSmall icon={<Navigation size={14}/>} label={t('dist_to_start')} value={distToTrail + ' km'} />
                  <ResultCardSmall icon={<Bus size={14}/>} label={t('transport_bus')} value={transportTimes.bus} />
                  <ResultCardSmall icon={<Car size={14}/>} label={t('transport_car')} value={transportTimes.car} />
                </div>

                <button 
                  onClick={() => setStep('options')}
                  className="mt-auto w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2 group"
                >
                  <ChevronLeft className="group-hover:-translate-x-1 transition-transform" />
                  {t('get_back')}
                </button>
              </aside>

              {/* Main Content: Map & Info Overlay */}
              <section className="flex-1 relative overflow-hidden flex flex-col">
                {/* Info Overlay */}
                <div className="absolute top-8 left-8 z-[1000] max-w-lg pointer-events-none">
                  <div className="bg-white/95 backdrop-blur-md rounded-[2.5rem] p-10 shadow-2xl border border-white/50 pointer-events-auto">
                    <div className="flex justify-between items-start mb-6">
                      <div>
                        <div className="flex gap-2 mb-3">
                          <span className="px-3 py-1 bg-blue-100 text-blue-700 text-[10px] font-bold rounded-full uppercase">{t('alatau_range')}</span>
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full uppercase">{recommendedTrail?.difficulty}</span>
                        </div>
                        <h3 className="text-4xl font-black text-slate-900 leading-tight uppercase">{t('route_summary')}</h3>
                      </div>
                    </div>
                    
                    <p className="text-slate-600 leading-relaxed text-lg mb-8">
                      {recommendedTrail?.description}
                    </p>

                    <div className="border-t border-slate-100 pt-8 mt-8">
                      <div className="flex items-center gap-3 mb-6">
                        <ShieldAlert size={24} className="stroke-[3] text-orange-500" />
                        <span className="font-black uppercase tracking-widest text-xs">{t('safety_briefing')}</span>
                      </div>
                      <div className="space-y-4 max-h-[350px] overflow-y-auto custom-scrollbar pr-2 scroll-smooth">
                        {recommendedTrail?.safetyBriefing && (
                          <>
                            <SafetySection title={t('weather')} content={recommendedTrail.safetyBriefing.weather} />
                            <SafetySection title={t('gear')} content={recommendedTrail.safetyBriefing.gear.join(',感覚 ')} />
                            <SafetySection title={t('safety_rule')} content={recommendedTrail.safetyBriefing.rule} />
                            <SafetySection title={t('pro_tip')} content={recommendedTrail.safetyBriefing.proTip} />
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Map Area */}
                <div className="flex-1 z-0 relative">
                  {recommendedTrail && (
                    <MapContainer 
                      center={recommendedTrail.startPoint} 
                      zoom={12} 
                      className="h-full w-full"
                      zoomControl={false}
                    >
                      {mapStyle === 'street' ? (
                        <TileLayer
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                          attribution='&copy; OSM'
                        />
                      ) : (
                        <TileLayer
                          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                          attribution='Esri'
                        />
                      )}
                      
                      <Polyline 
                        positions={recommendedTrail.coordinates} 
                        color={mapStyle === 'street' ? "#10b981" : "#fbbf24"} 
                        weight={8} 
                        lineCap="round" 
                        opacity={0.8}
                      />
                      
                      {userPos && (
                        <Polyline 
                          positions={[userPos, recommendedTrail.startPoint]} 
                          color="#64748b" 
                          weight={2} 
                          dashArray="10, 10" 
                          opacity={0.4}
                        />
                      )}

                      <MapController center={recommendedTrail.startPoint} zoom={13} />
                      
                      <Marker position={recommendedTrail.startPoint}>
                        <Popup className="font-sans font-bold uppercase">{recommendedTrail.name}</Popup>
                      </Marker>

                      {userPos && (
                        <Marker position={userPos} icon={UserIcon}>
                          <Popup>You are here</Popup>
                        </Marker>
                      )}
                    </MapContainer>
                  )}

                  {/* Top Right Map Controls */}
                  <div className="absolute top-6 right-6 z-[1000] flex flex-col gap-2">
                    <button 
                      onClick={() => setMapStyle(mapStyle === 'street' ? 'satellite' : 'street')}
                      className="bg-white shadow-xl p-4 rounded-2xl flex items-center gap-2 font-black text-[10px] uppercase tracking-widest text-emerald-600 hover:scale-105 active:scale-95 transition-all pointer-events-auto"
                    >
                      <Layers size={18} />
                      {mapStyle === 'street' ? 'Sat' : 'Map'}
                    </button>
                  </div>

                  {/* Central Bottom Metrics */}
                  <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-[1000] flex gap-4 pointer-events-none">
                    <MetricTag label={t('trail_elevation')} value={recommendedTrail?.elevation + 'm'} />
                    <MetricTag label={t('trail_distance')} value={recommendedTrail?.distance + 'km'} />
                    <MetricTag label={t('trail_time')} value={Math.floor((recommendedTrail?.time || 0) / 60) + 'h ' + ((recommendedTrail?.time || 0) % 60) + 'm'} />
                  </div>
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="h-12 bg-white border-t border-slate-100 flex items-center px-8 justify-between shrink-0 z-50">
        <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
          <span className="flex items-center gap-2">
            <Mountain size={12} className="text-emerald-500" />
            Tian Shan Peaks
          </span>
          <span className="flex items-center gap-2">
            <Clock size={12} />
            {t('sunset')}: 19:54
          </span>
        </div>
        <p className="text-[10px] font-medium opacity-50 italic uppercase tracking-tighter">{t('emergency_contact')}</p>
      </footer>
    </div>
  );
}

function SafetySection({ title, content }: { title: string, content: string }) {
  return (
    <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
      <h4 className="font-black text-[10px] uppercase tracking-widest mb-2 text-slate-400">
        {title}
      </h4>
      <div className="text-sm font-bold text-slate-700 leading-relaxed whitespace-pre-wrap">{content}</div>
    </div>
  );
}

function QuizSection({ 
  icon, 
  title, 
  options, 
  value, 
  onChange 
}: { 
  icon: React.ReactNode, 
  title: string, 
  options: {id: string, label: string}[],
  value: string,
  onChange: (id: string) => void
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="text-emerald-500">
          {React.cloneElement(icon as React.ReactElement, { size: 24 })}
        </div>
        <h4 className="font-black text-slate-800 tracking-tight uppercase text-lg">{title}</h4>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {options.map((opt) => (
          <button
            key={opt.id}
            onClick={() => onChange(opt.id)}
            className={cn(
              "p-6 rounded-3xl border-2 text-left transition-all duration-300 relative group",
              value === opt.id 
                ? "bg-white border-emerald-500 shadow-xl shadow-emerald-100/50" 
                : "bg-white border-transparent shadow-sm hover:border-emerald-100"
            )}
          >
            <p className={cn(
              "font-black text-xl transition-colors",
              value === opt.id ? "text-emerald-900" : "text-slate-300 group-hover:text-slate-500"
            )}>{opt.label}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function ResultCardSmall({ label, value, icon }: { label: string, value: string, icon?: React.ReactNode }) {
  return (
    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:bg-emerald-50 hover:border-emerald-100 flex items-center gap-3">
      {icon && <div className="text-emerald-600">{icon}</div>}
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase mb-0.5 tracking-wider leading-none">{label}</p>
        <p className="font-bold text-slate-900 leading-tight uppercase">{value}</p>
      </div>
    </div>
  );
}

function MetricTag({ label, value }: { label: string, value: string }) {
  return (
    <div className="bg-white/95 backdrop-blur px-8 py-4 rounded-3xl border border-slate-200 shadow-2xl pointer-events-auto">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-2xl font-black text-slate-900">{value}</p>
    </div>
  );
}

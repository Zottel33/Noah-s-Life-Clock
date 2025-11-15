import React, { useState, useEffect, useMemo } from 'react';

// --- Type Definitions ---
interface AgeInfo {
  isBorn: boolean;
  years: number;
  totalDays: number;
  hours: number;
  minutes: number;
  seconds: number;
}

interface CountdownInfo {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

// --- Constants ---
const BIRTH_DATE = new Date('2025-10-28T02:10:00');
const USER_LOCALE = 'de-DE';

// --- Helper Functions ---
const padZero = (num: number): string => num.toString().padStart(2, '0');

// --- Custom Hook for Date/Time Calculations ---
const useAgeCalculator = (birthDate: Date) => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const ageInfo = useMemo<AgeInfo>(() => {
    const isBorn = now >= birthDate;
    if (!isBorn) {
      return { isBorn, years: 0, totalDays: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    const diffMs = now.getTime() - birthDate.getTime();
    const totalSeconds = Math.floor(diffMs / 1000);
    const totalMinutes = Math.floor(totalSeconds / 60);
    const totalHours = Math.floor(totalMinutes / 60);
    const totalDays = Math.floor(totalHours / 24);

    let years = now.getFullYear() - birthDate.getFullYear();
    const birthDayThisYear = new Date(now.getFullYear(), birthDate.getMonth(), birthDate.getDate(), birthDate.getHours(), birthDate.getMinutes());
    if (now < birthDayThisYear) {
      years--;
    }

    return {
      isBorn: true,
      years,
      totalDays,
      hours: totalHours % 24,
      minutes: totalMinutes % 60,
      seconds: totalSeconds % 60,
    };
  }, [now, birthDate]);

  const { nextBirthdayCountdown, nextAge } = useMemo(() => {
    let nextBirthdayYear = now.getFullYear();
    const nextBirthdayDate = new Date(nextBirthdayYear, birthDate.getMonth(), birthDate.getDate(), birthDate.getHours(), birthDate.getMinutes());

    if (now >= nextBirthdayDate) {
      nextBirthdayDate.setFullYear(nextBirthdayYear + 1);
    }
    
    const diffMs = nextBirthdayDate.getTime() - now.getTime();
    const totalSeconds = Math.floor(diffMs / 1000);

    const countdown: CountdownInfo = {
      days: Math.floor(totalSeconds / (3600 * 24)),
      hours: Math.floor((totalSeconds % (3600 * 24)) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    };

    const age = nextBirthdayDate.getFullYear() - birthDate.getFullYear();

    return { nextBirthdayCountdown: countdown, nextAge: age };
  }, [now, birthDate]);


  const birthCountdown = useMemo<CountdownInfo>(() => {
    if (now >= birthDate) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    }
    
    const diffMs = birthDate.getTime() - now.getTime();
    const totalSeconds = Math.floor(diffMs / 1000);

    return {
      days: Math.floor(totalSeconds / (3600 * 24)),
      hours: Math.floor((totalSeconds % (3600 * 24)) / 3600),
      minutes: Math.floor((totalSeconds % 3600) / 60),
      seconds: totalSeconds % 60,
    };
  }, [now, birthDate]);

  return { ageInfo, nextBirthdayCountdown, birthCountdown, nextAge };
};

// --- Child Components ---

const CalendarIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const SunIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
  </svg>
);

const ClockIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

interface StatCardProps {
  value: number | string;
  label: string;
  icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ value, label, icon }) => (
  <div className="bg-slate-800/50 backdrop-blur-sm p-4 sm:p-6 rounded-2xl flex flex-col items-center justify-center text-center gap-2 border border-slate-700 shadow-lg transition-transform hover:scale-105">
    <div className="text-cyan-400 mb-2">{icon}</div>
    <span className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
      {value}
    </span>
    <span className="text-sm sm:text-base font-medium text-slate-400 uppercase tracking-wider">
      {label}
    </span>
  </div>
);

interface CountdownDisplayProps {
  countdown: CountdownInfo;
  label: string;
  nextAge?: number;
}

const CountdownDisplay: React.FC<CountdownDisplayProps> = ({ countdown, label, nextAge }) => (
  <div className="w-full bg-slate-800/50 backdrop-blur-sm p-6 rounded-2xl text-center border border-slate-700 shadow-lg">
    {nextAge && nextAge > 0 && (
      <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
        Ich werde {nextAge} {nextAge === 1 ? 'Jahr' : 'Jahre'} alt!
      </h2>
    )}
    <h2 className="text-lg sm:text-xl font-semibold text-slate-300 uppercase tracking-widest mb-4">
      {label}
    </h2>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-white">
      <div className="flex flex-col"><span className="text-3xl sm:text-5xl font-bold text-emerald-400">{countdown.days}</span><span className="text-xs sm:text-sm text-slate-400 uppercase">Tage</span></div>
      <div className="flex flex-col"><span className="text-3xl sm:text-5xl font-bold text-emerald-400">{padZero(countdown.hours)}</span><span className="text-xs sm:text-sm text-slate-400 uppercase">Stunden</span></div>
      <div className="flex flex-col"><span className="text-3xl sm:text-5xl font-bold text-emerald-400">{padZero(countdown.minutes)}</span><span className="text-xs sm:text-sm text-slate-400 uppercase">Minuten</span></div>
      <div className="flex flex-col"><span className="text-3xl sm:text-5xl font-bold text-emerald-400">{padZero(countdown.seconds)}</span><span className="text-xs sm:text-sm text-slate-400 uppercase">Sekunden</span></div>
    </div>
  </div>
);

// --- Main App Component ---

const App: React.FC = () => {
  const { ageInfo, nextBirthdayCountdown, birthCountdown, nextAge } = useAgeCalculator(BIRTH_DATE);

  const formattedBirthDate = new Intl.DateTimeFormat(USER_LOCALE, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Berlin'
  }).format(BIRTH_DATE);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 flex flex-col items-center justify-center p-4 selection:bg-cyan-500/30 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0,rgba(30,64,175,0.3),rgba(0,0,0,0)_50%)]"></div>

      <main className="z-10 flex flex-col items-center gap-8 w-full max-w-4xl mx-auto">
        <header className="text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white bg-clip-text text-transparent bg-gradient-to-r from-slate-200 to-slate-400 py-2">
            Noah Heinrich's Lebensuhr
          </h1>
          <p className="mt-2 text-lg text-slate-400">
            Geboren am {formattedBirthDate}
          </p>
        </header>

        {ageInfo.isBorn ? (
          <>
            <div className="w-full grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6">
              <StatCard value={ageInfo.years} label="Jahre" icon={<CalendarIcon />} />
              <StatCard value={ageInfo.totalDays.toLocaleString(USER_LOCALE)} label="Tage" icon={<SunIcon />} />
              <StatCard value={padZero(ageInfo.hours)} label="Stunden" icon={<ClockIcon />} />
              <StatCard value={padZero(ageInfo.minutes)} label="Minuten" icon={<ClockIcon />} />
              <StatCard value={padZero(ageInfo.seconds)} label="Sekunden" icon={<ClockIcon />} />
            </div>
            <CountdownDisplay 
              countdown={nextBirthdayCountdown} 
              label="Nächster Geburtstag in"
              nextAge={nextAge}
            />
          </>
        ) : (
          <CountdownDisplay countdown={birthCountdown} label="Countdown zur Geburt" />
        )}
      </main>
      
      <footer className="absolute bottom-4 text-center text-slate-600 text-sm z-10">
        <p>Erstellt mit ❤️ für Noah</p>
      </footer>
    </div>
  );
};

export default App;

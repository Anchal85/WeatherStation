import { useEffect, useState } from 'react';

interface WeatherBackgroundProps {
  condition: string;
}

export function WeatherBackground({ condition }: WeatherBackgroundProps) {
  const [particles, setParticles] = useState<
    Array<{ id: number; x: number; y: number; delay: number; size: number }>
  >([]);

  useEffect(() => {
    const generateParticles = () => {
      const newParticles = [];
      const lower = condition.toLowerCase();
      let count = 0;

      if (lower.includes('rain') || lower.includes('drizzle')) {
        count = 60;
      } else if (lower.includes('snow')) {
        count = 40;
      } else if (lower.includes('thunderstorm')) {
        count = 50;
      } else if (lower.includes('fog') || lower.includes('mist')) {
        count = 30;
      } else if (lower.includes('clear') || lower.includes('sunny')) {
        count = 10;
      } else if (lower.includes('cloud')) {
        count = 20;
      }

      for (let i = 0; i < count; i++) {
        newParticles.push({
          id: i,
          x: Math.random() * 100,
          y: Math.random() * 100,
          delay: Math.random() * 5,
          size: Math.random() * 5 + 3 // ensures visibility
        });
      }

      setParticles(newParticles);
    };

    generateParticles();
  }, [condition]);

  const getBackgroundGradients = () => {
    const lower = condition.toLowerCase();

    if (lower.includes('clear') || lower.includes('sunny')) {
      return {
        primary: 'from-blue-900 via-blue-800 to-purple-900',
        secondary: 'from-amber-400/10 via-yellow-300/5 to-transparent',
        accent: 'from-yellow-400/20 to-orange-300/10',
        animation: 'animate-sunnyGlow'
      };
    }

    if (lower.includes('cloud')) {
      return {
        primary: 'from-gray-700 via-slate-800 to-gray-900',
        secondary: 'from-slate-600/20 via-gray-500/10 to-transparent',
        accent: 'from-blue-400/10 to-slate-300/5',
        animation: 'animate-cloudyDrift'
      };
    }

    if (lower.includes('rain') || lower.includes('drizzle')) {
      return {
        primary: 'from-slate-600 via-gray-700 to-blue-900',
        secondary: 'from-blue-500/20 via-slate-400/10 to-transparent',
        accent: 'from-cyan-400/15 to-blue-300/10',
        animation: 'animate-rainDrop'
      };
    }

    if (lower.includes('snow')) {
      return {
        primary: 'from-slate-400 via-slate-600 to-blue-800',
        secondary: 'from-white/20 via-blue-100/10 to-transparent',
        accent: 'from-cyan-300/20 to-white/10',
        animation: 'animate-snowFall'
      };
    }

    if (lower.includes('thunderstorm')) {
      return {
        primary: 'from-purple-900 via-indigo-900 to-black',
        secondary: 'from-purple-500/20 via-violet-400/10 to-transparent',
        accent: 'from-yellow-300/15 to-purple-400/10',
        animation: 'animate-lightning'
      };
    }

    if (lower.includes('fog') || lower.includes('mist')) {
      return {
        primary: 'from-gray-500 via-slate-700 to-gray-800',
        secondary: 'from-white/15 via-gray-300/8 to-transparent',
        accent: 'from-blue-200/10 to-gray-200/5',
        animation: 'animate-fogDrift'
      };
    }

    return {
      primary: 'from-slate-700 via-slate-800 to-blue-900',
      secondary: 'from-slate-500/20 via-gray-400/10 to-transparent',
      accent: 'from-blue-400/10 to-slate-300/5',
      animation: 'animate-defaultPulse'
    };
  };

  const renderParticles = () => {
    const lower = condition.toLowerCase();

    if (lower.includes('rain') || lower.includes('drizzle')) {
      return particles.map((p) => (
        <div
          key={p.id}
          className="absolute bg-blue-300/60 rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `2px`,
            height: `${p.size * 10}px`,
            animationDelay: `${p.delay}s`,
            transform: 'rotate(15deg)',
            animation: 'rainDrop 1.5s linear infinite',
            zIndex: 5
          }}
        />
      ));
    }

    if (lower.includes('snow')) {
      return particles.map((p) => (
        <div
          key={p.id}
          className="absolute bg-white rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDelay: `${p.delay}s`,
            animation: 'snowFall 6s linear infinite',
            zIndex: 5
          }}
        />
      ));
    }

    if (lower.includes('thunderstorm')) {
      return particles.map((p, i) => (
        <div
          key={p.id}
          className={`absolute ${i % 4 === 0 ? 'bg-yellow-200/80' : 'bg-blue-300/60'} rounded-full`}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${i % 4 === 0 ? 3 : 2}px`,
            height: `${i % 4 === 0 ? 20 : 10}px`,
            animationDelay: `${p.delay}s`,
            transform: i % 4 === 0 ? 'none' : 'rotate(15deg)',
            animation: i % 4 === 0 ? 'lightning 4s ease-in-out infinite' : 'rainDrop 1.2s linear infinite',
            zIndex: 5
          }}
        />
      ));
    }

    if (lower.includes('fog') || lower.includes('mist')) {
      return particles.map((p) => (
        <div
          key={p.id}
          className="absolute bg-gray-300/40 rounded-full blur-sm"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size * 10}px`,
            height: `${p.size * 4}px`,
            animationDelay: `${p.delay}s`,
            animation: 'fogDrift 20s ease-in-out infinite',
            zIndex: 5
          }}
        />
      ));
    }

    if (lower.includes('clear') || lower.includes('sunny')) {
      return particles.map((p) => (
        <div
          key={p.id}
          className="absolute bg-yellow-300/40 rounded-full blur-sm"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size * 4}px`,
            height: `${p.size * 4}px`,
            animationDelay: `${p.delay}s`,
            animation: 'sunnyGlow 8s ease-in-out infinite',
            zIndex: 5
          }}
        />
      ));
    }

    if (lower.includes('cloud')) {
      return particles.map((p) => (
        <div
          key={p.id}
          className="absolute bg-gray-300/20 rounded-full blur-sm"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size * 8}px`,
            height: `${p.size * 4}px`,
            animationDelay: `${p.delay}s`,
            animation: 'cloudyDrift 25s linear infinite',
            zIndex: 5
          }}
        />
      ));
    }

    return null;
  };

  const gradients = getBackgroundGradients();

  return (
    <div className="fixed inset-0 z-0 pointer-events-none">
      {/* Primary gradient + animation */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradients.primary} ${gradients.animation}`} />

      {/* Secondary overlay */}
      <div className={`absolute inset-0 bg-gradient-to-t ${gradients.secondary}`} />

      {/* Accent lighting */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradients.accent}`} />

      {/* Floating glows */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute top-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute top-1/3 right-0 w-80 h-80 bg-secondary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s', animationDuration: '10s' }} />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '4s', animationDuration: '12s' }} />
      </div>

      {/* Particles */}
      <div className="absolute inset-0 overflow-hidden z-10">
        {renderParticles()}
      </div>

      {/* Texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] z-0"
        style={{
          backgroundImage: `
            radial-gradient(circle at 25% 25%, rgba(255, 255, 255, 0.1) 1px, transparent 1px),
            radial-gradient(circle at 75% 75%, rgba(255, 255, 255, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px'
        }}
      />
    </div>
  );
}

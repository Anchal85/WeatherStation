import { MapPin } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface WeatherData {
  location: string;
  country: string;
  temperature: number;
  condition: string;
  description: string;
  icon: string;
}

interface WeatherCardProps {
  data: WeatherData;
}

export function WeatherCard({ data }: WeatherCardProps) {
  return (
    <Card className="glass-card p-8 text-center max-w-2xl mx-auto animate-scale-in">
      <div className="flex items-center justify-center gap-2 mb-4">
        <MapPin className="h-5 w-5 text-primary" />
        <span className="text-lg text-muted-foreground">
          {data.location}, {data.country}
        </span>
      </div>
      
      <div className="mb-6">
        <div className="text-8xl mb-4 animate-float">
          {data.icon}
        </div>
        <div className="text-6xl md:text-8xl font-bold neon-glow mb-2">
          {data.temperature}°C
        </div>
        <div className="text-xl text-primary font-medium mb-1">
          {data.condition}
        </div>
        <div className="text-muted-foreground">
          {data.description}
        </div>
      </div>
    </Card>
  );
}
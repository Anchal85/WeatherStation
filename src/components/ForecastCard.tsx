import { Card } from '@/components/ui/card';

interface ForecastItem {
  date: string;
  day: string;
  high: number;
  low: number;
  condition: string;
  icon: string;
}

interface ForecastCardProps {
  data: ForecastItem;
  delay?: number;
}

export function ForecastCard({ data, delay = 0 }: ForecastCardProps) {
  return (
    <Card 
      className="glass-card p-4 text-center hover:scale-105 transition-all duration-300 cursor-pointer animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="text-sm font-medium text-muted-foreground mb-2">
        {data.day}
      </div>
      
      <div className="text-3xl mb-3 animate-float">
        {data.icon}
      </div>
      
      <div className="space-y-1">
        <div className="text-lg font-bold text-foreground">
          {data.high}°
        </div>
        <div className="text-sm text-muted-foreground">
          {data.low}°
        </div>
      </div>
      
      <div className="text-xs text-primary mt-2 font-medium">
        {data.condition}
      </div>
    </Card>
  );
}
import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Home, Calendar, Users, Settings, MessageSquare } from 'lucide-react';

interface BottomNavProps {
  className?: string;
}

export function BottomNav({ className }: BottomNavProps) {
  const [activeTab, setActiveTab] = React.useState('comunidade');

  const navItems = [
    { id: 'mensagens', icon: MessageSquare, label: 'Mensagens' },
    { id: 'agenda', icon: Calendar, label: 'Agenda de Consultas' },
    { id: 'comunidade', icon: Users, label: 'Comunidade' },
    { id: 'ferramentas', icon: Settings, label: 'Ferramentas' },
  ];

  return (
    <div className={cn("fixed bottom-0 left-0 right-0 bg-white border-t border-border z-40 pb-safe", className)}>
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1",
                isActive ? "bg-secondary/50 text-primary" : "text-muted-foreground hover:bg-secondary/20"
              )}
            >
              <item.icon className={cn("h-6 w-6", isActive && "fill-current")} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-medium leading-none max-w-[64px] text-center">
                {item.label === 'Agenda de Consultas' ? 'Agenda de\nConsultas' : item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

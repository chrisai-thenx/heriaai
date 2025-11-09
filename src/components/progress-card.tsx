'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import type { ReactNode } from 'react';

interface ProgressCardProps {
  exercise: string;
  description: string;
  icon: ReactNode;
  dialogContent?: ReactNode;
}

export function ProgressCard({
  exercise,
  description,
  icon,
  dialogContent
}: ProgressCardProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="flex flex-col bg-card/50 backdrop-blur-xl cursor-pointer hover:bg-card/70 transition-colors border-white/10">
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                {icon}
              </div>
              <div>
                <CardTitle className="font-headline">{exercise}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </div>
            </div>
          </CardHeader>
        </Card>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-headline">{exercise}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="py-4">
            {dialogContent}
        </div>
      </DialogContent>
    </Dialog>
  );
}

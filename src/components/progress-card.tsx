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
  progress: number;
  icon: ReactNode;
}

export function ProgressCard({
  exercise,
  description,
  progress,
  icon,
}: ProgressCardProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Card className="flex flex-col bg-card/70 backdrop-blur-sm cursor-pointer hover:bg-card/90 transition-colors">
          <CardHeader>
            <CardTitle className="font-headline">{exercise}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
        </Card>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-headline">{exercise}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <p className="text-sm text-muted-foreground">
            Current Progress: <span className="font-bold text-lg text-foreground">{progress}%</span>
          </p>
        </div>
        <DialogFooter>
          <Button className="w-full">
            <Plus className="mr-2 h-4 w-4" />
            Log New Set
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

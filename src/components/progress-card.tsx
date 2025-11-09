import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { TrendingUp, Plus } from "lucide-react";
import type { ReactNode } from "react";

interface ProgressCardProps {
    exercise: string;
    description: string;
    progress: number;
    icon: ReactNode;
}

export function ProgressCard({ exercise, description, progress, icon }: ProgressCardProps) {
    return (
        <Card className="flex flex-col bg-card/70 backdrop-blur-sm">
            <CardHeader className="flex-row items-start gap-4 space-y-0">
                <div className="p-3 rounded-lg bg-primary/20 text-primary">
                    {icon}
                </div>
                <div className="flex-1">
                    <CardTitle className="font-headline">{exercise}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="h-5 w-5 text-accent" />
                    <p className="text-sm text-muted-foreground">
                        <span className="font-bold text-lg text-foreground">{progress}%</span> complete
                    </p>
                </div>
                <Progress value={progress} className="h-2" />
            </CardContent>
            <CardFooter>
                <Button className="w-full" variant="secondary">
                    <Plus className="mr-2 h-4 w-4" />
                    Log New Set
                </Button>
            </CardFooter>
        </Card>
    )
}

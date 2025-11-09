import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dumbbell, Scale, Ruler, Gift } from 'lucide-react';

interface UserInfoCardProps {
    age: number;
    height: number;
    weight: number;
    fitnessLevel: string;
}

export function UserInfoCard({ age, height, weight, fitnessLevel }: UserInfoCardProps) {
    const stats = [
        { icon: Gift, label: 'Age', value: `${age} yrs` },
        { icon: Ruler, label: 'Height', value: `${height} cm` },
        { icon: Scale, label: 'Weight', value: `${weight} kg` },
        { icon: Dumbbell, label: 'Level', value: fitnessLevel },
    ]
    return (
        <Card className="overflow-hidden bg-card/50 backdrop-blur-xl border-white/10">
            <CardHeader>
                <CardTitle className="font-headline text-xl">Your Stats</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    {stats.map(stat => (
                        <div key={stat.label} className="flex flex-col items-center justify-center p-4 rounded-lg bg-background/80 border border-white/10">
                            <div className="p-3 rounded-full bg-primary/10 mb-2">
                                <stat.icon className="h-6 w-6 text-primary"/>
                            </div>
                            <p className="text-2xl font-bold">{stat.value}</p>
                            <p className="text-sm text-muted-foreground">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}

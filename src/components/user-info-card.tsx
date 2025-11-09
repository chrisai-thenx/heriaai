'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dumbbell, Scale, Ruler, Gift, Pencil } from 'lucide-react';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from "firebase/firestore";
import { Skeleton } from "./ui/skeleton";
import { Button } from "./ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { EditProfileForm } from "./edit-profile-form";

interface UserInfoCardProps {
    age?: number;
    height?: number;
    weight?: number;
    fitnessLevel?: string;
}

export function UserInfoCard({ age, height, weight, fitnessLevel }: UserInfoCardProps) {
    const { firestore } = useFirebase();
    const { user } = useUser();
    
    const userProfileRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid, 'userProfile', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading } = useDoc<{
        age: number;
        heightCm: number;
        weightKg: number;
        fitnessLevel: string;
    }>(userProfileRef);

    const displayAge = userProfile?.age ?? age;
    const displayHeight = userProfile?.heightCm ?? height;
    const displayWeight = userProfile?.weightKg ?? weight;
    const displayFitnessLevel = userProfile?.fitnessLevel ?? fitnessLevel;

    const stats = [
        { icon: Gift, label: 'Age', value: displayAge ? `${displayAge} yrs` : 'N/A' },
        { icon: Ruler, label: 'Height', value: displayHeight ? `${displayHeight} cm` : 'N/A' },
        { icon: Scale, label: 'Weight', value: displayWeight ? `${displayWeight} kg` : 'N/A' },
        { icon: Dumbbell, label: 'Level', value: displayFitnessLevel ?? 'N/A' },
    ];
    
    return (
        <Dialog>
            <Card className="overflow-hidden bg-card/50 backdrop-blur-xl border-white/10">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="font-headline text-xl">Your Stats</CardTitle>
                    <DialogTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <Pencil className="h-4 w-4" />
                            <span className="sr-only">Edit Profile</span>
                        </Button>
                    </DialogTrigger>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {[...Array(4)].map((_, i) => (
                               <div key={i} className="flex flex-col items-center justify-center p-4 rounded-lg bg-background/80 border border-white/10 space-y-2">
                                    <Skeleton className="h-10 w-10 rounded-full" />
                                    <Skeleton className="h-6 w-20" />
                                    <Skeleton className="h-4 w-12" />
                                </div>
                            ))}
                        </div>
                    ) : (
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
                    )}
                </CardContent>
            </Card>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle className="font-headline">Edit Your Profile</DialogTitle>
                </DialogHeader>
                <EditProfileForm userProfile={userProfile} />
            </DialogContent>
        </Dialog>
    )
}

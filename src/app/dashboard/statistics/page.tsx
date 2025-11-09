'use client';

import { useMemo } from 'react';
import { doc } from 'firebase/firestore';
import { useFirebase, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { muscleUpProgression, ProgressionExercise } from '@/lib/progression';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

interface RecommendationDoc {
    baselineReps?: Record<string, number>;
}

export default function StatisticsPage() {
    const { firestore } = useFirebase();
    const { user } = useUser();

    const recommendationRef = useMemoFirebase(() => {
        if (!user) return null;
        // We check the 'muscle-up' progression document for baselines
        return doc(firestore, 'users', user.uid, 'recommendedExercises', 'muscle-up');
    }, [firestore, user]);

    const { data: recommendationDoc, isLoading } = useDoc<RecommendationDoc>(recommendationRef);

    const allExercises = useMemo(() => Object.values(muscleUpProgression), []);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-4xl font-bold font-headline tracking-tighter">Your Statistics</h1>
                <p className="text-muted-foreground">A summary of your maximum repetitions for each tested exercise.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Muscle-Up Progression</CardTitle>
                    <CardDescription>Your recorded "top" performance for each exercise in the progression.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Exercise</TableHead>
                                <TableHead className="text-right">Max Reps/Time</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading && [...Array(5)].map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-5 w-3/4" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-5 w-1/4 ml-auto" /></TableCell>
                                </TableRow>
                            ))}
                            {!isLoading && allExercises.map((exercise: ProgressionExercise) => {
                                const maxReps = recommendationDoc?.baselineReps?.[exercise.id];
                                return (
                                    <TableRow key={exercise.id}>
                                        <TableCell className="font-medium">{exercise.name}</TableCell>
                                        <TableCell className="text-right">
                                            {maxReps !== undefined ? (
                                                <span className="font-mono text-lg">{maxReps} <span className="text-sm text-muted-foreground">{exercise.unit}</span></span>
                                            ) : (
                                                <Badge variant="outline">Not tested</Badge>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}

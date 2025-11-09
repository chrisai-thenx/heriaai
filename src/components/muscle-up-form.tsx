'use client';

import { useState, useEffect }from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { useFirebase, useUser, setDocumentNonBlocking, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Progress } from './ui/progress';
import { calculateXPandLevel } from '@/lib/xp';
import { muscleUpProgression, ProgressionExercise } from '@/lib/progression';

const formSchema = z.object({
  reps: z.coerce.number().min(0, { message: 'Please enter a valid number.' }),
});

type Rating = 'up' | 'down' | null;

interface RecommendationDoc {
    id: string;
    recommendationOutput: string | null;
    level: number;
    totalXP: number;
    xpProgress: number;
    xpToNext: number;
    baselineReps?: Record<string, number>;
}

interface UserProfileDoc {
    age: number;
    heightCm: number;
    weightKg: number;
    fitnessLevel: string;
    isInjured?: boolean;
}

export function MuscleUpForm() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submittingCompletion, setSubmittingCompletion] = useState(false);
  const [localRecommendation, setLocalRecommendation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rating, setRating] = useState<Rating>(null);
  const [isRetesting, setIsRetesting] = useState(false);

  const recommendationRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'recommendedExercises', 'muscle-up');
  }, [firestore, user]);

  const userProfileRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'userProfile', user.uid);
  }, [firestore, user]);

  const { data: savedRecommendationDoc, isLoading: isLoadingRecommendation } = useDoc<RecommendationDoc>(recommendationRef);
  const { data: userProfileDoc, isLoading: isLoadingUserProfile } = useDoc<UserProfileDoc>(userProfileRef);

  const recommendation = localRecommendation ?? savedRecommendationDoc?.recommendationOutput ?? null;
  const currentLevel = savedRecommendationDoc?.level ?? 1;
  const currentExercise: ProgressionExercise = muscleUpProgression[currentLevel] || muscleUpProgression[1];
  
  const hasBaselineForCurrentExercise = !!(savedRecommendationDoc?.baselineReps && savedRecommendationDoc.baselineReps[currentExercise.id]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      reps: 0,
    },
  });

  const fetchNewRecommendation = async (input?: { reps: number }) => {
    if (!user || !recommendationRef || !userProfileDoc) {
      setError("You must be logged in and have a user profile to get a recommendation.");
      return;
    }
  
    setLoading(true);
    setLocalRecommendation(null);
    setError(null);
    setRating(null);
    if(isRetesting) setIsRetesting(false);
  
    try {
      const isFirstTimeEver = !savedRecommendationDoc;
      const body = {
        exercise: currentExercise.name,
        reps: input ? input.reps : (savedRecommendationDoc?.baselineReps?.[currentExercise.id] || 0),
        level: currentLevel,
        age: userProfileDoc.age,
        height: userProfileDoc.heightCm,
        weight: userProfileDoc.weightKg,
        fitnessLevel: userProfileDoc.fitnessLevel,
        isInjured: userProfileDoc.isInjured ?? false,
      };

      const response = await fetch('https://heriaproai.app.n8n.cloud/webhook-test/c8aa10ca-8936-4278-a95e-3365197058f7', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
  
      if (!response.ok) {
        throw new Error('Failed to fetch');
      }
  
      const resultText = await response.text();
      
      if (resultText) {
        setLocalRecommendation(resultText);

        let dataToSave: Partial<RecommendationDoc> & { userId: string } = {
            id: 'muscle-up',
            userId: user.uid,
            exerciseName: "Muscle Ups",
            recommendationOutput: resultText,
            recommendationDate: serverTimestamp(),
        };

        if (isFirstTimeEver) {
            dataToSave = {
                ...dataToSave,
                level: 1,
                totalXP: 0,
                xpProgress: 0,
                xpToNext: 100,
            }
        }
        
        if (input) {
            dataToSave.baselineReps = {
                ...savedRecommendationDoc?.baselineReps,
                [currentExercise.id]: input.reps,
            }
        }

        setDocumentNonBlocking(recommendationRef, dataToSave, { merge: true });
  
      } else {
        throw new Error('Could not get a recommendation from the response.');
      }
  
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const shouldFetch = !isLoadingRecommendation && 
                        !isLoadingUserProfile &&
                        savedRecommendationDoc && 
                        userProfileDoc &&
                        hasBaselineForCurrentExercise && 
                        !localRecommendation;

    if (shouldFetch) {
        fetchNewRecommendation();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoadingRecommendation, isLoadingUserProfile, savedRecommendationDoc, userProfileDoc, hasBaselineForCurrentExercise]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    await fetchNewRecommendation({reps: values.reps});
  }

  const handleCompleteExercise = async () => {
    if (!rating || !user || !recommendationRef || !savedRecommendationDoc || !userProfileDoc) return;
    
    setSubmittingCompletion(true);
    setError(null);
    setLocalRecommendation(null);

    const currentXP = savedRecommendationDoc.totalXP ?? 0;
    const { xpGain, ...newProgress } = calculateXPandLevel(currentXP, rating);

    try {
        const response = await fetch('https://heriaproai.app.n8n.cloud/webhook-test/c8aa10ca-8936-4278-a95e-3365197058f7', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                recommendation: savedRecommendationDoc.recommendationOutput,
                rating,
                level: newProgress.level,
                age: userProfileDoc.age,
                height: userProfileDoc.heightCm,
                weight: userProfileDoc.weightKg,
                fitnessLevel: userProfileDoc.fitnessLevel,
                isInjured: userProfileDoc.isInjured ?? false,
            }),
        });

        if (!response.ok) {
            throw new Error('Failed to fetch');
        }

        const resultText = await response.text();
        setLocalRecommendation(resultText);

        setDocumentNonBlocking(recommendationRef, {
            recommendationOutput: resultText,
            recommendationDate: serverTimestamp(),
            ...newProgress,
        }, { merge: true });

        toast({
            title: `+${xpGain} XP!`,
            description: "Great work! Here's your next progression.",
        });

    } catch (err: any) {
        setError(err.message || 'An unexpected error occurred.');
    } finally {
        setSubmittingCompletion(false);
        setRating(null);
    }
  };
  
  const handleReturnToPrevious = () => {
    setError(null);
    setLocalRecommendation(null); 
  };
  
  const showBaselineForm = !isLoadingRecommendation && (!savedRecommendationDoc || !hasBaselineForCurrentExercise);

  const level = savedRecommendationDoc?.level ?? 1;
  const currentXP = savedRecommendationDoc?.xpProgress ?? 0;
  const xpToNext = savedRecommendationDoc?.xpToNext ?? 100;
  const progressPercent = (currentXP / xpToNext) * 100;
  const baselineRepsForCurrent = savedRecommendationDoc?.baselineReps?.[currentExercise.id];


  return (
    <div>
      {showBaselineForm || isRetesting ? (
         <Card>
            <CardHeader>
                <CardTitle className="font-headline">
                  {isRetesting ? 'Update Your Max' : 'New Level Unlocked'}
                </CardTitle>
                <CardDescription>
                  To give you the best recommendations for <strong>{currentExercise.name}</strong>, we need to know your current strength.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="reps"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>How many {currentExercise.name} ({currentExercise.unit}) can you perform?</FormLabel>
                            <FormControl>
                            <Input type="number" placeholder="e.g. 5" {...field} disabled={loading || isLoadingUserProfile} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <div className="flex gap-2">
                        {isRetesting && <Button type="button" variant="outline" onClick={() => setIsRetesting(false)} disabled={loading}>Cancel</Button>}
                        <Button type="submit" className="w-full" disabled={loading || isLoadingUserProfile}>
                            {loading || isLoadingUserProfile ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Get Recommendation'}
                        </Button>
                    </div>
                    </form>
                </Form>
            </CardContent>
        </Card>
      ) : (
        <Card className="text-center">
            <CardHeader>
                 <div className="flex justify-between items-center">
                    <div>
                        <h3 className="text-xl font-semibold tracking-tight font-headline text-left">New Unlocked: {currentExercise.name}</h3>
                        {baselineRepsForCurrent !== undefined && (
                            <p className="text-sm text-muted-foreground text-left">
                                Your top: {baselineRepsForCurrent} {currentExercise.unit}
                            </p>
                        )}
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setIsRetesting(true)}>Re-test</Button>
                 </div>
            </CardHeader>
            <CardContent>
                {loading || isLoadingRecommendation || isLoadingUserProfile ? (
                    <div className="flex justify-center items-center h-48">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : error ? (
                    <div className="space-y-4 py-8">
                        <p className="text-destructive">{error}</p>
                        <Button variant="outline" onClick={handleReturnToPrevious}>Return to the previous exercise</Button>
                    </div>
                ) : (
                    <>
                        <div className="space-y-2 mb-6">
                            <p className="text-6xl font-bold">Level {level}</p>
                            <Progress value={progressPercent} className="h-2 my-1" />
                            <p className="text-xs text-muted-foreground">{currentXP.toLocaleString()} / {xpToNext.toLocaleString()} XP</p>
                        </div>
                        <p className="text-lg font-medium bg-secondary/30 p-4 rounded-md border">{recommendation}</p>
                    </>
                )}
            </CardContent>
            {!loading && !error && recommendation && (
                <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">How did that feel?</p>
                    <div className="flex justify-center gap-4 mb-6">
                        <Button
                        variant={rating === 'up' ? 'default' : 'outline'}
                        size="icon"
                        className={cn("h-16 w-16 rounded-full transition-all duration-200", rating === 'up' && 'scale-110 ring-2 ring-primary ring-offset-2 ring-offset-background')}
                        onClick={() => setRating('up')}
                        >
                            <ThumbsUp />
                        </Button>
                        <Button
                        variant={rating === 'down' ? 'destructive' : 'outline'}
                        size="icon"
                        className={cn("h-16 w-16 rounded-full transition-all duration-200", rating === 'down' && 'scale-110 ring-2 ring-destructive ring-offset-2 ring-offset-background')}
                        onClick={() => setRating('down')}
                        >
                            <ThumbsDown />
                        </Button>
                    </div>
                    
                    <Button onClick={handleCompleteExercise} disabled={!rating || submittingCompletion} className="w-full">
                        {submittingCompletion ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Complete Exercise'}
                    </Button>
                </CardContent>
            )}
        </Card>
      )}
    </div>
  );
}

    
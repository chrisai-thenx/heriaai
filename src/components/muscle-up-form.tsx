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

const formSchema = z.object({
  pullups: z.coerce.number().min(0, { message: 'Please enter a valid number.' }),
});

type Rating = 'up' | 'down' | null;

export function MuscleUpForm() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submittingCompletion, setSubmittingCompletion] = useState(false);
  const [localRecommendation, setLocalRecommendation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [rating, setRating] = useState<Rating>(null);

  const recommendationRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'recommendedExercises', 'muscle-up');
  }, [firestore, user]);

  const { data: savedRecommendationDoc, isLoading: isLoadingRecommendation } = useDoc<{ recommendationOutput: string | null }>(recommendationRef);

  const recommendation = localRecommendation ?? savedRecommendationDoc?.recommendationOutput ?? null;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pullups: 0,
    },
  });

  const fetchNewRecommendation = async (input?: { pullups: number }) => {
    if (!user || !recommendationRef) {
      setError("You must be logged in to get a recommendation.");
      return;
    }
  
    setLoading(true);
    setLocalRecommendation(null);
    setError(null);
    setRating(null);
  
    try {
      // The webhook needs some data, even on subsequent calls.
      // We'll send the last known pull-up count if available, or a default.
      const body = input ?? { pullups: form.getValues('pullups') || 0 };

      const response = await fetch('https://heriaproai.app.n8n.cloud/webhook-test/c8aa10ca-8936-4278-a95e-3365197058f7', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      });
  
      if (!response.ok) {
        throw new Error('Something went wrong. Please try again.');
      }
  
      const resultText = await response.text();
      
      if (resultText) {
        setLocalRecommendation(resultText);
        // Save to Firestore. This also establishes the doc for the "first time" check.
        const recommendationData = {
          id: 'muscle-up',
          userId: user.uid,
          exerciseName: "Muscle Ups",
          recommendationOutput: resultText,
          recommendationDate: serverTimestamp(),
        };
        setDocumentNonBlocking(recommendationRef, recommendationData, { merge: true });
  
      } else {
        throw new Error('Could not get a recommendation from the response.');
      }
  
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }

  // Effect to fetch a new recommendation if it's not the user's first time.
  useEffect(() => {
    // Only run when the initial data has been loaded and it's NOT the first time.
    // `savedRecommendationDoc` will be an object if the doc exists.
    // It will be `null` if the document has never been created.
    if (!isLoadingRecommendation && savedRecommendationDoc) {
        fetchNewRecommendation();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoadingRecommendation]); // Depends on the result from Firestore

  const resetFormState = () => {
    setLocalRecommendation(null);
    setRating(null);
    setError(null);
    form.reset();
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    await fetchNewRecommendation(values);
  }

  const handleCompleteExercise = async () => {
    setSubmittingCompletion(true);
    setError(null);
    try {
        const response = await fetch('https://heriaproai.app.n8n.cloud/webhook-test/c8aa10ca-8936-4278-a95e-3365197058f7', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                exerciseRecommendation: recommendation,
                rating: rating,
                completed: true,
                userId: user?.uid,
            }),
        });

        if (!response.ok) {
            throw new Error('Failed to submit completion. Please try again.');
        }

        toast({
            title: "Exercise Completed!",
            description: "Great work! Your progress has been noted.",
        });
        
        // Reset to fetch a new recommendation for the next view.
        resetFormState();
        await fetchNewRecommendation();


    } catch (err: any) {
        setError(err.message || "An unexpected error occurred while submitting.");
        toast({
            variant: "destructive",
            title: "Submission Failed",
            description: err.message || "Could not submit your completion.",
        });
    } finally {
        setSubmittingCompletion(false);
    }
  };

  const renderRecommendation = () => {
    // Show loader if we are fetching a new recommendation on load or after completion
    if (loading) {
      return <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />;
    }

    if (!recommendation) {
        // This case should now only be seen briefly or on error
        return <p className="text-muted-foreground">No recommendation available.</p>;
    }

    return (
        <div className="space-y-6 text-left">
            <div>
                <h3 className="font-semibold text-muted-foreground">Your Recommended Exercise</h3>
                <p className="text-primary font-bold text-lg">{recommendation}</p>
            </div>
            
            <div className="space-y-4">
                <label className="font-semibold text-muted-foreground text-sm">Rate this recommendation</label>
                <div className="flex items-center gap-4">
                    <Button
                        variant="outline"
                        size="icon"
                        className={cn("h-12 w-12", rating === 'up' && 'bg-green-500/20 border-green-500 text-green-500')}
                        onClick={() => setRating('up')}
                    >
                        <ThumbsUp />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon"
                        className={cn("h-12 w-12", rating === 'down' && 'bg-red-500/20 border-red-500 text-red-500')}
                        onClick={() => setRating('down')}
                    >
                        <ThumbsDown />
                    </Button>
                </div>
            </div>

            <Button onClick={handleCompleteExercise} className="w-full" disabled={submittingCompletion || !rating}>
                {submittingCompletion && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Complete Exercise
            </Button>
        </div>
    );
  }
  
  // Show the pull-up form ONLY if data is loaded and the recommendation doc doesn't exist yet.
  const showForm = !isLoadingRecommendation && !savedRecommendationDoc;

  // We are on a subsequent visit if the doc exists and there is no local recommendation yet (or we are loading a new one).
  const showRecommendation = !isLoadingRecommendation && (!!savedRecommendationDoc || !!localRecommendation);

  return (
    <div>
      {isLoadingRecommendation ? (
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
      ) : showForm ? (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="pullups"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>How many pull-ups you can perform?</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="Enter a number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Get Recommendation
            </Button>
          </form>
        </Form>
      ) : showRecommendation ? (
        <Card className="bg-background/80 border-white/10 text-center">
            <CardHeader>
                <CardTitle className="font-headline text-lg">Your Recommendation</CardTitle>
                <CardDescription>Based on your current strength.</CardDescription>
            </CardHeader>
            <CardContent>
                {renderRecommendation()}
            </CardContent>
        </Card>
      ) : (
        // This is a fallback case, e.g. after first-time submission before the subsequent useEffect kicks in
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
      )}
      {error && <p className="text-destructive text-sm mt-4 text-center">{error}</p>}
    </div>
  );
}

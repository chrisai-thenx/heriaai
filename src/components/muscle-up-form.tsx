'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { useFirebase, useUser, setDocumentNonBlocking, useDoc, useMemoFirebase } from '@/firebase';
import { doc, serverTimestamp } from 'firebase/firestore';

const formSchema = z.object({
  pullups: z.coerce.number().min(0, { message: 'Please enter a valid number.' }),
});

export function MuscleUpForm() {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [localRecommendation, setLocalRecommendation] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recommendationRef = useMemoFirebase(() => {
    if (!user) return null;
    // This creates a ref to a specific document for the muscle-up recommendation
    return doc(firestore, 'users', user.uid, 'recommendedExercises', 'muscle-up');
  }, [firestore, user]);

  const { data: savedRecommendation, isLoading: isLoadingRecommendation } = useDoc<{ recommendationOutput: string }>(recommendationRef);

  const recommendation = localRecommendation ?? savedRecommendation?.recommendationOutput ?? null;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pullups: 0,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !recommendationRef) {
      setError("You must be logged in to get a recommendation.");
      return;
    }

    setLoading(true);
    setLocalRecommendation(null);
    setError(null);
    try {
      const response = await fetch('https://heriaproai.app.n8n.cloud/webhook-test/c8aa10ca-8936-4278-a95e-3365197058f7', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pullups: values.pullups,
        }),
      });

      if (!response.ok) {
        throw new Error('Something went wrong. Please try again.');
      }

      const resultText = await response.text();
      
      if (resultText) {
        setLocalRecommendation(resultText);
        // Save to Firestore
        const recommendationData = {
          id: 'muscle-up', // a stable ID for this recommendation type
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

  const renderRecommendation = () => {
    if (isLoadingRecommendation) {
        return <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />;
    }

    if (!recommendation) return null;

    return (
        <div className="space-y-3 text-left">
            <div>
                <h3 className="font-semibold text-muted-foreground">Recommendation</h3>
                <p className="text-primary font-bold text-lg">{recommendation}</p>
            </div>
        </div>
    );
  }
  
  const showForm = !recommendation && !isLoadingRecommendation;

  return (
    <div>
      {showForm ? (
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
      ) : (
        <Card className="bg-background/80 border-white/10 text-center">
            <CardHeader>
                <CardTitle className="font-headline text-lg">Your Recommendation</CardTitle>
                <CardDescription>Based on your current pull-up strength.</CardDescription>
            </CardHeader>
            <CardContent>
                {renderRecommendation()}
                <Button onClick={() => setLocalRecommendation(null)} className="mt-6 w-full" variant="outline">
                    Check Again
                </Button>
            </CardContent>
        </Card>
      )}
      {error && <p className="text-destructive text-sm mt-4">{error}</p>}
    </div>
  );
}

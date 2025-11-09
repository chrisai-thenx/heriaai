'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';

const formSchema = z.object({
  pullups: z.coerce.number().min(0, { message: 'Please enter a valid number.' }),
});

export function MuscleUpForm() {
  const [loading, setLoading] = useState(false);
  const [recommendation, setRecommendation] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pullups: 0,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setRecommendation(null);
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

      const result = await response.json();
      
      if (result) {
        setRecommendation(result);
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
    if (!recommendation) return null;

    // Handle new structure: { "recommended_exercise": { ... } }
    if (recommendation.recommended_exercise) {
        const { level, exercise, variation, reason } = recommendation.recommended_exercise;
        return (
            <div className="space-y-3 text-left">
                {exercise && <div>
                    <h3 className="font-semibold text-muted-foreground">Recommended Exercise</h3>
                    <p className="text-primary font-bold text-2xl">{exercise}</p>
                </div>}
                {level && <div>
                    <h3 className="font-semibold text-muted-foreground">Level</h3>
                    <p>{level}</p>
                </div>}
                {variation && <div>
                    <h3 className="font-semibold text-muted-foreground">Variation</h3>
                    <p>{variation}</p>
                </div>}
                {reason && <div>
                    <h3 className="font-semibold text-muted-foreground">Reason</h3>
                    <p className="text-sm">{reason}</p>
                </div>}
            </div>
        );
    }

    // Fallback for previous structures, to be safe
    if (recommendation.recommended) {
        return <p className="text-primary font-bold text-2xl">{recommendation.recommended}</p>;
    }
    
    if (recommendation['Recommended Exercise']) {
        return (
            <div className="space-y-2 text-left">
                <div>
                    <h3 className="font-semibold text-muted-foreground">Recommended Exercise</h3>
                    <p className="text-primary font-bold text-2xl">{recommendation['Recommended Exercise']}</p>
                </div>
                {recommendation.Variation && (
                    <div>
                        <h3 className="font-semibold text-muted-foreground">Variation</h3>
                        <p>{recommendation.Variation}</p>
                    </div>
                )}
                 {recommendation.Level && (
                    <div>
                        <h3 className="font-semibold text-muted-foreground">Level</h3>
                        <p>{recommendation.Level}</p>
                    </div>
                )}
                {recommendation.Reason && (
                    <div>
                        <h3 className="font-semibold text-muted-foreground">Reason</h3>
                        <p>{recommendation.Reason}</p>
                    </div>
                )}
            </div>
        )
    }

    return <p>Could not parse the recommendation. Please try again.</p>;
  }

  return (
    <div>
      {!recommendation ? (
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
                <Button onClick={() => setRecommendation(null)} className="mt-6 w-full" variant="outline">
                    Check Again
                </Button>
            </CardContent>
        </Card>
      )}
      {error && <p className="text-destructive text-sm mt-4">{error}</p>}
    </div>
  );
}

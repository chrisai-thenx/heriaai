'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

const formSchema = z.object({
  pullups: z.coerce.number().min(0, { message: 'Please enter a valid number.' }),
});

export function MuscleUpForm() {
  const [loading, setLoading] = useState(false);
  const [nextExercise, setNextExercise] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      pullups: 0,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setLoading(true);
    setNextExercise(null);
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
      
      // Assuming n8n returns a JSON with a key like "next_exercise"
      if (result.next_exercise) {
        setNextExercise(result.next_exercise);
      } else {
        throw new Error('Could not get the next exercise from the response.');
      }

    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {!nextExercise ? (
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
        <Card className="bg-background/80 border-white/10">
            <CardHeader>
                <CardTitle className="font-headline text-lg">Your Next Recommended Exercise</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-primary font-bold text-2xl">{nextExercise}</p>
                <Button onClick={() => setNextExercise(null)} className="mt-4 w-full" variant="outline">
                    Check Again
                </Button>
            </CardContent>
        </Card>
      )}
      {error && <p className="text-destructive text-sm mt-4">{error}</p>}
    </div>
  );
}

'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useFirebase, useUser, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';


const steps = [
  { id: '01', name: 'Age', title: 'How old are you?' },
  { id: '02', name: 'Height', title: 'What is your height?' },
  { id: '03', name: 'Weight', title: 'What is your weight?' },
  { id: '04', name: 'Fitness Level', title: 'What\'s your current fitness level?' },
];

const fitnessLevels = [
    { value: 'beginner', label: 'Beginner', description: 'Just starting out or returning after a break.' },
    { value: 'intermediate', label: 'Intermediate', description: 'You work out 1-3 times a week.' },
    { value: 'advanced', label: 'Advanced', description: 'You are very consistent with your training.' },
];

export function OnboardingForm() {
  const router = useRouter();
  const { firestore } = useFirebase();
  const { user } = useUser();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    age: [30],
    height: [175],
    weight: [70],
    fitnessLevel: 'intermediate',
  });

  const handleSliderChange = (name: 'age' | 'height' | 'weight') => (value: number[]) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleRadioChange = (value: string) => {
    setFormData((prev) => ({ ...prev, fitnessLevel: value }));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Save data to firestore
      if (user) {
        const userProfileRef = doc(firestore, 'users', user.uid, 'userProfile', user.uid);
        const profileData = {
          id: user.uid,
          userId: user.uid,
          age: formData.age[0],
          heightCm: formData.height[0],
          weightKg: formData.weight[0],
          fitnessLevel: formData.fitnessLevel,
        };
        setDocumentNonBlocking(userProfileRef, profileData, { merge: true });
      }
      router.push('/dashboard');
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <Card className="w-full max-w-xl">
        <CardHeader>
            <Progress value={progress} className="h-2 mb-4" />
            <CardTitle className="font-headline">{steps[currentStep].title}</CardTitle>
            <CardDescription>Step {currentStep + 1} of {steps.length}</CardDescription>
        </CardHeader>
        <CardContent className="min-h-[220px]">
            {currentStep === 0 && (
                <div className="space-y-8 pt-4">
                    <div className="flex items-center justify-center gap-4">
                        <Slider id="age" min={16} max={100} step={1} value={formData.age} onValueChange={handleSliderChange('age')} />
                        <div className="w-24 text-center">
                            <span className="text-3xl font-bold">{formData.age[0]}</span>
                            <p className="text-sm text-muted-foreground">years</p>
                        </div>
                    </div>
                </div>
            )}
            {currentStep === 1 && (
                <div className="space-y-8 pt-4">
                     <div className="flex items-center justify-center gap-4">
                        <Slider id="height" min={120} max={220} step={1} value={formData.height} onValueChange={handleSliderChange('height')} />
                         <div className="w-24 text-center">
                            <span className="text-3xl font-bold">{formData.height[0]}</span>
                            <p className="text-sm text-muted-foreground">cm</p>
                        </div>
                    </div>
                </div>
            )}
            {currentStep === 2 && (
                <div className="space-y-8 pt-4">
                     <div className="flex items-center justify-center gap-4">
                        <Slider id="weight" min={40} max={150} step={1} value={formData.weight} onValueChange={handleSliderChange('weight')} />
                         <div className="w-24 text-center">
                            <span className="text-3xl font-bold">{formData.weight[0]}</span>
                            <p className="text-sm text-muted-foreground">kg</p>
                        </div>
                    </div>
                </div>
            )}
            {currentStep === 3 && (
                <div className="space-y-4">
                    <RadioGroup value={formData.fitnessLevel} onValueChange={handleRadioChange} className="grid grid-cols-1 gap-4">
                        {fitnessLevels.map((level) => (
                            <Label htmlFor={level.value} key={level.value} className={`flex items-center gap-4 rounded-lg border p-4 cursor-pointer hover:bg-accent/50 transition-colors ${formData.fitnessLevel === level.value ? 'border-primary bg-primary/10' : ''}`}>
                                <RadioGroupItem value={level.value} id={level.value} />
                                <div>
                                    <p className="font-semibold">{level.label}</p>
                                    <p className="text-sm text-muted-foreground">{level.description}</p>
                                </div>
                            </Label>
                        ))}
                    </RadioGroup>
                </div>
            )}
        </CardContent>
        <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={prevStep} disabled={currentStep === 0}>
                Back
            </Button>
            <Button onClick={nextStep}>
                {currentStep === steps.length - 1 ? 'Finish & Go to Dashboard' : 'Next'}
            </Button>
        </CardFooter>
    </Card>
  );
}

    
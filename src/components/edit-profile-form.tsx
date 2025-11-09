'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useFirebase, useUser, setDocumentNonBlocking } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { DialogClose } from './ui/dialog';

interface UserProfile {
    age: number;
    heightCm: number;
    weightKg: number;
    fitnessLevel: string;
}

const fitnessLevels = [
    { value: 'beginner', label: 'Beginner', description: 'Just starting out or returning after a break.' },
    { value: 'intermediate', label: 'Intermediate', description: 'You work out 1-3 times a week.' },
    { value: 'advanced', label: 'Advanced', description: 'You are very consistent with your training.' },
];

export function EditProfileForm({ userProfile }: { userProfile: UserProfile | null }) {
  const { firestore } = useFirebase();
  const { user } = useUser();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    age: userProfile?.age ? [userProfile.age] : [30],
    height: userProfile?.heightCm ? [userProfile.heightCm] : [175],
    weight: userProfile?.weightKg ? [userProfile.weightKg] : [70],
    fitnessLevel: userProfile?.fitnessLevel || 'intermediate',
  });

  useEffect(() => {
    if (userProfile) {
        setFormData({
            age: [userProfile.age],
            height: [userProfile.heightCm],
            weight: [userProfile.weightKg],
            fitnessLevel: userProfile.fitnessLevel,
        });
    }
  }, [userProfile]);

  const handleSliderChange = (name: 'age' | 'height' | 'weight') => (value: number[]) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleRadioChange = (value: string) => {
    setFormData((prev) => ({ ...prev, fitnessLevel: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'You must be logged in to save your profile.',
        });
        return;
    }
    setLoading(true);
    
    const userProfileRef = doc(firestore, 'users', user.uid, 'userProfile', user.uid);
    const profileData = {
      age: formData.age[0],
      heightCm: formData.height[0],
      weightKg: formData.weight[0],
      fitnessLevel: formData.fitnessLevel,
    };

    try {
        setDocumentNonBlocking(userProfileRef, profileData, { merge: true });
        toast({
            title: 'Profile Updated',
            description: 'Your information has been saved successfully.',
        });
    } catch (error) {
        console.error("Failed to update profile:", error);
        toast({
            variant: 'destructive',
            title: 'Update Failed',
            description: 'An unexpected error occurred. Please try again.',
        });
    } finally {
        setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-8 pt-4">
            <div className="space-y-4">
                <Label>Age</Label>
                <div className="flex items-center justify-center gap-4">
                    <Slider id="age" min={16} max={100} step={1} value={formData.age} onValueChange={handleSliderChange('age')} />
                    <div className="w-24 text-center">
                        <span className="text-3xl font-bold">{formData.age[0]}</span>
                        <p className="text-sm text-muted-foreground">years</p>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <Label>Height</Label>
                <div className="flex items-center justify-center gap-4">
                    <Slider id="height" min={120} max={220} step={1} value={formData.height} onValueChange={handleSliderChange('height')} />
                     <div className="w-24 text-center">
                        <span className="text-3xl font-bold">{formData.height[0]}</span>
                        <p className="text-sm text-muted-foreground">cm</p>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <Label>Weight</Label>
                 <div className="flex items-center justify-center gap-4">
                    <Slider id="weight" min={40} max={150} step={1} value={formData.weight} onValueChange={handleSliderChange('weight')} />
                     <div className="w-24 text-center">
                        <span className="text-3xl font-bold">{formData.weight[0]}</span>
                        <p className="text-sm text-muted-foreground">kg</p>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <Label>Fitness Level</Label>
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
        </div>

        <div className="flex justify-end gap-2">
             <DialogClose asChild>
                <Button type="button" variant="outline" >Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
            </Button>
        </div>
    </form>
  );
}

import { UserInfoCard } from '@/components/user-info-card';
import { ProgressCard } from '@/components/progress-card';
import { Dumbbell, Hand, HeartPulse, Sparkles } from 'lucide-react';
import { MuscleUpForm } from '@/components/muscle-up-form';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { InjuryForm } from '@/components/injury-form';
import { EquipmentForm } from '@/components/equipment-form';

export default function DashboardPage() {
    // Mock data, would come from user session/db in a real app
    const userData = {
        age: 30,
        height: 175,
        weight: 70,
        fitnessLevel: 'Intermediate',
    };

    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-bold font-headline tracking-tighter">Welcome Back!</h1>
                    <p className="text-muted-foreground">Here is your progress overview.</p>
                </div>
                <div className="flex gap-2">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline">
                                <HeartPulse className="mr-2 h-4 w-4" />
                                Injury
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle className="font-headline">Injury Status</DialogTitle>
                                <DialogDescription>
                                    Let us know if you are currently injured so we can adjust your plan.
                                </DialogDescription>
                            </DialogHeader>
                            <InjuryForm />
                        </DialogContent>
                    </Dialog>
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="outline">
                                <Sparkles className="mr-2 h-4 w-4" />
                                Equipment
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle className="font-headline">Your Equipment</DialogTitle>
                                <DialogDescription>
                                    Select the equipment you have available to get the best recommendations.
                                </DialogDescription>
                            </DialogHeader>
                            <EquipmentForm />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <UserInfoCard {...userData} />
            
            <div>
                <h2 className="text-2xl font-bold font-headline mb-4">Current Focus</h2>
                <div className="grid gap-6 md:grid-cols-2">
                    <ProgressCard
                        exercise="Front Lever"
                        description="Master the front lever progression."
                        icon={<Dumbbell className="w-8 h-8 text-primary" />}
                        dialogContent={<p>Front lever details coming soon!</p>}
                    />

                    <ProgressCard
                        exercise="Muscle Ups"
                        description="Achieve your first clean muscle up."
                        icon={<Hand className="w-8 h-8 text-primary" />}
                        dialogContent={<MuscleUpForm />}
                    />
                </div>
            </div>
        </div>
    );
}

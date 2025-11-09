import { UserInfoCard } from '@/components/user-info-card';
import { ProgressCard } from '@/components/progress-card';
import { Dumbbell, Hand } from 'lucide-react';
import { MuscleUpForm } from '@/components/muscle-up-form';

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
            <div>
                <h1 className="text-4xl font-bold font-headline tracking-tighter">Welcome Back!</h1>
                <p className="text-muted-foreground">Here is your progress overview.</p>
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

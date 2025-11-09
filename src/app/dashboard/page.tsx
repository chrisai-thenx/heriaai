import { UserInfoCard } from '@/components/user-info-card';
import { ProgressCard } from '@/components/progress-card';
import { Dumbbell, Hand } from 'lucide-react';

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
                        exercise="Strength"
                        description="Master the basics of bodyweight strength."
                        progress={65}
                        icon={<Dumbbell className="w-10 h-10" />}
                    />

                    <ProgressCard
                        exercise="Flexibility"
                        description="Work on your balance and core strength."
                        progress={20}
                        icon={<Hand className="w-10 h-10" />}
                    />
                </div>
            </div>
        </div>
    );
}

import { UserInfoCard } from '@/components/user-info-card';
import { ProgressCard } from '@/components/progress-card';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function DashboardPage() {
    // Mock data, would come from user session/db in a real app
    const userData = {
        age: 30,
        height: 175,
        weight: 70,
        fitnessLevel: 'Intermediate',
    };

    const pushupData = PlaceHolderImages.find(p => p.id === 'pushups');
    const handstandData = PlaceHolderImages.find(p => p.id === 'handstand');

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold font-headline">Welcome Back!</h1>
                <p className="text-muted-foreground">Here is your progress overview.</p>
            </div>

            <UserInfoCard {...userData} />
            
            <div>
                <h2 className="text-2xl font-bold font-headline mb-4">Current Focus</h2>
                <div className="grid gap-6 md:grid-cols-2">
                    {pushupData && <ProgressCard
                        exercise="Push-ups"
                        description="Master the basics of bodyweight strength."
                        progress={65}
                        imageUrl={pushupData.imageUrl}
                        imageHint={pushupData.imageHint}
                    />}

                    {handstandData && <ProgressCard
                        exercise="Handstand"
                        description="Work on your balance and core strength."
                        progress={20}
                        imageUrl={handstandData.imageUrl}
                        imageHint={handstandData.imageHint}
                    />}
                </div>
            </div>
        </div>
    );
}

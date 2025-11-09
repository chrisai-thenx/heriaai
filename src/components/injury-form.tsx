'use client';

import { useEffect, useState } from 'react';
import { useFirebase, useUser, useDoc, setDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { DialogClose } from './ui/dialog';
import { Skeleton } from './ui/skeleton';

interface UserProfile {
    isInjured?: boolean;
}

export function InjuryForm() {
    const { firestore } = useFirebase();
    const { user } = useUser();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [isInjured, setIsInjured] = useState(false);

    const userProfileRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid, 'userProfile', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileRef);

    useEffect(() => {
        if (userProfile?.isInjured !== undefined) {
            setIsInjured(userProfile.isInjured);
        }
    }, [userProfile]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'You must be logged in to update your status.',
            });
            return;
        }
        setLoading(true);

        const profileData = {
            isInjured,
        };

        try {
            setDocumentNonBlocking(userProfileRef, profileData, { merge: true });
            toast({
                title: 'Status Updated',
                description: 'Your injury status has been saved.',
            });
        } catch (error) {
            console.error("Failed to update status:", error);
            toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: 'An unexpected error occurred. Please try again.',
            });
        } finally {
            setLoading(false);
        }
    };

    if (isLoadingProfile) {
        return (
            <div className="space-y-4 py-4">
                <Skeleton className="h-10 w-full" />
                <div className="flex justify-end gap-2">
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-24" />
                </div>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6 pt-4">
            <div className="flex items-center space-x-4 rounded-md border p-4">
                <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">
                        Are you currently injured?
                    </p>
                    <p className="text-sm text-muted-foreground">
                        This will help us adjust your workout plan.
                    </p>
                </div>
                <Switch
                    checked={isInjured}
                    onCheckedChange={setIsInjured}
                    aria-readonly
                />
            </div>

            <div className="flex justify-end gap-2">
                <DialogClose asChild>
                    <Button type="button" variant="outline">Cancel</Button>
                </DialogClose>
                <DialogClose asChild>
                    <Button type="submit" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save
                    </Button>
                </DialogClose>
            </div>
        </form>
    );
}

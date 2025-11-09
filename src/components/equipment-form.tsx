'use client';

import { useEffect, useState } from 'react';
import { useFirebase, useUser, useDoc, setDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { DialogClose } from './ui/dialog';

const EQUIPMENT_OPTIONS = [
  { id: 'resistance-band', label: 'Resistance Band' },
  { id: 'dip-bars', label: 'Dip Bars' },
  { id: 'half-bar', label: 'Half-Bar' },
  { id: 'parallettes', label: 'Parallettes' },
  { id: 'weight-vest', label: 'Weight Vest' },
  { id: 'ankle-weight', label: 'Ankle Weight' },
  { id: 'dip-belt', label: 'Dip Belt' },
];

interface UserProfile {
    equipment?: Record<string, boolean>;
}

export function EquipmentForm() {
    const { firestore } = useFirebase();
    const { user } = useUser();
    const { toast } = useToast();
    const [equipment, setEquipment] = useState<Record<string, boolean>>({});
    
    const userProfileRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid, 'userProfile', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isLoadingProfile } = useDoc<UserProfile>(userProfileRef);

    useEffect(() => {
        if (userProfile?.equipment) {
            setEquipment(userProfile.equipment);
        }
    }, [userProfile]);

    const handleCheckedChange = (equipmentId: string, checked: boolean) => {
        if (!user || !userProfileRef) {
             toast({
                variant: 'destructive',
                title: 'Error',
                description: 'You must be logged in to update your equipment.',
            });
            return
        };

        const newEquipment = {
            ...equipment,
            [equipmentId]: checked,
        };
        setEquipment(newEquipment);

        setDocumentNonBlocking(userProfileRef, { equipment: newEquipment }, { merge: true });
        
        toast({
            title: 'Equipment Updated',
            description: 'Your equipment list has been saved.',
        });
    };

    if (isLoadingProfile) {
        return (
            <div className="space-y-4 py-4">
                {[...Array(EQUIPMENT_OPTIONS.length)].map((_, i) => (
                    <div key={i} className="flex items-center space-x-2">
                        <Skeleton className="h-4 w-4" />
                        <Skeleton className="h-5 w-40" />
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-4 pt-4">
            {EQUIPMENT_OPTIONS.map((item) => (
                <div key={item.id} className="flex items-center space-x-3 rounded-md border p-4">
                    <Checkbox
                        id={item.id}
                        checked={!!equipment[item.id]}
                        onCheckedChange={(checked) => handleCheckedChange(item.id, !!checked)}
                    />
                    <label
                        htmlFor={item.id}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                        {item.label}
                    </label>
                </div>
            ))}
             <div className="flex justify-end gap-2">
                <DialogClose asChild>
                    <Button type="button">Close</Button>
                </DialogClose>
            </div>
        </div>
    );
}

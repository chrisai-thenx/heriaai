'use client';

import { useEffect, useState } from 'react';
import { useFirebase, useUser, useDoc, setDocumentNonBlocking, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
import { DialogClose } from './ui/dialog';
import { Separator } from './ui/separator';

const ALL_EQUIPMENT_ID = 'all';

const EQUIPMENT_OPTIONS = [
  { id: 'resistance-band', label: 'Resistance Band' },
  { id: 'dip-bars', label: 'Dip Bars' },
  { id: 'half-bar', label: 'Half-Bar' },
  { id: 'parallettes', label: 'Parallettes' },
  { id: 'weight-vest', label: 'Weight Vest' },
  { id: 'ankle-weight', label: 'Ankle Weight' },
  { id: 'dip-belt', label: 'Dip Belt' },
];

const OTHER_EQUIPMENT_IDS = EQUIPMENT_OPTIONS.map(opt => opt.id);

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
        if (userProfile) {
            // If equipment is undefined in the profile, default to all selected.
            if (userProfile.equipment === undefined) {
                const allSelected = OTHER_EQUIPMENT_IDS.reduce((acc, id) => {
                    acc[id] = true;
                    return acc;
                }, {} as Record<string, boolean>);
                setEquipment(allSelected);
            } else {
                setEquipment(userProfile.equipment);
            }
        }
    }, [userProfile]);

    const handleCheckedChange = (equipmentId: string, checked: boolean) => {
        if (!user || !userProfileRef) {
             toast({
                variant: 'destructive',
                title: 'Error',
                description: 'You must be logged in to update your equipment.',
            });
            return;
        }

        let newEquipmentState = { ...equipment };

        if (equipmentId === ALL_EQUIPMENT_ID) {
            // If "All" is checked/unchecked, set all other options to the same state.
            OTHER_EQUIPMENT_IDS.forEach(id => {
                newEquipmentState[id] = checked;
            });
        } else {
            // Update the specific checkbox
            newEquipmentState[equipmentId] = checked;
        }

        setEquipment(newEquipmentState);

        // Persist the changes, excluding the 'all' virtual checkbox
        const { [ALL_EQUIPMENT_ID]: _, ...equipmentToSave } = newEquipmentState;
        
        setDocumentNonBlocking(userProfileRef, { equipment: equipmentToSave }, { merge: true });
        
        toast({
            title: 'Equipment Updated',
            description: 'Your equipment list has been saved.',
        });
    };
    
    const isAllSelected = OTHER_EQUIPMENT_IDS.every(id => !!equipment[id]);

    if (isLoadingProfile) {
        return (
            <div className="space-y-4 py-4">
                <div className="flex items-center space-x-2">
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-5 w-40" />
                </div>
                <Separator />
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
            <div className="flex items-center space-x-3 rounded-md border p-4">
                <Checkbox
                    id={ALL_EQUIPMENT_ID}
                    checked={isAllSelected}
                    onCheckedChange={(checked) => handleCheckedChange(ALL_EQUIPMENT_ID, !!checked)}
                />
                <label
                    htmlFor={ALL_EQUIPMENT_ID}
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                    All Equipment
                </label>
            </div>

            <Separator />
            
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
             <div className="flex justify-end gap-2 pt-4">
                <DialogClose asChild>
                    <Button type="button">Close</Button>
                </DialogClose>
            </div>
        </div>
    );
}

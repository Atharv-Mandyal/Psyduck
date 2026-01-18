'use client';

import { Suspense, useEffect, useState, useMemo } from 'react';
import { customizeChatbot } from '@/ai/flows/ai-chatbot-customization';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bot, User, HeartPulse, Sparkles } from 'lucide-react';
import { useUser, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';

type UserProfile = {
  name: string;
  age: number;
  gender: string;
  interests: string;
}

function DashboardContent() {
  const { user, loading: userLoading } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);

  const { data: userProfile, loading: profileLoading } = useDoc<UserProfile>(userProfileRef as any);

  const [customization, setCustomization] = useState<{
    personalityTraits: string;
    behavioralTraits: string;
  } | null>(null);
  const [loadingCustomization, setLoadingCustomization] = useState(true);

  useEffect(() => {
    if (userProfile) {
      setLoadingCustomization(true);
      const { age, gender, interests } = userProfile;
      if (age && gender && interests) {
        customizeChatbot({ age, gender, interests })
          .then(setCustomization)
          .finally(() => setLoadingCustomization(false));
      } else {
        setLoadingCustomization(false);
      }
    } else {
        setLoadingCustomization(false);
    }
  }, [userProfile]);

  const parseTraits = (traits: string) => {
    if (!traits) return [];
    return traits.split(',').map((trait) => trait.trim());
  };

  const loading = userLoading || profileLoading;

  if (loading) {
    return (
       <div className="flex flex-col gap-8">
         <Skeleton className="h-10 w-1/2" />
         <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
           <Skeleton className="h-24" />
           <Skeleton className="h-24 md:col-span-2" />
         </div>
         <Skeleton className="h-64" />
      </div>
    )
  }
  
  const { name, age, gender, interests } = userProfile || { name: 'User', age: null, gender: '', interests: ''};

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">
          Welcome back, {name}!
        </h1>
        <p className="text-muted-foreground">
          Here is your personalized AI companion, ready to assist you.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Your Profile</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{name}</div>
            <p className="text-xs text-muted-foreground">
              {age ? `${age} years old, ` : ''} {gender}
            </p>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Your Interests</CardTitle>
            <Sparkles className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground italic">
              &quot;{interests}&quot;
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Bot className="h-8 w-8 text-primary" />
            <div>
              <CardTitle className="font-headline text-2xl">
                Your Custom AI Companion
              </CardTitle>
              <p className="text-muted-foreground">
                Crafted just for you based on your profile.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {loadingCustomization ? (
            <div className="space-y-4">
              <div className="h-8 w-1/4 rounded-md bg-muted animate-pulse" />
              <div className="h-12 w-full rounded-md bg-muted animate-pulse" />
              <div className="h-8 w-1/4 rounded-md bg-muted animate-pulse" />
              <div className="h-12 w-full rounded-md bg-muted animate-pulse" />
            </div>
          ) : (
            <>
              <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-2">
                  <HeartPulse className="h-5 w-5 text-accent" />
                  Personality Traits
                </h3>
                <div className="flex flex-wrap gap-2">
                  {customization?.personalityTraits &&
                    parseTraits(customization.personalityTraits).map(
                      (trait) => (
                        <Badge variant="secondary" key={trait}>
                          {trait}
                        </Badge>
                      )
                    )}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-2">
                  <Sparkles className="h-5 w-5 text-accent" />
                  Behavioral Traits
                </h3>
                <div className="flex flex-wrap gap-2">
                  {customization?.behavioralTraits &&
                    parseTraits(customization.behavioralTraits).map(
                      (trait) => (
                        <Badge variant="secondary" key={trait}>
                          {trait}
                        </Badge>
                      )
                    )}
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}


export default function DashboardPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DashboardContent />
    </Suspense>
  )
}

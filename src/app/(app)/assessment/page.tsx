'use client';

import { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { generatePersonalizedDistractionRecommendations } from '@/ai/flows/personalized-distraction-recommendations';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Lightbulb, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

const assessmentQuestions = [
  {
    id: 'q1',
    text: 'Over the last week, how often have you felt optimistic about the future?',
    options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'],
  },
  {
    id: 'q2',
    text: 'How often have you felt relaxed and at ease?',
    options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'],
  },
  {
    id: 'q3',
    text: 'How interested have you been in your daily activities?',
    options: ['Not at all', 'Slightly', 'Moderately', 'Very', 'Extremely'],
  },
];

type FormData = {
  [key: string]: string;
};

export default function AssessmentPage() {
  const { control, handleSubmit } = useForm<FormData>();
  const [recommendations, setRecommendations] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data: FormData) => {
    setIsLoading(true);
    setRecommendations(null);

    const assessmentResults = Object.entries(data)
      .map(([key, value]) => {
        const question = assessmentQuestions.find((q) => q.id === key);
        return `${question?.text} - Answer: ${value}`;
      })
      .join('\n');
    
    // In a real app, user preferences would come from their profile.
    const userPreferences = 'User enjoys calm, creative, and outdoor activities.';

    try {
      const result = await generatePersonalizedDistractionRecommendations({
        preferences: userPreferences,
        assessmentResults: assessmentResults,
      });
      setRecommendations(result.recommendations);
    } catch (error) {
      console.error('Error generating recommendations:', error);
      setRecommendations('Sorry, we couldn\'t generate recommendations at this time.');
    } finally {
      setIsLoading(false);
    }
  };

  const parseRecommendations = (recString: string | null) => {
    if (!recString) return [];
    // AI might return "Recommendations: item1, item2, item3"
    const cleanedString = recString.replace(/^recommendations:\s*/i, '');
    return cleanedString.split(',').map(s => s.trim());
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Well-Being Check-in</h1>
        <p className="text-muted-foreground">
          Answer a few questions to help us understand how you're feeling.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardHeader>
            <CardTitle>Quick Assessment</CardTitle>
            <CardDescription>
              Your answers are private and help us personalize your experience.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {assessmentQuestions.map((question) => (
              <div key={question.id}>
                <Label className="font-semibold">{question.text}</Label>
                <Controller
                  name={question.id}
                  control={control}
                  defaultValue=""
                  rules={{ required: true }}
                  render={({ field }) => (
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1 mt-2"
                    >
                      {question.options.map((option) => (
                        <div key={option} className="flex items-center space-x-3">
                          <RadioGroupItem value={option} id={`${question.id}-${option}`} />
                          <Label htmlFor={`${question.id}-${option}`} className="font-normal">{option}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                />
              </div>
            ))}
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? 'Analyzing...' : 'Get My Recommendations'}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {isLoading && (
         <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="text-primary" />
              Generating Your Recommendations...
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
             <Skeleton className="h-8 w-3/4" />
             <Skeleton className="h-8 w-1/2" />
             <Skeleton className="h-8 w-2/3" />
          </CardContent>
        </Card>
      )}

      {recommendations && (
        <Card className="bg-accent/20 border-accent">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-3">
              <Sparkles className="text-accent" />
              Personalized Distractions
            </CardTitle>
            <CardDescription>
              Here are a few activities you might enjoy based on your check-in:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
                {parseRecommendations(recommendations).map(rec => (
                    <Badge key={rec} variant="outline" className="text-lg bg-background py-1 px-3 border-accent text-accent-foreground">{rec}</Badge>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

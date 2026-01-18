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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const assessments = {
  'well-being': {
    key: 'well-being',
    tabName: 'Well-Being',
    title: 'Well-Being Check-in',
    description:
      'A quick check-in on your general state of mind and feelings.',
    questions: [
      {
        id: 'wb1',
        text: 'Over the last week, how often have you felt optimistic about the future?',
        options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'],
      },
      {
        id: 'wb2',
        text: 'How often have you felt relaxed and at ease?',
        options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'],
      },
      {
        id: 'wb3',
        text: 'How interested have you been in your daily activities?',
        options: ['Not at all', 'Slightly', 'Moderately', 'Very', 'Extremely'],
      },
      {
        id: 'wb4',
        text: 'How well have you been sleeping recently?',
        options: ['Very poorly', 'Poorly', 'Average', 'Well', 'Very Well'],
      },
      {
        id: 'wb5',
        text: 'How would you rate your energy levels throughout the day?',
        options: ['Very low', 'Low', 'Moderate', 'High', 'Very High'],
      },
    ],
  },
  stress: {
    key: 'stress',
    tabName: 'Stress & Anxiety',
    title: 'Stress & Anxiety Assessment',
    description:
      'This will help us gauge your current stress levels and feelings of anxiety.',
    questions: [
      {
        id: 'sa1',
        text: 'How often have you felt nervous, anxious, or on edge?',
        options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Constantly'],
      },
      {
        id: 'sa2',
        text: 'Not being able to stop or control worrying.',
        options: [
          'Not at all',
          'Several days',
          'More than half the days',
          'Nearly every day',
        ],
      },
      {
        id: 'sa3',
        text: 'How often have you felt overwhelmed by your responsibilities?',
        options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'],
      },
      {
        id: 'sa4',
        text: 'Feeling afraid as if something awful might happen.',
        options: [
          'Not at all',
          'Several days',
          'More than half the days',
          'Nearly every day',
        ],
      },
      {
        id: 'sa5',
        text: 'How often do you make time for relaxation or activities you enjoy?',
        options: [
          'Daily',
          'A few times a week',
          'Once a week',
          'Rarely',
          'Never',
        ],
      },
    ],
  },
  focus: {
    key: 'focus',
    tabName: 'Focus',
    title: 'Focus & Concentration Check',
    description: 'Evaluate your ability to concentrate and stay on task.',
    questions: [
      {
        id: 'fc1',
        text: 'How easily were you able to concentrate on your important tasks?',
        options: [
          'Very difficult',
          'Difficult',
          'Neutral',
          'Easy',
          'Very Easy',
        ],
      },
      {
        id: 'fc2',
        text: 'How often did you find your mind wandering during activities?',
        options: ['Constantly', 'Often', 'Sometimes', 'Rarely', 'Never'],
      },
      {
        id: 'fc3',
        text: "How would you rate your ability to finish tasks you've started?",
        options: ['Very poor', 'Poor', 'Average', 'Good', 'Excellent'],
      },
      {
        id: 'fc4',
        text: 'How would you rate your ability to filter out distractions?',
        options: ['Very poor', 'Poor', 'Average', 'Good', 'Excellent'],
      },
      {
        id: 'fc5',
        text: 'How often have you felt mentally sharp and alert?',
        options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'],
      },
    ],
  },
};

type FormData = {
  [key: string]: string;
};

type Assessment = (typeof assessments)[keyof typeof assessments];

const AssessmentForm = ({
  assessment,
  handleFormSubmit,
  isLoading,
}: {
  assessment: Assessment;
  handleFormSubmit: (data: FormData) => void;
  isLoading: boolean;
}) => {
  const { control, handleSubmit } = useForm<FormData>();
  return (
    <form onSubmit={handleSubmit(handleFormSubmit)}>
      <CardHeader>
        <CardTitle>{assessment.title}</CardTitle>
        <CardDescription>{assessment.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {assessment.questions.map((question) => (
          <div key={question.id}>
            <Label className="font-semibold">{question.text}</Label>
            <Controller
              name={question.id}
              control={control}
              defaultValue=""
              rules={{ required: 'This field is required.' }}
              render={({ field }) => (
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex flex-col space-y-1 mt-2"
                >
                  {question.options.map((option) => (
                    <div key={option} className="flex items-center space-x-3">
                      <RadioGroupItem
                        value={option}
                        id={`${question.id}-${option}`}
                      />
                      <Label
                        htmlFor={`${question.id}-${option}`}
                        className="font-normal"
                      >
                        {option}
                      </Label>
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
  );
};

export default function AssessmentPage() {
  const [recommendations, setRecommendations] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [submittedAssessment, setSubmittedAssessment] =
    useState<Assessment | null>(null);

  const onSubmit = async (data: FormData, assessment: Assessment) => {
    setIsLoading(true);
    setRecommendations(null);
    setSubmittedAssessment(assessment);

    const assessmentResults = Object.entries(data)
      .map(([key, value]) => {
        const question = assessment.questions.find((q) => q.id === key);
        return `${question?.text} - Answer: ${value}`;
      })
      .join('\n');

    const userPreferences =
      'User enjoys calm, creative, and outdoor activities.';

    try {
      const result = await generatePersonalizedDistractionRecommendations({
        preferences: userPreferences,
        assessmentResults: assessmentResults,
      });
      setRecommendations(result.recommendations);
    } catch (error) {
      console.error('Error generating recommendations:', error);
      setRecommendations(
        "Sorry, we couldn't generate recommendations at this time."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const parseRecommendations = (recString: string | null) => {
    if (!recString) return [];
    const cleanedString = recString.replace(/^recommendations:\s*/i, '');
    return cleanedString.split(',').map((s) => s.trim());
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Assessments</h1>
        <p className="text-muted-foreground">
          Choose an assessment to get personalized insights and recommendations.
        </p>
      </div>

      <Tabs defaultValue="well-being" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          {Object.values(assessments).map((assessment) => (
            <TabsTrigger key={assessment.key} value={assessment.key}>
              {assessment.tabName}
            </TabsTrigger>
          ))}
        </TabsList>

        {Object.values(assessments).map((assessment) => (
          <TabsContent key={assessment.key} value={assessment.key}>
            <Card>
              <AssessmentForm
                assessment={assessment}
                handleFormSubmit={(data) => onSubmit(data, assessment)}
                isLoading={isLoading}
              />
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      {isLoading && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="text-primary" />
              Generating Your Recommendations...
            </CardTitle>
            {submittedAssessment && (
              <CardDescription>
                Based on your '{submittedAssessment.title}' assessment.
              </CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-8 w-1/2" />
            <Skeleton className="h-8 w-2/3" />
          </CardContent>
        </Card>
      )}

      {recommendations && !isLoading && submittedAssessment && (
        <Card className="bg-accent/20 border-accent">
          <CardHeader>
            <CardTitle className="font-headline text-2xl flex items-center gap-3">
              <Sparkles className="text-accent" />
              Personalized Distractions
            </CardTitle>
            <CardDescription>
              Here are a few activities you might enjoy based on your '
              {submittedAssessment.title}' check-in:
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {parseRecommendations(recommendations).map((rec) => (
                <Badge
                  key={rec}
                  variant="outline"
                  className="text-lg bg-background py-1 px-3 border-accent text-accent-foreground"
                >
                  {rec}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

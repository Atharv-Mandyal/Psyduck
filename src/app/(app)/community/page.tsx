import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight } from 'lucide-react';

const communityHubs = [
  {
    title: 'Mindfulness & Meditation',
    description: 'Share techniques, join group sessions, and find your center with like-minded people.',
    imageId: 'community-mindfulness',
  },
  {
    title: 'Creative Corner',
    description: 'Express yourself through art, writing, and music. A space for creativity and healing.',
    imageId: 'community-creativity',
  },
  {
    title: 'Active Life',
    description: 'Connect with others who find peace and energy in physical activity and the outdoors.',
    imageId: 'community-activity',
  },
];

export default function CommunityPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Community Hubs</h1>
        <p className="text-muted-foreground">
          Connect with others who share your interests and goals.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {communityHubs.map((hub) => {
          const image = PlaceHolderImages.find((img) => img.id === hub.imageId);
          return (
            <Card key={hub.title} className="flex flex-col">
              {image && (
                <div className="aspect-video overflow-hidden rounded-t-lg">
                  <Image
                    src={image.imageUrl}
                    alt={image.description}
                    width={600}
                    height={400}
                    data-ai-hint={image.imageHint}
                    className="object-cover w-full h-full transition-transform hover:scale-105"
                  />
                </div>
              )}
              <CardHeader>
                <CardTitle>{hub.title}</CardTitle>
                <CardDescription>{hub.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow"></CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full">
                  Join Hub <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

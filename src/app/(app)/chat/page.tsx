'use client';

import { useState } from 'react';
import Image from 'next/image';
import { selectAICharacter } from '@/ai/flows/select-ai-character';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Bot, Send, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';

const aiPersonalities = [
  {
    name: 'Sage',
    description: 'A wise and supportive guide for thoughtful reflection.',
    avatarId: 'avatar-sage',
  },
  {
    name: 'Spark',
    description: 'An energetic and motivating coach to help you stay active.',
    avatarId: 'avatar-spark',
  },
  {
    name: 'Echo',
    description: 'An empathetic and understanding friend who is here to listen.',
    avatarId: 'avatar-echo',
  },
];

type Message = {
  sender: 'user' | 'bot';
  text: string;
};

export default function ChatPage() {
  const [selectedPersonality, setSelectedPersonality] = useState(
    aiPersonalities[0]
  );
  const [selectionReason, setSelectionReason] = useState<string | null>(null);
  const [loadingReason, setLoadingReason] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { sender: 'bot', text: "Hello! How can I help you today?" }
  ]);
  const [inputValue, setInputValue] = useState('');

  const handleSelectPersonality = async (personality: typeof aiPersonalities[0]) => {
    setSelectedPersonality(personality);
    setLoadingReason(true);
    setSelectionReason(null);
    try {
      const result = await selectAICharacter({
        needs: 'a supportive companion',
        availablePersonalities: aiPersonalities.map((p) => p.name),
      });
      // For demo, we'll just show the reasoning for selecting the *chosen* one.
      // A real implementation might use the flow to *decide* the best fit.
      setSelectionReason(`Psyduck chose ${personality.name} for you. ${result.reasoning}`);
    } catch (error) {
      console.error('Error selecting AI character:', error);
      setSelectionReason('Could not determine a reason for this selection.');
    } finally {
      setLoadingReason(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMessage: Message = { sender: 'user', text: inputValue };
    const botResponse: Message = { sender: 'bot', text: "I'm currently in listening mode. Thanks for sharing!" };
    
    setMessages(prev => [...prev, userMessage, botResponse]);
    setInputValue('');
  };

  return (
    <div className="grid lg:grid-cols-3 gap-8 h-full">
      <div className="lg:col-span-1 flex flex-col gap-6">
        <div>
          <h1 className="text-3xl font-bold font-headline">Meet Your AI Companions</h1>
          <p className="text-muted-foreground">
            Choose a personality that fits your needs.
          </p>
        </div>
        <div className="space-y-4">
          {aiPersonalities.map((p) => {
            const avatar = PlaceHolderImages.find(
              (img) => img.id === p.avatarId
            );
            return (
              <Card
                key={p.name}
                onClick={() => handleSelectPersonality(p)}
                className={cn(
                  'cursor-pointer transition-all hover:shadow-md',
                  selectedPersonality.name === p.name &&
                    'ring-2 ring-primary shadow-lg'
                )}
              >
                <CardHeader className="flex flex-row items-center gap-4">
                  <Avatar className="h-12 w-12">
                    {avatar && (
                      <AvatarImage src={avatar.imageUrl} alt={p.name} data-ai-hint={avatar.imageHint} />
                    )}
                    <AvatarFallback>{p.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle>{p.name}</CardTitle>
                    <CardDescription>{p.description}</CardDescription>
                  </div>
                </CardHeader>
              </Card>
            );
          })}
        </div>
        {loadingReason && <Skeleton className="h-24 w-full" />}
        {selectionReason && (
          <Alert>
            <Bot className="h-4 w-4" />
            <AlertTitle>Why this choice?</AlertTitle>
            <AlertDescription>{selectionReason}</AlertDescription>
          </Alert>
        )}
      </div>
      <div className="lg:col-span-2">
        <Card className="h-full flex flex-col">
          <CardHeader>
            <CardTitle>Chat with {selectedPersonality.name}</CardTitle>
            <CardDescription>
              This is a dedicated space for you to interact with your AI.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-grow flex flex-col gap-4 overflow-hidden">
            <div className="flex-grow overflow-y-auto pr-4 space-y-4">
              {messages.map((msg, index) => (
                <div key={index} className={cn("flex items-start gap-3", msg.sender === 'user' && 'justify-end')}>
                  {msg.sender === 'bot' && (
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={PlaceHolderImages.find(img => img.id === selectedPersonality.avatarId)?.imageUrl} />
                       <AvatarFallback>{selectedPersonality.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  )}
                  <div className={cn("max-w-xs md:max-w-md lg:max-w-lg rounded-lg px-4 py-2", msg.sender === 'bot' ? 'bg-muted' : 'bg-primary text-primary-foreground')}>
                    <p className="text-sm">{msg.text}</p>
                  </div>
                   {msg.sender === 'user' && <Avatar className="h-8 w-8"><AvatarFallback><User /></AvatarFallback></Avatar>}
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} className="flex items-center gap-2 pt-4 border-t">
              <Input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={`Message ${selectedPersonality.name}...`}
                className="flex-grow"
              />
              <Button type="submit" size="icon">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

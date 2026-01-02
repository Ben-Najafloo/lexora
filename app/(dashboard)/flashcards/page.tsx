// app/(dashboard)/flashcards/page.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CreditCard } from 'lucide-react';

export default function FlashcardsPage() {
    return (
        <div className= "space-y-6" >
        <div>
        <h1 className="text-3xl font-bold text-gray-900" > Flashcards </h1>
            < p className = "text-gray-600 mt-1" >
                Practice Italian vocabulary with interactive flashcards
                    </p>
                    </div>

                    < Card >
                    <CardContent className="flex flex-col items-center justify-center py-16" >
                        <CreditCard className="h-16 w-16 text-gray-300 mb-4" />
                            <h3 className="text-lg font-medium text-gray-900 mb-2" >
                                Coming Soon
                                    </h3>
                                    < p className = "text-sm text-gray-500 text-center max-w-md" >
                                        Flashcard feature will be available in the next phase.Stay tuned!
                                            </p>
                                            </CardContent>
                                            </Card>
                                            </div>
  );
}

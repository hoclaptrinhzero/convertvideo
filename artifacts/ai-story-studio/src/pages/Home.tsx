import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TiktokTab } from "@/components/TiktokTab";
import { TtsTab } from "@/components/TtsTab";
import { TranscribeTab } from "@/components/TranscribeTab";
import { AudioLines, FileAudio, Video } from "lucide-react";

export default function Home() {
  const [lastGeneratedStory, setLastGeneratedStory] = useState("");

  const handleStoryGenerated = (story: string) => {
    setLastGeneratedStory(story);
  };

  return (
    <div className="min-h-[100dvh] bg-background/50 relative">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute top-[20%] right-[-5%] w-[30%] h-[50%] rounded-full bg-secondary/5 blur-3xl" />
        <div className="absolute bottom-[-10%] left-[20%] w-[50%] h-[40%] rounded-full bg-accent/10 blur-3xl" />
      </div>

      <header className="w-full pt-10 pb-6 px-6 relative z-10 flex flex-col items-center">
        <div className="w-full max-w-5xl flex flex-col md:flex-row items-center gap-8 bg-white/70 backdrop-blur-md p-6 rounded-3xl shadow-sm border border-border/50">
          <div className="flex-1 space-y-3 text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">
              AI Story <span className="text-primary">Studio</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed max-w-xl mx-auto md:mx-0">
              Góc nhỏ dành cho các nhà sáng tạo biến video TikTok và âm thanh thành những câu chuyện được kể lại qua giọng đọc AI truyền cảm.
            </p>
          </div>
          <div className="w-full md:w-1/3 shrink-0 aspect-video relative rounded-2xl overflow-hidden shadow-sm">
            <img 
              src={`${import.meta.env.BASE_URL}hero.png`} 
              alt="Creator Studio" 
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </header>

      <main className="w-full max-w-5xl mx-auto px-6 pb-20 relative z-10">
        <Tabs defaultValue="tiktok" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 h-auto p-1.5 bg-white/60 backdrop-blur-md rounded-2xl border border-border/50 shadow-sm">
            <TabsTrigger value="tiktok" className="py-3 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-sm transition-all">
              <Video className="w-4 h-4 mr-2" />
              Tạo từ TikTok
            </TabsTrigger>
            <TabsTrigger value="transcribe" className="py-3 rounded-xl data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground data-[state=active]:shadow-sm transition-all">
              <FileAudio className="w-4 h-4 mr-2" />
              MP3/Video → Truyện
            </TabsTrigger>
            <TabsTrigger value="tts" className="py-3 rounded-xl data-[state=active]:bg-accent data-[state=active]:text-accent-foreground data-[state=active]:shadow-sm transition-all">
              <AudioLines className="w-4 h-4 mr-2" />
              Văn bản → Giọng nói
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="tiktok" className="mt-0 outline-none animate-in fade-in slide-in-from-bottom-4 duration-500">
            <TiktokTab onStoryGenerated={handleStoryGenerated} />
          </TabsContent>
          
          <TabsContent value="transcribe" className="mt-0 outline-none animate-in fade-in slide-in-from-bottom-4 duration-500">
            <TranscribeTab onStoryGenerated={handleStoryGenerated} />
          </TabsContent>
          
          <TabsContent value="tts" className="mt-0 outline-none animate-in fade-in slide-in-from-bottom-4 duration-500">
            <TtsTab lastGeneratedStory={lastGeneratedStory} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

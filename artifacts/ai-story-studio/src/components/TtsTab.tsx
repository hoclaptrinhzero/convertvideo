import React, { useState, useEffect } from "react";
import { useListVoices } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Download, Loader2, Mic, PlayCircle } from "lucide-react";

interface TtsTabProps {
  lastGeneratedStory: string;
}

export function TtsTab({ lastGeneratedStory }: TtsTabProps) {
  const { toast } = useToast();
  const { data: voicesData, isLoading: isLoadingVoices } = useListVoices();
  
  const [text, setText] = useState("");
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);

  // Set default voice when voices are loaded
  useEffect(() => {
    if (voicesData?.voices && voicesData.voices.length > 0 && !selectedVoice) {
      // Try to find a Vietnamese female voice first
      const vnFemale = voicesData.voices.find(v => v.language.includes("vi") && v.gender === "female");
      if (vnFemale) {
        setSelectedVoice(vnFemale.id);
      } else {
        setSelectedVoice(voicesData.voices[0].id);
      }
    }
  }, [voicesData, selectedVoice]);

  const handleUseStory = () => {
    if (!lastGeneratedStory) {
      toast({ description: "Chưa có truyện nào được tạo từ tab trước." });
      return;
    }
    setText(lastGeneratedStory);
  };

  const handleGenerateAudio = async () => {
    if (!text.trim()) {
      toast({ title: "Lỗi", description: "Vui lòng nhập nội dung cần đọc.", variant: "destructive" });
      return;
    }
    if (!selectedVoice) {
      toast({ title: "Lỗi", description: "Vui lòng chọn giọng đọc.", variant: "destructive" });
      return;
    }

    setIsGenerating(true);
    setAudioUrl(null);

    try {
      const res = await fetch(`${import.meta.env.BASE_URL}api/tts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, voice: selectedVoice })
      });

      if (!res.ok) {
        throw new Error('Failed to generate audio');
      }

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      toast({ title: "Thành công", description: "Đã tạo file âm thanh." });
    } catch (error) {
      console.error(error);
      toast({ title: "Lỗi", description: "Không thể tạo file âm thanh lúc này.", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const femaleVoices = voicesData?.voices.filter(v => v.gender === "female") || [];
  const maleVoices = voicesData?.voices.filter(v => v.gender === "male") || [];
  const neutralVoices = voicesData?.voices.filter(v => v.gender === "neutral") || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <Mic className="w-5 h-5" />
              Cấu hình Giọng đọc
            </CardTitle>
            <CardDescription>
              Biến câu chuyện của bạn thành một bản thu âm sống động
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="tts-text">Nội dung câu chuyện</Label>
                <Button variant="ghost" size="sm" onClick={handleUseStory} className="h-8 text-xs text-secondary font-medium">
                  Dùng truyện vừa tạo
                </Button>
              </div>
              <Textarea 
                id="tts-text" 
                placeholder="Nhập hoặc dán nội dung bạn muốn AI đọc vào đây..." 
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[200px] resize-none"
              />
            </div>

            <div className="space-y-2">
              <Label>Giọng AI</Label>
              <Select value={selectedVoice} onValueChange={setSelectedVoice} disabled={isLoadingVoices}>
                <SelectTrigger>
                  <SelectValue placeholder="Đang tải danh sách giọng..." />
                </SelectTrigger>
                <SelectContent>
                  {femaleVoices.length > 0 && (
                    <SelectGroup>
                      <SelectLabel className="text-muted-foreground text-xs uppercase tracking-wider">Giọng Nữ</SelectLabel>
                      {femaleVoices.map(v => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.label} <span className="text-xs text-muted-foreground opacity-70 ml-2">({v.language})</span>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                  {maleVoices.length > 0 && (
                    <SelectGroup>
                      <SelectLabel className="text-muted-foreground text-xs uppercase tracking-wider mt-2">Giọng Nam</SelectLabel>
                      {maleVoices.map(v => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.label} <span className="text-xs text-muted-foreground opacity-70 ml-2">({v.language})</span>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                  {neutralVoices.length > 0 && (
                    <SelectGroup>
                      <SelectLabel className="text-muted-foreground text-xs uppercase tracking-wider mt-2">Khác</SelectLabel>
                      {neutralVoices.map(v => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.label} <span className="text-xs text-muted-foreground opacity-70 ml-2">({v.language})</span>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  )}
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleGenerateAudio} 
              disabled={isGenerating || !text.trim()}
              className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
            >
              {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <PlayCircle className="w-4 h-4 mr-2" />}
              {isGenerating ? "Đang tạo audio..." : "Tạo audio"}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="lg:pl-6">
        <Card className="h-full border-none shadow-sm bg-gradient-to-br from-white/60 to-primary/10 backdrop-blur-sm relative overflow-hidden min-h-[400px] flex flex-col">
          <CardHeader>
            <CardTitle>Bản thu âm</CardTitle>
            <CardDescription>
              Nghe thử và tải về máy tính
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col justify-center">
            {audioUrl ? (
              <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
                <div className="p-6 bg-white/80 rounded-2xl shadow-sm border border-border/50 flex flex-col items-center gap-6">
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                    <Mic className="w-10 h-10 text-primary" />
                  </div>
                  
                  <audio controls src={audioUrl} className="w-full max-w-sm" autoPlay />
                  
                  <Button asChild variant="outline" className="w-full max-w-sm gap-2">
                    <a href={audioUrl} download="story-audio.mp3">
                      <Download className="w-4 h-4" />
                      Tải file MP3
                    </a>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center text-muted-foreground p-8">
                <div className="w-16 h-16 rounded-full bg-border/50 flex items-center justify-center mb-4">
                  <PlayCircle className="w-8 h-8 text-foreground/20" />
                </div>
                <p>Bản audio của bạn sẽ xuất hiện ở đây sau khi tạo xong</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

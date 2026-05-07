import React, { useState, useRef } from "react";
import { useGenerateStory } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Copy, FileAudio, Loader2, Sparkles, UploadCloud } from "lucide-react";

interface TranscribeTabProps {
  onStoryGenerated: (story: string) => void;
}

export function TranscribeTab({ onStoryGenerated }: TranscribeTabProps) {
  const { toast } = useToast();
  
  const [file, setFile] = useState<File | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcript, setTranscript] = useState("");
  
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("vi");
  const [length, setLength] = useState<"short" | "medium" | "long">("medium");
  const [style, setStyle] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const generateMutation = useGenerateStory();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type.startsWith('audio/') || selectedFile.type.startsWith('video/')) {
        setFile(selectedFile);
      } else {
        toast({ title: "Lỗi", description: "Chỉ chấp nhận file âm thanh hoặc video.", variant: "destructive" });
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      if (selectedFile.type.startsWith('audio/') || selectedFile.type.startsWith('video/')) {
        setFile(selectedFile);
      } else {
        toast({ title: "Lỗi", description: "Chỉ chấp nhận file âm thanh hoặc video.", variant: "destructive" });
      }
    }
  };

  const handleTranscribe = async () => {
    if (!file) {
      toast({ title: "Lỗi", description: "Vui lòng chọn file.", variant: "destructive" });
      return;
    }

    setIsTranscribing(true);
    
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`${import.meta.env.BASE_URL}api/transcribe`, {
        method: 'POST',
        body: fd
      });
      
      if (!res.ok) throw new Error('Transcription failed');
      
      const { text } = await res.json();
      setTranscript(text);
      toast({ title: "Thành công", description: "Đã trích xuất văn bản từ file." });
    } catch (err) {
      console.error(err);
      toast({ title: "Lỗi", description: "Không thể trích xuất văn bản.", variant: "destructive" });
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleGenerate = () => {
    if (!topic) {
      toast({ title: "Lỗi", description: "Vui lòng nhập chủ đề", variant: "destructive" });
      return;
    }
    
    generateMutation.mutate(
      {
        data: {
          topic,
          description,
          sourceText: transcript,
          language,
          length,
          style: style || undefined,
        }
      },
      {
        onSuccess: (data) => {
          onStoryGenerated(data.story);
          toast({ title: "Thành công", description: "Đã viết lại truyện thành công!" });
        },
        onError: () => {
          toast({ title: "Lỗi", description: "Không thể tạo truyện, vui lòng thử lại.", variant: "destructive" });
        }
      }
    );
  };

  const copyToClipboard = () => {
    if (generateMutation.data?.story) {
      navigator.clipboard.writeText(generateMutation.data.story);
      toast({ title: "Đã sao chép", description: "Đã sao chép nội dung truyện vào khay nhớ tạm." });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-primary">
              <FileAudio className="w-5 h-5" />
              1. Tải lên File
            </CardTitle>
            <CardDescription>
              Trích xuất văn bản từ file MP3 hoặc Video của bạn
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div 
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${file ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50 bg-background/50'}`}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="audio/*,video/*"
                onChange={handleFileChange}
              />
              <UploadCloud className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
              {file ? (
                <div>
                  <p className="font-medium text-primary">{file.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <div>
                  <p className="font-medium text-foreground">Kéo thả file vào đây hoặc click để chọn</p>
                  <p className="text-xs text-muted-foreground mt-1">Hỗ trợ các định dạng âm thanh và video</p>
                </div>
              )}
            </div>

            <Button 
              onClick={(e) => { e.stopPropagation(); handleTranscribe(); }} 
              disabled={isTranscribing || !file}
              className="w-full"
            >
              {isTranscribing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Trích xuất văn bản
            </Button>
            
            {transcript && (
              <div className="mt-4 space-y-2">
                <Label>Văn bản trích xuất:</Label>
                <Textarea 
                  value={transcript} 
                  onChange={(e) => setTranscript(e.target.value)}
                  className="h-32 resize-y bg-muted/30"
                />
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-secondary">
              <Sparkles className="w-5 h-5" />
              2. Sáng tạo Truyện
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="topic-upload">Chủ đề / Tiêu đề (bắt buộc)</Label>
              <Input 
                id="topic-upload" 
                placeholder="VD: Tâm sự đêm khuya..." 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="desc-upload">Mô tả thêm (tuỳ chọn)</Label>
              <Textarea 
                id="desc-upload" 
                placeholder="Ví dụ: Giữ nguyên mạch cảm xúc, thêm thắt một chút lãng mạn..." 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="resize-none h-20"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ngôn ngữ</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vi">Tiếng Việt</SelectItem>
                    <SelectItem value="en">English</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Độ dài</Label>
                <Select value={length} onValueChange={(val: any) => setLength(val)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="short">Ngắn</SelectItem>
                    <SelectItem value="medium">Vừa</SelectItem>
                    <SelectItem value="long">Dài</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="style-upload">Phong cách</Label>
              <Input 
                id="style-upload" 
                placeholder="VD: Nhẹ nhàng, sâu lắng..." 
                value={style}
                onChange={(e) => setStyle(e.target.value)}
              />
            </div>

            <Button 
              onClick={handleGenerate} 
              disabled={generateMutation.isPending || !topic}
              className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground"
            >
              {generateMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4 mr-2" />
              )}
              Viết lại bằng AI
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="lg:pl-6">
        <Card className="h-full border-none shadow-sm bg-gradient-to-br from-white/60 to-accent/10 backdrop-blur-sm relative overflow-hidden min-h-[400px]">
          <CardHeader>
            <CardTitle>Kết quả Truyện</CardTitle>
            <CardDescription>
              Bản thảo AI viết lại sẽ xuất hiện ở đây
            </CardDescription>
          </CardHeader>
          <CardContent>
            {generateMutation.data ? (
              <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-xl font-bold text-foreground leading-tight">
                    {generateMutation.data.title}
                  </h3>
                  <Button variant="ghost" size="icon" onClick={copyToClipboard} className="shrink-0" title="Sao chép truyện">
                    <Copy className="w-4 h-4 text-muted-foreground" />
                  </Button>
                </div>
                <div className="prose prose-sm prose-p:leading-relaxed prose-p:text-foreground/80 max-w-none">
                  {generateMutation.data.story.split('\n').map((paragraph, i) => (
                    paragraph.trim() ? <p key={i}>{paragraph}</p> : <br key={i} />
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-muted-foreground p-8 absolute inset-0">
                <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mb-4">
                  <Sparkles className="w-8 h-8 text-accent-foreground/50" />
                </div>
                <p>Hãy hoàn thành các bước bên trái<br/>để AI sáng tác câu chuyện cho bạn</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

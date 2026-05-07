import React, { useState } from "react";
import { useExtractTiktok, useGenerateStory } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Copy, Loader2, Sparkles, Video, Wand2 } from "lucide-react";

interface TiktokTabProps {
  onStoryGenerated: (story: string) => void;
}

export function TiktokTab({ onStoryGenerated }: TiktokTabProps) {
  const { toast } = useToast();
  
  const [url, setUrl] = useState("");
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("vi");
  const [length, setLength] = useState<"short" | "medium" | "long">("medium");
  const [style, setStyle] = useState("");
  
  const extractMutation = useExtractTiktok();
  const generateMutation = useGenerateStory();
  
  const handleExtract = () => {
    if (!url) {
      toast({ title: "Lỗi", description: "Vui lòng nhập đường dẫn TikTok", variant: "destructive" });
      return;
    }
    
    extractMutation.mutate(
      { data: { url } },
      {
        onError: () => {
          toast({ title: "Lỗi", description: "Không thể trích xuất dữ liệu từ video này.", variant: "destructive" });
        }
      }
    );
  };
  
  const handleGenerate = () => {
    if (!topic) {
      toast({ title: "Lỗi", description: "Vui lòng nhập chủ đề", variant: "destructive" });
      return;
    }
    
    const sourceText = extractMutation.data?.transcript || extractMutation.data?.caption;
    
    generateMutation.mutate(
      {
        data: {
          topic,
          description,
          sourceText,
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
              <Video className="w-5 h-5" />
              1. Trích xuất từ TikTok
            </CardTitle>
            <CardDescription>
              Dán đường dẫn video TikTok để trích xuất âm thanh và văn bản gốc
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="tiktok-url">Đường dẫn TikTok (bắt buộc)</Label>
              <Input 
                id="tiktok-url" 
                placeholder="https://www.tiktok.com/@user/video/..." 
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
            <Button 
              onClick={handleExtract} 
              disabled={extractMutation.isPending}
              className="w-full"
            >
              {extractMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Tải & Trích xuất
            </Button>
            
            {extractMutation.data && (
              <div className="mt-6 p-4 bg-muted/50 rounded-xl space-y-4 border border-border/50">
                <div className="flex flex-col sm:flex-row gap-4">
                  {extractMutation.data.videoUrl ? (
                    <video 
                      src={extractMutation.data.videoUrl} 
                      poster={extractMutation.data.coverUrl}
                      controls
                      className="w-full sm:w-32 h-auto sm:h-40 object-cover rounded-lg shadow-sm bg-black"
                    />
                  ) : extractMutation.data.coverUrl ? (
                    <img 
                      src={extractMutation.data.coverUrl} 
                      alt="Video cover" 
                      className="w-full sm:w-32 h-auto sm:h-40 object-cover rounded-lg shadow-sm"
                    />
                  ) : null}
                  <div className="flex-1 overflow-hidden">
                    <h4 className="font-semibold text-sm truncate">{extractMutation.data.title || "Không có tiêu đề"}</h4>
                    <p className="text-xs text-muted-foreground">@{extractMutation.data.author || "ẩn_danh"}</p>
                    
                    <div className="mt-2 space-y-1">
                      <Label className="text-xs">Phụ đề gốc:</Label>
                      <p className="text-xs line-clamp-3 text-foreground/80 bg-background p-2 rounded-md border border-border/50">
                        {extractMutation.data.caption || "Không có phụ đề"}
                      </p>
                    </div>
                  </div>
                </div>
                {extractMutation.data.transcript && (
                  <div className="space-y-1 mt-2">
                    <Label className="text-xs">Nội dung chi tiết:</Label>
                    <p className="text-xs text-foreground/80 bg-background p-2 rounded-md border border-border/50 max-h-32 overflow-y-auto">
                      {extractMutation.data.transcript}
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-secondary">
              <Wand2 className="w-5 h-5" />
              2. Viết lại nội dung
            </CardTitle>
            <CardDescription>
              Tuỳ chỉnh cách AI kể lại câu chuyện của bạn
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="topic">Chủ đề / Tiêu đề (bắt buộc)</Label>
              <Input 
                id="topic" 
                placeholder="VD: Câu chuyện rùng rợn lúc nửa đêm..." 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="description">Mô tả thêm (tuỳ chọn)</Label>
              <Textarea 
                id="description" 
                placeholder="Mô tả chi tiết những gì bạn muốn nhấn mạnh..." 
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
              <Label htmlFor="style">Phong cách</Label>
              <Input 
                id="style" 
                placeholder="VD: Hài hước, Kinh dị, Lãng mạn..." 
                value={style}
                onChange={(e) => setStyle(e.target.value)}
              />
            </div>

            <Button 
              onClick={handleGenerate} 
              disabled={generateMutation.isPending || (!extractMutation.data && !topic)}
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

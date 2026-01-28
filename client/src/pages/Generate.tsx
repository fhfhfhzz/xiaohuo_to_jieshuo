import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { trpc } from "@/lib/trpc";
import { BookOpen, Loader2, Download, CheckCircle, AlertCircle, Image as ImageIcon } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Generate() {
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(240);
  const [generateImages, setGenerateImages] = useState(true);
  const [result, setResult] = useState<any>(null);

  const generateMutation = trpc.novelScript.generateAllWithImages.useMutation({
    onSuccess: (data) => {
      setResult(data);
      toast.success("生成成功！");
      
      // 保存到localStorage
      const history = JSON.parse(localStorage.getItem("scriptHistory") || "[]");
      history.unshift({
        id: Date.now(),
        title: data.title,
        timestamp: new Date().toISOString(),
        result: data,
      });
      localStorage.setItem("scriptHistory", JSON.stringify(history.slice(0, 20)));
    },
    onError: (error) => {
      toast.error(`生成失败: ${error.message}`);
    },
  });

  const handleGenerate = () => {
    if (!content.trim()) {
      toast.error("请输入小说章节内容");
      return;
    }

    if (content.length < 100) {
      toast.error("章节内容太短，至少需要100个字符");
      return;
    }

    setResult(null);
    generateMutation.mutate({
      content: content.trim(),
      title: title.trim() || undefined,
      duration,
      generateImages,
    });
  };

  const exportMarkdown = () => {
    if (!result) return;

    let markdown = `# ${result.title}\n\n`;
    markdown += `## 黄金钩子\n${result.script.hook}\n\n`;
    markdown += `## 解说脚本\n${result.script.script}\n\n`;
    markdown += `## 结尾悬念\n${result.script.ending}\n\n`;
    markdown += `## AI绘画提示词\n`;
    result.prompts.prompts.forEach((p: any, i: number) => {
      markdown += `\n### 场景 ${i + 1}: ${p.scene}\n`;
      markdown += `**提示词**: ${p.prompt}\n`;
      markdown += `**风格**: ${p.style}\n`;
      if (result.images && result.images[i]) {
        markdown += `**图片**: ${result.images[i].url}\n`;
      }
    });

    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.title}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("已下载Markdown文件");
  };

  const exportJSON = () => {
    if (!result) return;

    const json = JSON.stringify(result, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.title}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("已下载JSON文件");
  };

  const downloadAllImages = () => {
    if (!result || !result.images || result.images.length === 0) {
      toast.error("没有可下载的图片");
      return;
    }

    result.images.forEach((img: any, index: number) => {
      const a = document.createElement("a");
      a.href = img.url;
      a.download = `${result.title}_scene_${index + 1}.png`;
      a.target = "_blank";
      a.click();
    });

    toast.success(`已开始下载 ${result.images.length} 张图片`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              ← 返回首页
            </Button>
          </Link>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            生成解说脚本
          </h1>
          <p className="text-gray-600 mt-2">
            粘贴小说章节内容，一键生成完整的短视频解说脚本和AI绘画素材
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 左侧：输入区域 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                输入章节内容
              </CardTitle>
              <CardDescription>
                粘贴小说章节内容，至少100个字符
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">章节标题（可选）</Label>
                <Input
                  id="title"
                  placeholder="例如：第11-13章"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  disabled={generateMutation.isPending}
                />
              </div>

              <div>
                <Label htmlFor="content">章节内容</Label>
                <Textarea
                  id="content"
                  placeholder="粘贴小说章节内容..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  disabled={generateMutation.isPending}
                  className="min-h-[300px] font-mono text-sm"
                />
                <p className="text-sm text-gray-500 mt-1">
                  当前字数: {content.length} / 最少100字
                </p>
              </div>

              <div>
                <Label htmlFor="duration">脚本时长（秒）</Label>
                <Input
                  id="duration"
                  type="number"
                  min={180}
                  max={300}
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value))}
                  disabled={generateMutation.isPending}
                />
                <p className="text-sm text-gray-500 mt-1">
                  建议180-300秒（3-5分钟）
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="generateImages"
                  checked={generateImages}
                  onChange={(e) => setGenerateImages(e.target.checked)}
                  disabled={generateMutation.isPending}
                  className="rounded"
                />
                <Label htmlFor="generateImages" className="cursor-pointer">
                  自动生成图片素材（推荐）
                </Label>
              </div>

              <Button
                onClick={handleGenerate}
                disabled={generateMutation.isPending || content.length < 100}
                className="w-full"
                size="lg"
              >
                {generateMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    生成中...
                  </>
                ) : (
                  "开始生成"
                )}
              </Button>

              {generateMutation.isPending && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    正在处理中，预计需要{generateImages ? "60-90" : "40-60"}秒...
                    {generateImages && <span className="block mt-1 text-xs">（包含图片生成时间）</span>}
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          {/* 右侧：结果展示 */}
          <div className="space-y-4">
            {result ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-500" />
                      生成成功
                    </CardTitle>
                    <CardDescription>
                      {result.images && result.images.length > 0 && (
                        <span className="text-green-600">
                          包含 {result.images.length} 张AI生成图片
                        </span>
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h3 className="font-semibold text-lg mb-2">{result.title}</h3>
                    </div>

                    <div>
                      <Label className="text-sm font-semibold text-gray-700">黄金钩子</Label>
                      <p className="text-sm bg-yellow-50 p-3 rounded border border-yellow-200 mt-1">
                        {result.script.hook}
                      </p>
                    </div>

                    <div>
                      <Label className="text-sm font-semibold text-gray-700">解说脚本</Label>
                      <div className="text-sm bg-gray-50 p-3 rounded border mt-1 max-h-[300px] overflow-y-auto whitespace-pre-wrap">
                        {result.script.script}
                      </div>
                    </div>

                    <div>
                      <Label className="text-sm font-semibold text-gray-700">结尾悬念</Label>
                      <p className="text-sm bg-purple-50 p-3 rounded border border-purple-200 mt-1">
                        {result.script.ending}
                      </p>
                    </div>

                    {/* 图片展示 */}
                    {result.images && result.images.length > 0 && (
                      <div>
                        <Label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                          <ImageIcon className="h-4 w-4" />
                          生成的图片素材 ({result.images.length}张)
                        </Label>
                        <div className="grid grid-cols-2 gap-3 mt-2">
                          {result.images.map((img: any, index: number) => (
                            <div key={index} className="border rounded-lg overflow-hidden bg-white">
                              <img
                                src={img.url}
                                alt={img.scene}
                                className="w-full h-32 object-cover"
                              />
                              <div className="p-2">
                                <p className="text-xs font-medium truncate">{img.scene}</p>
                                <a
                                  href={img.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-blue-600 hover:underline"
                                >
                                  查看大图
                                </a>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button onClick={exportMarkdown} variant="outline" className="flex-1">
                        <Download className="mr-2 h-4 w-4" />
                        导出Markdown
                      </Button>
                      <Button onClick={exportJSON} variant="outline" className="flex-1">
                        <Download className="mr-2 h-4 w-4" />
                        导出JSON
                      </Button>
                    </div>

                    {result.images && result.images.length > 0 && (
                      <Button onClick={downloadAllImages} variant="outline" className="w-full">
                        <ImageIcon className="mr-2 h-4 w-4" />
                        下载所有图片 ({result.images.length}张)
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card>
                <CardContent className="py-12 text-center text-gray-500">
                  输入内容并点击生成按钮开始
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

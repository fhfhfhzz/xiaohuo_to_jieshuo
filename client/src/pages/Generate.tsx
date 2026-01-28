import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { trpc } from "@/lib/trpc";
import { BookOpen, Loader2, Download, CheckCircle, AlertCircle } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Generate() {
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(240);
  const [result, setResult] = useState<any>(null);

  const generateMutation = trpc.novelScript.generateAll.useMutation({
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
      content,
      title: title || undefined,
      duration,
    });
  };

  const downloadAsMarkdown = () => {
    if (!result) return;
    
    const markdown = `# ${result.title}

## 内容分析

### 黄金钩子
${result.analysis.hook}

### 核心冲突
${result.analysis.conflicts.map((c: any, i: number) => `
${i + 1}. **${c.chapter}**
   - 事件: ${c.event}
   - 情绪: ${c.emotion}
   - 视觉: ${c.visual}
`).join('\n')}

### 主角特质
${result.analysis.characterTraits.map((t: string) => `- ${t}`).join('\n')}

## 解说脚本

${result.script.script}

## 分镜片段

${result.script.segments.map((s: any, i: number) => `
### 片段 ${i + 1} (${s.timeStart}s - ${s.timeEnd}s)
**情绪**: ${s.emotion}

${s.text}
`).join('\n')}

## AI绘画提示词

${result.prompts.prompts.map((p: any, i: number) => `
### 场景 ${i + 1}: ${p.scene}
**风格**: ${p.style}
**提示词**: ${p.prompt}
`).join('\n')}
`;

    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.title}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("已下载Markdown文件");
  };

  const downloadAsJSON = () => {
    if (!result) return;
    
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.title}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("已下载JSON文件");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <BookOpen className="w-8 h-8 text-blue-600" />
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Novel Script AI
              </h1>
            </div>
          </Link>
          <nav className="flex gap-4">
            <Link href="/generate">
              <Button variant="default">生成脚本</Button>
            </Link>
            <Link href="/history">
              <Button variant="ghost">历史记录</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* 左侧：输入表单 */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>一键生成脚本</CardTitle>
                <CardDescription>
                  粘贴小说章节内容，AI自动完成分析、脚本生成和提示词创作
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">章节标题（可选）</Label>
                  <Input
                    id="title"
                    placeholder="例如：第11-13章"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={generateMutation.isPending}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">章节内容 *</Label>
                  <Textarea
                    id="content"
                    placeholder="在此粘贴小说章节内容...&#10;&#10;建议：3-5章的内容可以生成一个完整的3-4分钟脚本"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    disabled={generateMutation.isPending}
                    className="min-h-[300px] font-mono text-sm"
                  />
                  <p className="text-sm text-gray-500">
                    当前字数: {content.length} / 最少100字
                  </p>
                </div>

                <div className="space-y-2">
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
                  <p className="text-sm text-gray-500">180-300秒（3-5分钟）</p>
                </div>

                <Button
                  className="w-full"
                  onClick={handleGenerate}
                  disabled={generateMutation.isPending || !content.trim()}
                >
                  {generateMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      生成中...
                    </>
                  ) : (
                    "开始生成"
                  )}
                </Button>

                {generateMutation.isPending && (
                  <Alert>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <AlertDescription>
                      正在处理中，预计需要40-60秒...
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>
          </div>

          {/* 右侧：结果展示 */}
          <div>
            {result ? (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <CardTitle>生成成功</CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={downloadAsMarkdown}>
                        <Download className="w-4 h-4 mr-1" />
                        Markdown
                      </Button>
                      <Button size="sm" variant="outline" onClick={downloadAsJSON}>
                        <Download className="w-4 h-4 mr-1" />
                        JSON
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold mb-2">脚本标题</h3>
                    <p className="text-lg">{result.title}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">黄金钩子</h3>
                    <p className="text-sm text-gray-700">{result.analysis.hook}</p>
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">解说脚本预览</h3>
                    <Textarea
                      value={result.script.script}
                      readOnly
                      rows={10}
                      className="text-sm"
                    />
                  </div>

                  <div>
                    <h3 className="font-semibold mb-2">AI绘画提示词</h3>
                    <div className="space-y-2">
                      {result.prompts.prompts.slice(0, 3).map((p: any, i: number) => (
                        <div key={i} className="text-sm border-l-2 border-blue-500 pl-3">
                          <p className="font-medium">{p.scene}</p>
                          <p className="text-gray-600 text-xs">{p.prompt}</p>
                        </div>
                      ))}
                      {result.prompts.prompts.length > 3 && (
                        <p className="text-xs text-gray-500">
                          还有 {result.prompts.prompts.length - 3} 个提示词，请下载完整文件查看
                        </p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="h-full flex items-center justify-center">
                <CardContent className="text-center py-16">
                  <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">输入章节内容并点击生成按钮开始</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Trash2, Download, Eye, Calendar } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

interface HistoryItem {
  id: number;
  url: string;
  timestamp: string;
  result: any;
}

export default function History() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const data = JSON.parse(localStorage.getItem("scriptHistory") || "[]");
    setHistory(data);
  };

  const deleteItem = (id: number) => {
    const newHistory = history.filter((item) => item.id !== id);
    localStorage.setItem("scriptHistory", JSON.stringify(newHistory));
    setHistory(newHistory);
    toast.success("已删除");
  };

  const clearAll = () => {
    if (confirm("确定要清空所有历史记录吗？")) {
      localStorage.removeItem("scriptHistory");
      setHistory([]);
      toast.success("已清空");
    }
  };

  const downloadItem = (item: HistoryItem) => {
    const markdown = `# ${item.result.script.title}

## 平台信息
- 平台: ${item.result.platform}
- 处理章节数: ${item.result.chaptersProcessed}
- 生成时间: ${new Date(item.timestamp).toLocaleString()}

## 内容分析

### 黄金钩子
${item.result.analysis.hook}

### 核心冲突
${item.result.analysis.conflicts.map((c: any, i: number) => `
${i + 1}. **${c.chapter}**
   - 事件: ${c.event}
   - 情绪: ${c.emotion}
   - 视觉: ${c.visual}
`).join('\n')}

### 主角特质
${item.result.analysis.characterTraits.map((t: string) => `- ${t}`).join('\n')}

## 解说脚本

${item.result.script.script}

## 分镜片段

${item.result.script.segments.map((s: any, i: number) => `
### 片段 ${i + 1} (${s.timeStart}s - ${s.timeEnd}s)
**情绪**: ${s.emotion}

${s.text}
`).join('\n')}

## AI绘画提示词

${item.result.prompts.prompts.map((p: any, i: number) => `
### 场景 ${i + 1}: ${p.scene}
**风格**: ${p.style}
**提示词**: ${p.prompt}
`).join('\n')}
`;

    const blob = new Blob([markdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${item.result.script.title}.md`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("已下载");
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
              <Button variant="ghost">生成脚本</Button>
            </Link>
            <Link href="/history">
              <Button variant="default">历史记录</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold">历史记录</h2>
            <p className="text-gray-600 mt-1">共 {history.length} 条记录</p>
          </div>
          {history.length > 0 && (
            <Button variant="destructive" onClick={clearAll}>
              <Trash2 className="w-4 h-4 mr-2" />
              清空全部
            </Button>
          )}
        </div>

        {history.length === 0 ? (
          <Card className="py-16">
            <CardContent className="text-center">
              <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">还没有生成记录</p>
              <Link href="/generate">
                <Button>开始生成</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {history.map((item) => (
              <Card key={item.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg line-clamp-1">
                    {item.result.script.title}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {new Date(item.timestamp).toLocaleString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-sm space-y-1">
                    <p>
                      <span className="font-medium">平台:</span> {item.result.platform}
                    </p>
                    <p>
                      <span className="font-medium">章节数:</span>{" "}
                      {item.result.chaptersProcessed}
                    </p>
                    <p className="line-clamp-1">
                      <span className="font-medium">URL:</span> {item.url}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => setSelectedItem(item)}
                    >
                      <Eye className="w-4 h-4 mr-1" />
                      查看
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => downloadItem(item)}
                    >
                      <Download className="w-4 h-4 mr-1" />
                      下载
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => deleteItem(item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* 查看详情对话框 */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedItem?.result.script.title}</DialogTitle>
            <DialogDescription>
              {new Date(selectedItem?.timestamp || "").toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          {selectedItem && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">黄金钩子</h3>
                <p className="text-sm text-gray-700">
                  {selectedItem.result.analysis.hook}
                </p>
              </div>

              <div>
                <h3 className="font-semibold mb-2">核心冲突</h3>
                <div className="space-y-2">
                  {selectedItem.result.analysis.conflicts.map((c: any, i: number) => (
                    <div key={i} className="text-sm border-l-2 border-blue-500 pl-3">
                      <p className="font-medium">{c.chapter}</p>
                      <p className="text-gray-600">事件: {c.event}</p>
                      <p className="text-gray-600">情绪: {c.emotion}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">解说脚本</h3>
                <Textarea
                  value={selectedItem.result.script.script}
                  readOnly
                  rows={12}
                  className="text-sm"
                />
              </div>

              <div>
                <h3 className="font-semibold mb-2">AI绘画提示词</h3>
                <div className="space-y-2">
                  {selectedItem.result.prompts.prompts.map((p: any, i: number) => (
                    <div key={i} className="text-sm border-l-2 border-purple-500 pl-3">
                      <p className="font-medium">{p.scene}</p>
                      <p className="text-gray-600 text-xs">{p.prompt}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

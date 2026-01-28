import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Sparkles, Wand2, History, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Novel Script AI
            </h1>
          </div>
          <nav className="flex gap-4">
            <Link href="/generate">
              <Button variant="ghost">生成脚本</Button>
            </Link>
            <Link href="/history">
              <Button variant="ghost">历史记录</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-5xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            AI驱动的小说解说脚本生成平台
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            从小说URL到完整视频脚本，一键自动化生成。支持智能抓取、内容分析、脚本创作和AI绘画提示词生成。
          </p>
          <Link href="/generate">
            <Button size="lg" className="gap-2">
              开始生成 <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          <Card className="border-2 hover:border-blue-300 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle>智能小说抓取</CardTitle>
              <CardDescription>
                自动识别小说平台，智能解析网页结构，批量抓取章节内容
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>✓ 支持多个主流平台</li>
                <li>✓ 自动重试机制</li>
                <li>✓ 智能内容提取</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-purple-300 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Wand2 className="w-6 h-6 text-purple-600" />
              </div>
              <CardTitle>AI脚本生成</CardTitle>
              <CardDescription>
                基于LLM的智能分析，生成完整的3-4分钟解说脚本
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>✓ 第一人称叙事</li>
                <li>✓ 黄金3秒开头</li>
                <li>✓ 完整故事弧线</li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-pink-300 transition-colors">
            <CardHeader>
              <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-pink-600" />
              </div>
              <CardTitle>AI绘画提示词</CardTitle>
              <CardDescription>
                自动生成配套的AI绘画提示词，风格统一的都市动漫风
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>✓ 英文提示词</li>
                <li>✓ 场景化描述</li>
                <li>✓ 情绪表达准确</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Workflow */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-none">
          <CardHeader>
            <CardTitle className="text-center text-2xl">完整工作流</CardTitle>
            <CardDescription className="text-center">
              四步完成从小说到视频脚本的转换
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row items-center justify-center gap-4">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-xl mb-2">
                  1
                </div>
                <p className="font-medium">输入小说URL</p>
              </div>
              <ArrowRight className="w-6 h-6 text-gray-400 rotate-90 md:rotate-0" />
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-purple-500 text-white rounded-full flex items-center justify-center font-bold text-xl mb-2">
                  2
                </div>
                <p className="font-medium">自动抓取章节</p>
              </div>
              <ArrowRight className="w-6 h-6 text-gray-400 rotate-90 md:rotate-0" />
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-pink-500 text-white rounded-full flex items-center justify-center font-bold text-xl mb-2">
                  3
                </div>
                <p className="font-medium">AI分析生成</p>
              </div>
              <ArrowRight className="w-6 h-6 text-gray-400 rotate-90 md:rotate-0" />
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-green-500 text-white rounded-full flex items-center justify-center font-bold text-xl mb-2">
                  4
                </div>
                <p className="font-medium">导出结果</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* CTA */}
        <div className="text-center mt-16">
          <Link href="/generate">
            <Button size="lg" variant="outline" className="gap-2">
              <History className="w-4 h-4" />
              查看历史记录
            </Button>
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/80 backdrop-blur-sm mt-16">
        <div className="container mx-auto px-4 py-8 text-center text-gray-600">
          <p>© 2026 Novel Script AI. Powered by Manus.</p>
        </div>
      </footer>
    </div>
  );
}

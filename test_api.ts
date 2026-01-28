import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from './server/routers';
import superjson from 'superjson';
import * as fs from 'fs';

// 配置API客户端
const API_URL = 'http://localhost:3000/api/trpc';
const API_TOKEN = 'novel-script-api-token-2024';

const client = createTRPCProxyClient<AppRouter>({
  transformer: superjson,
  links: [
    httpBatchLink({
      url: API_URL,
      headers: {
        Authorization: `Bearer ${API_TOKEN}`,
      },
    }),
  ],
});

// 小说内容（第11-13章）
const novelContent = `
## 第十一章 食堂约会

错过昨天的约会，注定了周东和安陌琪两个人只能像以前一样。
他们依旧只是同学，只是陌生人，除此以外并没有别的任何的瓜葛。
如今周东坐在座位上，正痴痴呆呆的看着眼前不远处的安陌琪。
安陌琪是真的非常漂亮，只可惜他周东是无福消受了。
当然周东倒没有更多的遗憾感，他觉得这只是一个过程而已，他要想追安陌琪那也是分分钟的事情。

通常周东想让自己过得轻松自在一点的时候，总会有些人来打扰他，比如说张强。
张强突然来到他的面前，有些生气。
周东看到了，但是不予理会，这个人生气和他有什么关系，所以周东压根就不在乎这些东西，再说了，他也犯不着和对方有任何的瓜葛。

"周东，我问你，你是不是欺负赵丽了？"
他的一句话让周东微微侧目，但是也并没有过多的去理会他，也只不过是扫了他一眼而已。
不知道是不是因为周东这个态度，张强就像炸弹一般瞬间就爆炸了。

"周东，你到底有没有听我在说些什么，你这个王八蛋，你居然欺负赵丽？谁都知道他是我女朋友，你欺负他不就等于欺负我吗？你这个该死的。"

"嘴巴放干净一点，现在我没空和你聊天，但是你要是非得惹我，那么我就得好好和你说道说道了。"

周东若无其事的手指，敲打的桌面发出有节奏的声音，而他的这个动作让原本来是凶凶的张强闭上嘴。
没有人知道张强现在内心是多么的后悔来找周东算账。

手一挥，瞬间就将张强整个人拍了出去。
原本还有些嘈杂的课，是在这个时候瞬间变得安静，所有人都在看着躺在地上的张强，接着又看向了正坐在座位上一脸无聊的周东。

## 第十二章 秘密

"周东同学，你在做什么？"
就在周东以为这件事情到此为止的时候，一道充满威严的声音响起。
原本还有些声音的教室这一次是真的安静到针落可闻。
说话的人就是站在大门前那高大的身影，也就是他的班主任，许多。

许多不喜欢周东，班级里面的人就没有不知道。
周东也不喜欢许多，这一点只有周东自己知道。

"周东，你被开除了。"
许久之后，许多终于开口说话。
这一句话说完，周东以及其余的人纷纷震惊无比，压根就不知道到底发生什么事情。

"在学校打仗伤害他人，这是一个非常严重的问题，在这之前也曾经发生过，我警告过你，是你屡教不改，这一次不能怪我对你太绝情，是你实在不应该待在学校里头，像你这样的坏学生就应该早点步入社会……"

周东压根就没钱学习，在教室里面待着就等同于把他困到笼子里面，这一种感觉非常糟糕，就算许多不开口，周东都想出去偷偷去，而如今对方让他离开，正中了周东的下怀。

直到猴子他们下课之后发现了周东在宿舍睡觉，才一个两个瞪大眼睛。

"我爷爷是千万亿富翁，他特别的有钱，但是这件事情我也是最近才知道的，所以在这之前我确实过得特别的凄惨，也还好老哥们你们的帮助，要不然恐怕也不可能有今天的我。"

"我去。"
"我去。"
"我去我去！！"

猴子先是惊讶出声，接的是吴涛，然后是宁东。
三个人都傻眼了，这种事情可能吗？
`;

async function testAPI() {
  console.log('🚀 开始测试 Novel Script API...\n');

  try {
    // 第一步：分析小说章节
    console.log('📊 步骤1: 分析小说章节...');
    const analysisStart = Date.now();
    const analysis = await client.novelScript.analyze.mutate({
      content: novelContent,
    });
    const analysisTime = Date.now() - analysisStart;
    
    console.log('✅ 分析完成 (耗时: ' + (analysisTime / 1000).toFixed(2) + '秒)');
    console.log('\n【分析结果】');
    console.log('黄金钩子:', analysis.data.hook);
    console.log('\n核心冲突:');
    analysis.data.conflicts.forEach((conflict, index) => {
      console.log(`  ${index + 1}. ${conflict.chapter}`);
      console.log(`     事件: ${conflict.event}`);
      console.log(`     情绪: ${conflict.emotion}`);
      console.log(`     视觉: ${conflict.visual}`);
    });
    console.log('\n主角特质:', analysis.data.characterTraits.join(', '));

    // 保存分析结果
    fs.writeFileSync(
      '/home/ubuntu/api_test_analysis.json',
      JSON.stringify(analysis.data, null, 2),
      'utf-8'
    );
    console.log('\n💾 分析结果已保存到 api_test_analysis.json\n');

    // 第二步：生成解说脚本
    console.log('✍️ 步骤2: 生成解说脚本...');
    const scriptStart = Date.now();
    const script = await client.novelScript.generateScript.mutate({
      content: novelContent,
      duration: 240,
    });
    const scriptTime = Date.now() - scriptStart;

    console.log('✅ 脚本生成完成 (耗时: ' + (scriptTime / 1000).toFixed(2) + '秒)');
    console.log('\n【脚本信息】');
    console.log('标题:', script.data.title);
    console.log('片段数量:', script.data.segments.length);
    console.log('总时长:', script.data.segments[script.data.segments.length - 1]?.timeEnd, '秒');
    console.log('\n【完整脚本】');
    console.log(script.data.script);

    // 保存脚本
    fs.writeFileSync(
      '/home/ubuntu/api_test_script.txt',
      script.data.script,
      'utf-8'
    );
    fs.writeFileSync(
      '/home/ubuntu/api_test_script.json',
      JSON.stringify(script.data, null, 2),
      'utf-8'
    );
    console.log('\n💾 脚本已保存到 api_test_script.txt 和 api_test_script.json\n');

    // 第三步：生成AI绘画提示词
    console.log('🎨 步骤3: 生成AI绘画提示词...');
    const promptsStart = Date.now();
    const prompts = await client.novelScript.generatePrompts.mutate({
      script: script.data.script,
    });
    const promptsTime = Date.now() - promptsStart;

    console.log('✅ 提示词生成完成 (耗时: ' + (promptsTime / 1000).toFixed(2) + '秒)');
    console.log('\n【AI绘画提示词】');
    prompts.data.prompts.forEach((prompt, index) => {
      console.log(`\n场景 ${index + 1}:`);
      console.log(`  描述: ${prompt.scene}`);
      console.log(`  提示词: ${prompt.prompt}`);
      console.log(`  风格: ${prompt.style}`);
    });

    // 保存提示词
    fs.writeFileSync(
      '/home/ubuntu/api_test_prompts.json',
      JSON.stringify(prompts.data.prompts, null, 2),
      'utf-8'
    );
    console.log('\n💾 提示词已保存到 api_test_prompts.json\n');

    // 汇总统计
    const totalTime = analysisTime + scriptTime + promptsTime;
    console.log('═══════════════════════════════════════');
    console.log('✅ 测试完成！');
    console.log('═══════════════════════════════════════');
    console.log(`总耗时: ${(totalTime / 1000).toFixed(2)}秒`);
    console.log(`  - 分析: ${(analysisTime / 1000).toFixed(2)}秒`);
    console.log(`  - 脚本: ${(scriptTime / 1000).toFixed(2)}秒`);
    console.log(`  - 提示词: ${(promptsTime / 1000).toFixed(2)}秒`);
    console.log('═══════════════════════════════════════\n');

  } catch (error: any) {
    console.error('❌ 测试失败:', error.message);
    if (error.data) {
      console.error('错误详情:', error.data);
    }
    process.exit(1);
  }
}

// 运行测试
testAPI();

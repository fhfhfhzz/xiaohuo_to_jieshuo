import { appRouter } from "./server/routers";

// 创建测试上下文
const testContext: any = {
  user: null,
  req: {
    protocol: "https",
    headers: {
      authorization: "Bearer novel-script-api-token-2024",
    },
  } as any,
  res: {} as any,
};

// 测试内容
const testContent = `错过昨天的约会，注定了周东和安陌琪两个人只能像以前一样。他们依旧只是同学，只是陌生人，除此以外并没有别的任何的瓜葛。如今周东坐在座位上，正痴痴呆呆的看着眼前不远处的安陌琪。安陌琪是真的非常漂亮，只可惜他周东是无福消受了。当然周东倒没有更多的遗憾感，他觉得这只是一个过程而已，他要想追安陌琪那也是分分钟的事情。

张强突然来到他的面前，有些生气。周东看到了，但是不予理会，这个人生气和他有什么关系，所以周东压根就不在乎这些东西。

"周东，我问你，你是不是欺负赵丽了？"他的一句话让周东微微侧目，但是也并没有过多的去理会他。

"周东，你到底有没有听我在说些什么，你这个王八蛋，你居然欺负赵丽？谁都知道他是我女朋友，你欺负他不就等于欺负我吗？"

"嘴巴放干净一点，现在我没空和你聊天，但是你要是非得惹我，那么我就得好好和你说道说道了。"周东若无其事的手指敲打着桌面，而他的这个动作让原本凶凶的张强闭上嘴。

张强连忙拿起笔拿起纸，刷刷几下，写了一行字：大哥，我是逼不得已，请你原谅我。周东看到这行字，露出疑惑的神情。

张强再一次写道：大哥，我错了我给你道歉，你不要责怪我。

周东哪来的耐心和眼前这个家伙写纸条？手一挥，瞬间就将张强整个人拍了出去。原本还有些嘈杂的教室在这个时候瞬间变得安静，所有人都在看着躺在地上的张强，接着又看向了正坐在座位上一脸无聊的周东。

"周东同学，你在做什么？"一道充满威严的声音响起。说话的人就是站在大门前那高大的身影，也就是他的班主任，许多。

许多不喜欢周东，班级里面的人就没有不知道。"我说周东，你就不会收敛一下自己的本性？天天在教室里面弄一些小事，读书就得有读书的样子，不要在教室里面做一些无所谓的事情，尤其是打架。"

"老师，是我不小心摔倒的。"张强连忙解释。

"张强，我知道你是个好同学，你不需要为了自己的同学而袒护他，做错事情就得接受惩罚。"许多一本正经说着。`;

async function test() {
  console.log("=== 开始测试简化版API ===\n");

  const caller = appRouter.createCaller(testContext);

  try {
    console.log("测试generateAll端点...");
    console.log(`内容长度: ${testContent.length} 字符\n`);

    const result = await caller.novelScript.generateAll({
      content: testContent,
      title: "第11-12章",
      duration: 240,
    });

    console.log("✅ 生成成功！\n");
    console.log("=== 结果摘要 ===");
    console.log(`标题: ${result.title}`);
    console.log(`黄金钩子: ${result.analysis.hook.substring(0, 100)}...`);
    console.log(`核心冲突数量: ${result.analysis.conflicts.length}`);
    console.log(`主角特质数量: ${result.analysis.characterTraits.length}`);
    console.log(`脚本长度: ${result.script.script.length} 字符`);
    console.log(`分镜片段数量: ${result.script.segments.length}`);
    console.log(`AI绘画提示词数量: ${result.prompts.prompts.length}`);
    
    console.log("\n=== 测试完成 ===");
  } catch (error: any) {
    console.error("❌ 测试失败:");
    console.error(error.message);
  }
}

test();

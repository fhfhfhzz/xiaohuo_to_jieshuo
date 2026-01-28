import * as fs from 'fs';

// 配置
const API_URL = 'http://localhost:3000/api/trpc';
const API_TOKEN = 'novel-script-api-token-2024';

// 小说内容（第11-13章精简版）
const novelContent = `
周东重生回到大学时代，获得了俗人系统。

在课堂上，他的同学张强来找麻烦，指责周东欺负他的女朋友赵丽。
周东不予理会，张强愤怒地责骂周东。
周东警告张强，但张强不听，最后周东一挥手将张强推倒在地。

这时班主任许多出现了，他一直不喜欢周东。
许多看到张强倒地，不听张强的解释，直接宣布开除周东。
周东反而觉得轻松，因为他本来就不想待在教室里。

周东回到宿舍睡觉，室友猴子、吴涛和宁东下课后发现他在宿舍。
他们很惊讶，因为周东很少逃课。
周东向他们透露了一个秘密：他爷爷是千亿富翁。
三个室友听后都震惊不已，眼睛发着绿光。
`;

async function callAPI(endpoint: string, input: any) {
  const url = `${API_URL}/${endpoint}`;
  
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`API调用失败 (${response.status}): ${error}`);
  }

  return await response.json();
}

async function testAPI() {
  console.log('🚀 开始测试 Novel Script API...\n');

  try {
    // 第一步：分析小说章节
    console.log('📊 步骤1: 分析小说章节...');
    const analysisStart = Date.now();
    const analysisResult = await callAPI('novelScript.analyze', {
      content: novelContent,
    });
    const analysisTime = Date.now() - analysisStart;
    
    console.log('✅ 分析完成 (耗时: ' + (analysisTime / 1000).toFixed(2) + '秒)');
    console.log('\n【分析结果】');
    console.log(JSON.stringify(analysisResult, null, 2));

    // 保存分析结果
    fs.writeFileSync(
      '/home/ubuntu/api_test_analysis.json',
      JSON.stringify(analysisResult, null, 2),
      'utf-8'
    );
    console.log('\n💾 分析结果已保存到 api_test_analysis.json\n');

    // 第二步：生成解说脚本
    console.log('✍️ 步骤2: 生成解说脚本...');
    const scriptStart = Date.now();
    const scriptResult = await callAPI('novelScript.generateScript', {
      content: novelContent,
      duration: 240,
    });
    const scriptTime = Date.now() - scriptStart;

    console.log('✅ 脚本生成完成 (耗时: ' + (scriptTime / 1000).toFixed(2) + '秒)');
    console.log('\n【脚本信息】');
    console.log(JSON.stringify(scriptResult, null, 2));

    // 保存脚本
    fs.writeFileSync(
      '/home/ubuntu/api_test_script.json',
      JSON.stringify(scriptResult, null, 2),
      'utf-8'
    );
    console.log('\n💾 脚本已保存到 api_test_script.json\n');

    // 第三步：生成AI绘画提示词
    console.log('🎨 步骤3: 生成AI绘画提示词...');
    const promptsStart = Date.now();
    
    // 从脚本结果中提取脚本文本
    const scriptText = scriptResult.result?.data?.script || scriptResult.data?.script || '测试脚本';
    
    const promptsResult = await callAPI('novelScript.generatePrompts', {
      script: scriptText,
    });
    const promptsTime = Date.now() - promptsStart;

    console.log('✅ 提示词生成完成 (耗时: ' + (promptsTime / 1000).toFixed(2) + '秒)');
    console.log('\n【AI绘画提示词】');
    console.log(JSON.stringify(promptsResult, null, 2));

    // 保存提示词
    fs.writeFileSync(
      '/home/ubuntu/api_test_prompts.json',
      JSON.stringify(promptsResult, null, 2),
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

export const types = [
  "全部",
  "智能体",
  "编程助手",
  "自动化",
  "科研文档",
  "知识管理",
  "本地模型",
  "图像影音",
  "开发框架",
];
export type Repo = {
  n: string;
  l: string;
  d: string;
  c: string;
  a: number;
  b: number;
  g?: number;
  t?: string;
  u?: string;
  approx?: boolean;
};
export const initial = { date: "", rows: [] as Repo[], sources: 0 };
export function classify(s: string) {
  const i = [
    /coding.agent|code.assistant|ai.coding|copilot|code.editor/,
    /pdf|paper|academic|ocr|scientific|data.analysis/,
    /\brag\b|knowledge.base|note.taking|retrieval.augmented/,
    /workflow|automation|browser.use/,
    /text.to.image|video|audio|speech|diffusion|voice|image.generation/,
    /inference|local.llm|local.ai|ollama|quantization/,
    /agent|assistant|chatbot/,
  ].findIndex((r) => r.test(s.toLowerCase()));
  return types[[2, 4, 5, 3, 7, 6, 1][i] || 8];
}
export const reasons: Record<string, string> = {
  智能体: "组合多步骤任务和外部工具",
  科研文档: "处理论文、文档与数据",
  编程助手: "辅助编写和调试代码",
  知识管理: "归档资料并检索知识",
  自动化: "减少重复的操作",
  本地模型: "探索本地模型部署",
  图像影音: "处理图像、音频与视频",
  开发框架: "开发和集成 AI 应用",
};
export const valid = (n: unknown): n is string =>
  typeof n === "string" &&
  /^[a-zA-Z0-9][a-zA-Z0-9-]{0,38}\/[a-zA-Z0-9_.-]{1,100}$/.test(n) &&
  ![".", ".."].includes(n.split("/")[1]);

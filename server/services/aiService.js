import OpenAI from 'openai';
import { analyzeFinance } from './financeAnalyzer.js';

const hasOpenAIKey = () => {
  const key = process.env.OPENAI_API_KEY?.trim();
  return Boolean(key && !/^your[_ -]?/i.test(key) && key !== 'placeholder');
};

export const generateAIInsights = async ({ transactions, budget }) => {
  const analysis = analyzeFinance({ transactions, budget });
  const fallback = { provider: 'heuristic', insights: [...analysis.insights, ...analysis.recommendations].slice(0, 8) };
  if (!hasOpenAIKey()) return fallback;
  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      temperature: 0.4,
      messages: [
        { role: 'system', content: 'Give concise, practical personal-finance insights. Do not invent financial data. Return only a JSON array of strings.' },
        { role: 'user', content: JSON.stringify({
          totalIncome: analysis.totalIncome,
          totalExpense: analysis.totalExpense,
          savings: analysis.savings,
          monthlyBudget: analysis.monthlyBudget,
          categoryBreakdown: analysis.categoryBreakdown,
          baselineInsights: analysis.insights
        }) }
      ]
    });
    const text = response.choices[0]?.message?.content?.trim() || '';
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed) || !parsed.every(item => typeof item === 'string')) return fallback;
    return { provider: 'openai', insights: parsed.slice(0, 8) };
  } catch {
    return fallback;
  }
};

export const predictExpense = async ({ transactions, budget }) => {
  const analysis = analyzeFinance({ transactions, budget });
  return {
    predictedExpense: analysis.predictedExpense,
    confidence: analysis.confidence,
    budgetRisk: analysis.monthlyBudget > 0 && analysis.predictedExpense > analysis.monthlyBudget,
    recommendations: analysis.recommendations
  };
};
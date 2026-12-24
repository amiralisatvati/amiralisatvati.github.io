import { RotateCcw, Send, Sparkles } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { MINI_PROJECTS, RESUME_SUMMARY, SKILL_EVIDENCE } from '../concepts/data';
import { osAudio } from './audioEngine';

interface ChatMessage {
  id: string;
  role: 'user' | 'bot';
  text: string;
  action?: { label: string; target: string };
}

interface ChatWindowProps {
  locale: 'en' | 'fa';
  onOpenApp: (id: string) => void;
  onOpenRecruiter: () => void;
  onEnterStudyRoom: () => void;
}

const STORAGE_KEY = 'amirali_chat_history_v1';

const QUICK_PROMPTS = {
  fa: [
    'خلاصه رزومه و معدل چیه؟',
    'پروژه‌های مهم گیت‌هاب کدامند؟',
    'مهارت‌ها با مدرک واقعی؟',
    'برای داده من کدام آزمون خوبه؟',
    'چطور برای همکاری پیام بدم؟',
    'اتاق مطالعه شب چیه؟',
  ],
  en: [
    'Give me the CV summary',
    'Show top GitHub projects',
    'What skills have real proof?',
    'Which statistical test should I pick?',
    'How can I collaborate / connect?',
    'What is the Night Study Room?',
  ],
};

function buildReply(
  query: string,
  locale: 'en' | 'fa'
): { text: string; action?: { label: string; target: string } } {
  const q = query.toLowerCase();
  const isRtl = locale === 'fa';
  const cv = RESUME_SUMMARY[locale];

  if (/(رزومه|معدل|تحصیل|دانشگاه|cv|resume|gpa|degree|education|summary|خلاصه)/i.test(q)) {
    return {
      text: isRtl
        ? `${cv.name} — ${cv.degree}\n${cv.metrics}\nبرترین دروس: تحلیل بقا (۲۰)، شبیه‌سازی (۲۰)، چندمتغیره پیوسته ۲ (۱۹.۶۷)، رگرسیون ۱ (۱۸.۵)، داده‌کاوی (۱۸.۲).`
        : `${cv.name} — ${cv.degree}\n${cv.metrics}\nTop courses: Survival Analysis (20), Simulation (20), Multivariate II (19.67), Regression I (18.5), Data Mining (18.2).`,
      action: { label: isRtl ? 'باز کردن نمای استخدام' : 'Open Recruiter View', target: 'recruiter' },
    };
  }

  if (/(پروژه|گیت|داشبورد|shiny|power bi|noqte|project|github|repo|portfolio|نمونه‌کار)/i.test(q)) {
    const names = MINI_PROJECTS.slice(0, 6)
      .map((p) => `• ${isRtl ? p.titleFa : p.title} (${p.stack})`)
      .join('\n');
    return {
      text: isRtl
        ? `مهم‌ترین پروژه‌های واقعی با کیس‌استادی (مسئله، داده، روش، نتیجه):\n${names}\nبرای مشاهده جزئیات کامل، پوشه پروژه‌ها را باز کن.`
        : `Top real projects with full Problem / Data / Method / Result case studies:\n${names}\nOpen the Projects folder to inspect each one.`,
      action: { label: isRtl ? 'باز کردن پوشه پروژه‌ها' : 'Open Projects Folder', target: 'projects' },
    };
  }

  if (/(مهارت|ابزار|پایتون|آر|spss|skill|tool|proof|مدرک|شواهد|گواهی|cert)/i.test(q)) {
    const lines = SKILL_EVIDENCE.map(
      (s) => `• ${s.tool}: ${isRtl ? s.evidenceFa : s.evidenceEn}`
    ).join('\n');
    return {
      text: isRtl
        ? `به‌جای درصدهای نمایشی، هر مهارت با شواهد واقعی ثبت شده:\n${lines}`
        : `Instead of arbitrary percentages, every skill maps to real proof:\n${lines}`,
      action: { label: isRtl ? 'مشاهده ۱۹ مدرک تأییدشده' : 'Open Credentials Vault', target: 'credentials' },
    };
  }

  if (/(آزمون|تست|پیرسون|اسپیرمن|کندال|من‌ویتنی|کروسکال|رگرسیون|test|stat|pearson|spearman|anova|ttest|kruskal)/i.test(q)) {
    return {
      text: isRtl
        ? 'ابزار تعاملی «کدام آزمون آماری؟» و «آزمایشگاه همبستگی زنده (Pearson / Spearman / Kendall)» داخل اپلیکیشن آمار و ML قرار دارد. دو دقیقه سؤال‌ها را بزن تا آزمون دقیق + کد R را بگیری.'
        : 'Open stats.ml to use the interactive "Which Test?" wizard and the live Correlation Lab (Pearson r, Spearman ρ, Kendall τ) with instant R snippets.',
      action: { label: isRtl ? 'باز کردن آزمایشگاه آمار' : 'Open Stats & ML Lab', target: 'arcade' },
    };
  }

  if (/(اتاق|شب|لوفی|پومودورو|study|room|lofi|pomodoro|focus)/i.test(q)) {
    return {
      text: isRtl
        ? 'اتاق مطالعه شبانه یک صحنه پیکسلی ۵۱۲ فریم‌به‌فریم متحرک با رادیو لوفی زنده، صدای باران، پومودورو، کرنومتر و لیست کارهاست. هم از نوار بالا و هم از تب دوم مرورگر باز می‌شود.'
        : 'The Night Study Room is a frame-animated 512px pixel scene with live lofi radio, rain ambience, Pomodoro, stopwatch, and notes.',
      action: { label: isRtl ? 'ورود به اتاق شب' : 'Enter Study Room', target: 'study' },
    };
  }

  if (/(تماس|ارتباط|همکاری|استخدام|پایان‌نامه|contact|hire|connect|linkedin|collab|thesis)/i.test(q)) {
    return {
      text: isRtl
        ? `${cv.cta}\nلینک‌های عمومی:\n• LinkedIn: linkedin.com/in/amirali-satvati/\n• GitHub: github.com/amiralisatvati\n(ایمیل و شماره تماس برای حفظ حریم خصوصی در سایت قرار نگرفته‌اند.)`
        : `${cv.cta}\nPublic links:\n• LinkedIn: linkedin.com/in/amirali-satvati/\n• GitHub: github.com/amiralisatvati\n(Personal phone & email are intentionally omitted for privacy.)`,
      action: { label: isRtl ? 'باز کردن لینک‌های ارتباط' : 'Open Contact Links', target: 'contact' },
    };
  }

  if (/(ترمینال|کد|terminal|summary|command)/i.test(q)) {
    return {
      text: isRtl
        ? 'ترمینال AMIRALI.OS دستورهای شبیه R مثل summary(amirali) و str(amirali) را پشتیبانی می‌کند!'
        : 'The built-in terminal supports R-style commands like summary(amirali), str(amirali), and cor.test()!',
      action: { label: isRtl ? 'باز کردن ترمینال' : 'Open Terminal', target: 'terminal' },
    };
  }

  return {
    text: isRtl
      ? 'می‌توانی درباره رزومه و معدل، پروژه‌های گیت‌هاب، شواهد مهارت‌ها (R/Python/Power BI)، انتخاب آزمون آماری، اتاق مطالعه شب یا راه‌های همکاری بپرسی!'
      : 'Ask me about the CV & GPA, GitHub case studies, evidence-backed skills (R/Python/Power BI), choosing a statistical test, the Night Study Room, or how to connect!',
    action: { label: isRtl ? 'مشاهده وب‌سایت و مقالات' : 'Open Website & Articles', target: 'web' },
  };
}

function getWelcomeMessage(locale: 'en' | 'fa'): ChatMessage {
  return {
    id: 'welcome',
    role: 'bot',
    text:
      locale === 'fa'
        ? 'سلام! اینجا گفت‌وگوی راهنمای AMIRALI.OS است. از دکمه‌های سریع استفاده کن یا هر سؤالی درباره رزومه، پروژه‌ها، ابزارهای آماری یا همکاری بپرس.'
        : 'Hey! This is the guided AMIRALI.OS portfolio chat. Pick a quick topic or ask about projects, real skill evidence, statistical tests, or collaboration.',
  };
}

export function ChatWindow({
  locale,
  onOpenApp,
  onOpenRecruiter,
  onEnterStudyRoom,
}: ChatWindowProps) {
  const isRtl = locale === 'fa';
  const endRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.filter(
            (m): m is ChatMessage =>
              Boolean(m) &&
              typeof (m as ChatMessage).id === 'string' &&
              ((m as ChatMessage).role === 'user' || (m as ChatMessage).role === 'bot') &&
              typeof (m as ChatMessage).text === 'string'
          );
        }
      }
    } catch {
      // Fallback
    }
    return [getWelcomeMessage(locale)];
  });
  const [draft, setDraft] = useState('');

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome' ? [getWelcomeMessage(locale)] : prev
    );
  }, [locale]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore storage error
    }
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    osAudio.blip(640);
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: clean };
    const reply = buildReply(clean, locale);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      role: 'bot',
      text: reply.text,
      action: reply.action,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setDraft('');
  };

  const triggerAction = (target: string) => {
    osAudio.blip(680);
    if (target === 'recruiter') onOpenRecruiter();
    else if (target === 'study') onEnterStudyRoom();
    else onOpenApp(target);
  };

  const resetChat = () => {
    osAudio.blip(460);
    setMessages([getWelcomeMessage(locale)]);
  };

  return (
    <div dir={isRtl ? 'rtl' : 'ltr'} className="flex h-full min-h-[380px] flex-col bg-[#FAF8F3] text-[#111318]">
      {/* Header strip */}
      <div className="flex items-center justify-between border-b-2 border-[#0D0B18] bg-[#E8E2D4] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <img
            src="/assets/pixel-cat-512.png"
            alt="Amirali"
            className="pixel-art h-7 w-7 border-2 border-[#0D0B18] bg-[#0B0E1D] object-cover"
          />
          <div>
            <p className="font-pixel text-[9.5px] font-bold leading-none">
              {isRtl ? 'چت راهنمای امیرعلی' : 'AMIRALI.OS CHAT'}
            </p>
            <p className="mt-0.5 text-[10px] text-[#0F766E]">
              {isRtl ? 'پاسخ سریع از داده‌های واقعی پورتفولیو' : 'Instant answers from real portfolio data'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={resetChat}
          title={isRtl ? 'شروع دوباره چت' : 'Reset chat'}
          className="pixel-btn inline-flex h-7 cursor-pointer items-center gap-1 border-[#0D0B18] bg-[#FAF8F3] px-2 text-[10px] font-medium hover:bg-[#FDE68A]"
        >
          <RotateCcw className="h-3 w-3" />
          <span>{isRtl ? 'پاک' : 'Clear'}</span>
        </button>
      </div>

      {/* Quick prompt chips */}
      <div className="no-scrollbar flex gap-1.5 overflow-x-auto border-b border-[#0D0B18]/15 bg-[#F2EDE2] px-3 py-2">
        {QUICK_PROMPTS[locale].map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => sendMessage(prompt)}
            className="shrink-0 cursor-pointer rounded-[3px] border border-[#0D0B18]/30 bg-white px-2.5 py-1 text-[10.5px] font-medium whitespace-nowrap text-[#111318] transition-colors hover:border-[#0F766E] hover:bg-[#0F766E] hover:text-white"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] whitespace-pre-line rounded-[4px] border-2 border-[#0D0B18] px-3 py-2 text-xs leading-relaxed shadow-[2px_2px_0_rgba(13,11,24,0.45)] ${
                m.role === 'user'
                  ? 'bg-[#0F766E] text-white'
                  : 'bg-white text-[#111318]'
              }`}
            >
              {m.role === 'bot' && (
                <span className="mb-1 inline-flex items-center gap-1 font-pixel text-[8px] text-[#0F766E]">
                  <Sparkles className="h-2.5 w-2.5" />
                  <span>{isRtl ? 'پاسخ' : 'GUIDE'}</span>
                </span>
              )}
              <p>{m.text}</p>
              {m.action && (
                <button
                  type="button"
                  onClick={() => triggerAction(m.action!.target)}
                  className="pixel-btn mt-2 inline-flex cursor-pointer items-center gap-1 border-[#0D0B18] bg-[#F59E0B] px-2.5 py-1 font-pixel text-[8.5px] font-bold text-[#111318] hover:bg-[#FBBF24]"
                >
                  <span>{m.action.label}</span>
                </button>
              )}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(draft);
        }}
        className="flex items-center gap-2 border-t-2 border-[#0D0B18] bg-[#E8E2D4] p-2.5"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            isRtl ? 'مثلاً: کدام آزمون آماری خوبه؟' : 'e.g. Which test should I use?'
          }
          className="w-full rounded-[3px] border-2 border-[#0D0B18] bg-white px-3 py-2 text-xs outline-none focus:border-[#0F766E]"
        />
        <button
          type="submit"
          aria-label={isRtl ? 'ارسال پیام' : 'Send message'}
          className="pixel-btn inline-flex h-9 w-10 shrink-0 cursor-pointer items-center justify-center border-[#0D0B18] bg-[#0F766E] text-white hover:bg-[#115E59]"
        >
          <Send className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`} />
        </button>
      </form>
    </div>
  );
}

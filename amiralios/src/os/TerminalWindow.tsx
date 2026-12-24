import React, { useEffect, useRef, useState } from 'react';
import { MINI_PROJECTS, SKILL_EVIDENCE } from '../concepts/data';
import { osAudio } from './audioEngine';

interface TerminalWindowProps {
  locale: 'en' | 'fa';
  openWindowCount: number;
  wallpaperName: string;
  onOpenApp: (id: string) => void;
  onOpenProject: (id: string) => void;
  onPlayPodcast: (index: number) => void;
  onSetWallpaper: (index: number) => void;
  onTile: () => void;
  onEnterRoom?: () => void;
  onOpenRecruiter?: () => void;
  onOpenSecrets?: () => void;
  onOpenWelcome?: () => void;
}

interface TermLine {
  id: number;
  kind: 'cmd' | 'out' | 'accent' | 'err';
  text: string;
}

const COMMANDS = [
  'help',
  'whoami',
  'stats',
  'skills',
  'projects',
  'ls',
  'cat',
  'open',
  'podcast',
  'calc',
  'wall',
  'tile',
  'room',
  'chill',
  'recruiter',
  'secrets',
  'welcome',
  'date',
  'neofetch',
  'quote',
  'echo',
  'summary(amirali)',
  'str(amirali)',
  'cor.test()',
  'clear',
];

// Safe recursive-descent arithmetic evaluator (no eval / Function)
function safeCalc(expr: string): number | null {
  const cleaned = expr.replace(/\s+/g, '');
  if (!/^[0-9+\-*/().]+$/.test(cleaned) || cleaned.length > 64) return null;
  let pos = 0;

  const parseExpr = (): number => {
    let val = parseTerm();
    while (pos < cleaned.length && (cleaned[pos] === '+' || cleaned[pos] === '-')) {
      const op = cleaned[pos++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parseFactor();
    while (pos < cleaned.length && (cleaned[pos] === '*' || cleaned[pos] === '/')) {
      const op = cleaned[pos++];
      const rhs = parseFactor();
      val = op === '*' ? val * rhs : val / rhs;
    }
    return val;
  };

  const parseFactor = (): number => {
    if (cleaned[pos] === '(') {
      pos++;
      const val = parseExpr();
      if (cleaned[pos] !== ')') throw new Error('paren');
      pos++;
      return val;
    }
    if (cleaned[pos] === '-') {
      pos++;
      return -parseFactor();
    }
    const start = pos;
    while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos])) pos++;
    if (start === pos) throw new Error('num');
    const n = Number(cleaned.slice(start, pos));
    if (!Number.isFinite(n)) throw new Error('nan');
    return n;
  };

  try {
    const res = parseExpr();
    if (pos !== cleaned.length || !Number.isFinite(res)) return null;
    return Number(res.toFixed(6));
  } catch {
    return null;
  }
}

export function TerminalWindow({
  locale,
  openWindowCount,
  wallpaperName,
  onOpenApp,
  onOpenProject,
  onPlayPodcast,
  onSetWallpaper,
  onTile,
  onEnterRoom,
  onOpenRecruiter,
  onOpenSecrets,
  onOpenWelcome,
}: TerminalWindowProps) {
  const lineId = useRef(10);
  const inputRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  const isRtl = locale === 'fa';
  const [lines, setLines] = useState<TermLine[]>([
    {
      id: 1,
      kind: 'accent',
      text: isRtl
        ? 'ترمینال AMIRALI.OS v2.0 — برای راهنما بنویسید "help".'
        : 'AMIRALI.OS Terminal v2.0 — type "help" to explore.',
    },
    {
      id: 2,
      kind: 'out',
      text: isRtl
        ? 'پیشنهاد: stats · skills · projects · neofetch · podcast 1'
        : 'Try: stats · skills · projects · neofetch · podcast 1',
    },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const push = (kind: TermLine['kind'], text: string) => {
    const id = ++lineId.current;
    setLines((prev) => [...prev.slice(-140), { id, kind, text }]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    push('cmd', `amirali@os:~$ ${trimmed}`);
    setHistory((h) => [trimmed, ...h.slice(0, 30)]);
    setHistIdx(-1);

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ');

    switch (cmd) {
      case 'clear':
        setLines([]);
        return;

      case 'help':
        push(
          'out',
          [
            'Core commands:',
            '  whoami              identity summary',
            '  stats               honest portfolio & session stats',
            '  skills              tools, stack & focus areas',
            `  projects            list all ${MINI_PROJECTS.length} portfolio projects`,
            '  open <app>          web | projects | credentials | arcade | deck | about | contact',
            `  podcast <1-${MINI_PROJECTS.length}>      play mini-podcast for a project on podcast.deck`,
            '  ls [-a]             list desktop items (-a shows hidden)',
            '  cat amirali.txt     print profile note',
            '  room / chill        enter cozy pixel-art night study room',
            '  recruiter           open executive recruiter summary',
            '  secrets             open hidden Easter egg folder',
            '  welcome             reopen WELCOME.txt guide',
            '  calc <expr>         evaluate arithmetic (e.g. calc (4+6)*2.5)',
            '  wall <1-6>          switch desktop wallpaper',
            '  tile                tile open windows side-by-side',
            '  neofetch            system & OS card',
            '  date                current Mashhad time',
            '  quote               short statistical line',
            '  echo <text>         print text',
            '  summary(amirali)    R-style statistical profile summary',
            '  str(amirali)        R-style structure of portfolio object',
            '  cor.test()          sample correlation demo & Stats Lab link',
            '  clear               clear screen',
          ].join('\n')
        );
        return;

      case 'whoami':
        push(
          'accent',
          'Amirali\nB.Sc. in Statistics (8th sem, GPA 15.32 / Last term 18.29)\nFerdowsi University of Mashhad\nData Analysis · Business Intelligence · Creative Web'
        );
        return;

      case 'stats':
        push(
          'out',
          [
            '── Portfolio & Session ────────────────────────',
            `  Projects synced     : ${MINI_PROJECTS.length}`,
            '  Public GitHub repos : Data-Analysis-Project, ml-course-maktabkhooneh,',
            '                        university-simulation-project, -university-codes,',
            '                        -python-R, noqte-maks',
            '  Verified credentials: 19 entries (privacy redacted)',
            `  Active wallpaper    : ${wallpaperName}`,
            `  Open windows        : ${openWindowCount}`,
            `  Viewport            : ${window.innerWidth}×${window.innerHeight}`,
            '  Location / TZ       : Mashhad (Asia/Tehran)',
          ].join('\n')
        );
        return;

      case 'summary(amirali)': {
        const ghCount = MINI_PROJECTS.filter((p) => Boolean(p.github)).length;
        const liveCount = MINI_PROJECTS.filter((p) => Boolean(p.liveUrl)).length;
        push(
          'accent',
          [
            '> summary(amirali)',
            '   Degree           : B.Sc. Statistics (8th sem, FUM)',
            '   Credits / GPA    : 120 credits | Overall 15.32 | Last term 18.29',
            '   Top Grades       : Survival=20.0, Simulation=20.0, MultivarII=19.67',
            `   Curated Projects : ${MINI_PROJECTS.length} (${ghCount} GitHub repos + ${liveCount} live web apps)`,
            '   Certificates     : 19 verified (privacy redacted)',
            '   Focus            : Data Analysis, Power BI/DAX, R Shiny, Python ML',
          ].join('\n')
        );
        return;
      }

      case 'str(amirali)': {
        const ghCount = MINI_PROJECTS.filter((p) => Boolean(p.github)).length;
        push(
          'out',
          [
            '> str(amirali)',
            "List of 6",
            " $ role       : chr \"Statistics Student & Data Analyst\"",
            " $ university : chr \"Ferdowsi University of Mashhad\"",
            " $ languages  : chr [1:4] \"R\" \"Python\" \"DAX\" \"SQL/Web\"",
            " $ tools      : chr [1:4] \"RStudio/Shiny\" \"Power BI\" \"SPSS\" \"Git\"",
            ` $ featured   : int ${ghCount}  (github.com/amiralisatvati)`,
            " $ open_to    : chr \"Thesis analysis, BI dashboards, R/Python work\"",
          ].join('\n')
        );
        return;
      }

      case 'cor.test()':
        push(
          'accent',
          [
            '> cor.test(x, y, method = "pearson")',
            '  Tip: Try the live interactive Correlation Lab inside stats.ml!',
            '  Click points, add outliers, and compare Pearson r vs Spearman ρ vs Kendall τ.',
            '  Opening stats.ml ...',
          ].join('\n')
        );
        onOpenApp('arcade');
        return;

      case 'skills':
        push(
          'out',
          [
            '── Evidence-Backed Toolkit ────────────────────',
            ...SKILL_EVIDENCE.flatMap((sk) => [
              `  ${sk.tool}`,
              `    proof : ${sk.evidenceEn}`,
              `    grade : ${sk.courseNoteEn}`,
            ]),
            '',
            'Interests: Statistical Analysis · Visualization · ML · BI',
          ].join('\n')
        );
        return;

      case 'projects':
        push(
          'out',
          MINI_PROJECTS.map(
            (p) =>
              `  [${p.index}] ${p.title.padEnd(14)} ${p.stack.padEnd(18)} (${p.tag})`
          ).join('\n') + '\n\nTip: run "podcast 1" or "open projects" to explore.'
        );
        return;

      case 'ls':
        push(
          'out',
          arg.includes('-a')
            ? 'amirali.web/   projects/   credentials/   arcade.app   podcast.deck   terminal.app   amirali.txt   WELCOME.txt   contact.app   .secrets/'
            : 'amirali.web/   projects/   credentials/   arcade.app   podcast.deck   terminal.app   amirali.txt   contact.app'
        );
        return;

      case 'room':
      case 'chill':
        if (onEnterRoom) {
          onEnterRoom();
          push('accent', 'Entering cozy night study room (Desk 02)...');
        }
        return;

      case 'recruiter':
        if (onOpenRecruiter) {
          onOpenRecruiter();
          push('accent', 'Opened Recruiter Mode.');
        }
        return;

      case 'secrets':
        if (onOpenSecrets) {
          onOpenSecrets();
          push('accent', 'You discovered secrets/ ✨');
        }
        return;

      case 'welcome':
        if (onOpenWelcome) {
          onOpenWelcome();
          push('accent', 'Opened WELCOME.txt');
        }
        return;

      case 'cd':
        if (arg.includes('secret')) {
          onOpenSecrets?.();
          push('accent', 'Unlocked secrets/ ✨');
        } else if (arg.includes('proj')) {
          onOpenApp('projects');
          push('accent', 'Opened projects/');
        } else {
          push('out', `cd: ${arg || '~'}`);
        }
        return;

      case 'cat':
        if (!arg || arg === 'amirali.txt') {
          push(
            'out',
            'Amirali — Statistics undergraduate at Ferdowsi University of Mashhad.\nTurning raw datasets into clear, honest visual narratives.\nGitHub: github.com/amiralisatvati\nLinkedIn: linkedin.com/in/amirali-satvati/'
          );
        } else {
          const found = MINI_PROJECTS.find(
            (p) => p.id === arg.toLowerCase() || p.index === arg || p.title.toLowerCase().includes(arg.toLowerCase())
          );
          if (found) {
            push(
              'accent',
              `${found.index} · ${found.title}\nTag: ${found.tag}\nStack: ${found.stack}${found.github ? `\nRepo: ${found.github}` : ''}`
            );
            onOpenProject(found.id);
          } else {
            push('err', `cat: ${arg}: file not found`);
          }
        }
        return;

      case 'open': {
        const key = arg.toLowerCase();
        const valid = ['web', 'projects', 'credentials', 'arcade', 'deck', 'about', 'contact'];
        if (key === 'secrets' || key === '.secrets') {
          onOpenSecrets?.();
          push('accent', 'Opened secrets/');
        } else if (key === 'recruiter') {
          onOpenRecruiter?.();
          push('accent', 'Opened recruiter mode');
        } else if (key === 'room' || key === 'chill') {
          onEnterRoom?.();
          push('accent', 'Switched to Desk 02 Study Room');
        } else if (valid.includes(key)) {
          onOpenApp(key);
          push('accent', `Launched ${key}`);
        } else {
          push('err', `Unknown app "${arg}". Try: ${valid.join(', ')}, room, recruiter, secrets`);
        }
        return;
      }

      case 'podcast': {
        const num = Number(arg);
        if (Number.isInteger(num) && num >= 1 && num <= MINI_PROJECTS.length) {
          onPlayPodcast(num - 1);
          push('accent', `▶ Playing podcast episode 0${num}: ${MINI_PROJECTS[num - 1].title}`);
        } else {
          push('err', `Usage: podcast <1-${MINI_PROJECTS.length}>`);
        }
        return;
      }

      case 'calc': {
        const val = safeCalc(arg);
        if (val === null) push('err', 'Usage: calc <expression> (digits and + - * / ( ) only)');
        else push('accent', `= ${val}`);
        return;
      }

      case 'wall': {
        const idx = Number(arg);
        if (Number.isInteger(idx) && idx >= 1 && idx <= 6) {
          onSetWallpaper(idx - 1);
          push('accent', `Switched wallpaper to preset #${idx}`);
        } else {
          push('err', 'Usage: wall <1-6>');
        }
        return;
      }

      case 'tile':
        onTile();
        push('accent', 'Tiled open windows side-by-side.');
        return;

      case 'date':
        push(
          'out',
          new Date().toLocaleString('en-GB', {
            timeZone: 'Asia/Tehran',
            dateStyle: 'full',
            timeStyle: 'medium',
          }) + ' (IRST)'
        );
        return;

      case 'neofetch':
        push(
          'accent',
          [
            '   ██████╗   OS      : AMIRALI.OS',
            '  ██╔════╝   User    : amirali@mashhad',
            '  ╚█████╗    School  : Ferdowsi Univ. (Statistics)',
            '   ╚═══██╗   Stack   : R · Python · Power BI · SPSS',
            '  ██████╔╝   Voice   : Gemini TTS (fa/en)',
            '  ╚═════╝    Wall    : ' + wallpaperName,
          ].join('\n')
        );
        return;

      case 'quote': {
        const quotes = [
          '“In God we trust; all others must bring data.”',
          '“All models are wrong, but some are useful.” — G. Box',
          '“Torture the data, and it will confess to anything.” — R. Coase',
          '“Silence frames the signal.”',
        ];
        push('out', quotes[Math.floor(Math.random() * quotes.length)]);
        return;
      }

      case 'echo':
        push('out', arg);
        return;

      default:
        push('err', `command not found: ${cmd}. Type "help".`);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      osAudio.blip(600);
      runCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const next = Math.min(history.length - 1, histIdx + 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setInput('');
      } else {
        const next = histIdx - 1;
        setHistIdx(next);
        setInput(history[next]);
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const match = COMMANDS.find((c) => c.startsWith(input.trim().toLowerCase()));
      if (match) setInput(match + ' ');
    }
  };

  return (
    <div
      onClick={() => inputRef.current?.focus()}
      className="flex h-full min-h-[340px] flex-col bg-[#080C16] p-3.5 font-mono text-[12px] leading-relaxed text-[#E6EDF3]"
    >
      {/* Quick action pixel chips */}
      <div className="no-scrollbar mb-2.5 flex items-center gap-1.5 overflow-x-auto border-b-2 border-white/10 pb-2">
        {['summary(amirali)', 'str(amirali)', 'skills', 'projects', 'cor.test()', 'help'].map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              osAudio.blip(620);
              runCommand(cmd);
            }}
            className="pixel-btn shrink-0 cursor-pointer border-[#0D0B18] bg-[#162032] px-2 py-0.5 font-pixel text-[9px] text-[#7EE787] hover:bg-[#1E2E4A]"
          >
            {cmd}
          </button>
        ))}
      </div>

      {/* Terminal output buffer */}
      <div className="flex-1 space-y-1.5 overflow-y-auto whitespace-pre-wrap break-words pe-1">
        {lines.map((l) => (
          <div
            key={l.id}
            className={
              l.kind === 'cmd'
                ? 'font-semibold text-[#58A6FF]'
                : l.kind === 'accent'
                  ? 'text-[#FDE68A]'
                  : l.kind === 'err'
                    ? 'text-[#F87171]'
                    : 'text-[#C9D1D9]'
            }
          >
            {l.text}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Live prompt */}
      <div className="mt-2.5 flex items-center gap-2 border-t-2 border-white/10 pt-2">
        <span className="shrink-0 font-semibold text-[#7EE787]">amirali@os:~$</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          autoFocus
          spellCheck={false}
          aria-label="Terminal command input"
          className="w-full bg-transparent text-[#E6EDF3] outline-none caret-[#F59E0B]"
          placeholder={isRtl ? 'دستور را بنویسید...' : 'type a command...'}
        />
      </div>
    </div>
  );
}

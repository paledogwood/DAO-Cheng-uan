"use client";

import type { CSSProperties, FormEvent } from "react";
import { useState } from "react";

type Stem = "甲" | "乙" | "丙" | "丁" | "戊" | "己" | "庚" | "辛" | "壬" | "癸";
type Branch = "子" | "丑" | "寅" | "卯" | "辰" | "巳" | "午" | "未" | "申" | "酉" | "戌" | "亥";
type ElementName = "木" | "火" | "土" | "金" | "水";
type Gender = "none" | "female" | "male";

type Pillar = {
  stem: Stem;
  branch: Branch;
};

type Pillars = {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar;
};

type ElementCounts = Record<ElementName, number>;

type ResultData = {
  name: string;
  place: string;
  date: string;
  trueSolarDate: string;
  longitude: number;
  solarOffsetMinutes: number;
  pillars: Pillars;
  counts: ElementCounts;
  gender: Gender;
};

const stems: Stem[] = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const branches: Branch[] = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const elements: Record<Stem | Branch, ElementName> = {
  甲: "木",
  乙: "木",
  丙: "火",
  丁: "火",
  戊: "土",
  己: "土",
  庚: "金",
  辛: "金",
  壬: "水",
  癸: "水",
  子: "水",
  丑: "土",
  寅: "木",
  卯: "木",
  辰: "土",
  巳: "火",
  午: "火",
  未: "土",
  申: "金",
  酉: "金",
  戌: "土",
  亥: "水",
};
const elementColors: Record<ElementName, string> = {
  木: "#50624d",
  火: "#9e2f24",
  土: "#b08a42",
  金: "#6f817d",
  水: "#2f566e",
};
const elementWords: Record<ElementName, string> = {
  木: "木主生发、规划与伸展。木气明显的人，常重视成长路径、秩序感和长期累积。",
  火: "火主明朗、表达与照见。火气明显的人，通常反应快，重视热情、可见度和精神动力。",
  土: "土主承载、稳定与转化。土气明显的人，容易承担事务，也需要留意不要过度消耗自己。",
  金: "金主收敛、判断与边界。金气明显的人，常有标准感，适合处理规则、审美和决断。",
  水: "水主流动、记忆与弹性。水气明显的人，感受力与适应力较强，也需要清晰的方向感。",
};
const monthTerms: { m: number; d: number; branch: Branch }[] = [
  { m: 1, d: 6, branch: "丑" },
  { m: 2, d: 4, branch: "寅" },
  { m: 3, d: 6, branch: "卯" },
  { m: 4, d: 5, branch: "辰" },
  { m: 5, d: 6, branch: "巳" },
  { m: 6, d: 6, branch: "午" },
  { m: 7, d: 7, branch: "未" },
  { m: 8, d: 8, branch: "申" },
  { m: 9, d: 8, branch: "酉" },
  { m: 10, d: 8, branch: "戌" },
  { m: 11, d: 7, branch: "亥" },
  { m: 12, d: 7, branch: "子" },
];
const elementOrder: ElementName[] = ["木", "火", "土", "金", "水"];
const standardMeridian = 120;
const placeLongitudes: Record<string, number> = {
  北京: 116.41,
  天津: 117.2,
  上海: 121.47,
  重庆: 106.55,
  河北: 114.51,
  山西: 112.55,
  辽宁: 123.43,
  吉林: 125.32,
  黑龙江: 126.64,
  江苏: 118.78,
  浙江: 120.16,
  安徽: 117.28,
  福建: 119.3,
  江西: 115.86,
  山东: 117.12,
  河南: 113.62,
  湖北: 114.31,
  湖南: 112.94,
  广东: 113.27,
  海南: 110.35,
  四川: 104.07,
  贵州: 106.63,
  云南: 102.71,
  陕西: 108.94,
  甘肃: 103.83,
  青海: 101.78,
  台湾: 121.56,
  内蒙古: 111.75,
  广西: 108.37,
  西藏: 91.13,
  宁夏: 106.23,
  新疆: 87.62,
  香港: 114.17,
  澳门: 113.54,
  郑州: 113.62,
  洛阳: 112.45,
  开封: 114.31,
  杭州: 120.16,
  广州: 113.27,
  深圳: 114.06,
  南京: 118.78,
  成都: 104.07,
  西安: 108.94,
  武汉: 114.31,
  长沙: 112.94,
  济南: 117.12,
  青岛: 120.38,
  厦门: 118.09,
  昆明: 102.71,
  乌鲁木齐: 87.62,
  哈尔滨: 126.64,
  长春: 125.32,
  沈阳: 123.43,
};

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

function pillarFromIndex(index: number): Pillar {
  return { stem: stems[mod(index, 10)], branch: branches[mod(index, 12)] };
}

function jdn(year: number, month: number, day: number) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function getYearPillar(date: Date) {
  const year = date.getFullYear();
  const lichun = new Date(year, 1, 4, 0, 0);
  const gzYear = date < lichun ? year - 1 : year;
  return pillarFromIndex(gzYear - 1984);
}

function getMonthBranch(date: Date) {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  let current: Branch = "子";
  for (const term of monthTerms) {
    if (m > term.m || (m === term.m && d >= term.d)) current = term.branch;
  }
  return current;
}

function getMonthPillar(date: Date, yearStem: Stem): Pillar {
  const branch = getMonthBranch(date);
  const monthNumberFromYin = mod(branches.indexOf(branch) - branches.indexOf("寅"), 12);
  const startStemByYearStem: Record<Stem, number> = {
    甲: 2,
    己: 2,
    乙: 4,
    庚: 4,
    丙: 6,
    辛: 6,
    丁: 8,
    壬: 8,
    戊: 0,
    癸: 0,
  };
  const stem = stems[mod(startStemByYearStem[yearStem] + monthNumberFromYin, 10)];
  return { stem, branch };
}

function getDayPillar(date: Date) {
  const index = mod(jdn(date.getFullYear(), date.getMonth() + 1, date.getDate()) + 11, 60);
  return pillarFromIndex(index);
}

function getHourPillar(date: Date, dayStem: Stem) {
  const hour = date.getHours();
  const branchIndex = hour === 23 ? 0 : Math.floor((hour + 1) / 2) % 12;
  const startStemByDayStem: Record<Stem, number> = {
    甲: 0,
    己: 0,
    乙: 2,
    庚: 2,
    丙: 4,
    辛: 4,
    丁: 6,
    壬: 6,
    戊: 8,
    癸: 8,
  };
  return { stem: stems[mod(startStemByDayStem[dayStem] + branchIndex, 10)], branch: branches[branchIndex] };
}

function formatPillar(p: Pillar) {
  return `${p.stem}${p.branch}`;
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function formatDateTime(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function dayOfYear(date: Date) {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date.getTime() - start.getTime()) / 86400000);
}

function equationOfTimeMinutes(date: Date) {
  const b = (2 * Math.PI * (dayOfYear(date) - 81)) / 364;
  return 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
}

function trueSolarOffsetMinutes(date: Date, longitude: number) {
  return (longitude - standardMeridian) * 4 + equationOfTimeMinutes(date);
}

function toTrueSolarTime(date: Date, longitude: number) {
  const offset = trueSolarOffsetMinutes(date, longitude);
  return {
    offset,
    date: new Date(date.getTime() + offset * 60000),
  };
}

function longitudeForPlace(place: string) {
  const normalized = place.trim();
  if (!normalized) return null;
  const exact = placeLongitudes[normalized];
  if (exact) return exact;
  const matched = Object.entries(placeLongitudes).find(([name]) => normalized.includes(name));
  return matched?.[1] ?? null;
}

function countElements(pillars: Pillar[]) {
  const counts: ElementCounts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  pillars.forEach((p) => {
    counts[elements[p.stem]] += 1;
    counts[elements[p.branch]] += 1;
  });
  return counts;
}

function strongest(counts: ElementCounts) {
  return [...elementOrder].sort((a, b) => counts[b] - counts[a])[0];
}

function weakest(counts: ElementCounts) {
  return [...elementOrder].sort((a, b) => counts[a] - counts[b])[0];
}

function genderText(gender: Gender) {
  if (gender === "female") return "女";
  if (gender === "male") return "男";
  return "未指定性别";
}

function ResultPanel({ result }: { result: ResultData | null }) {
  if (!result) {
    return (
      <div className="panel result-panel" aria-live="polite">
        <div className="empty-state">
          <div>
            <strong>未入局</strong>
            输入日期与具体时间后，这里会显示年、月、日、时四柱，以及一个克制的五行结构分析。
          </div>
        </div>
      </div>
    );
  }

  const { name, place, date, trueSolarDate, longitude, solarOffsetMinutes, pillars, counts, gender } = result;
  const dayMaster = pillars.day.stem;
  const dayMasterElement = elements[dayMaster];
  const dominant = strongest(counts);
  const subtle = weakest(counts);
  const allPillars = [pillars.year, pillars.month, pillars.day, pillars.hour];
  const pillarItems: [string, Pillar][] = [
    ["年柱", pillars.year],
    ["月柱", pillars.month],
    ["日柱", pillars.day],
    ["时柱", pillars.hour],
  ];
  const max = Math.max(...Object.values(counts), 1);

  return (
    <div className="panel result-panel" aria-live="polite">
      <div className="result-top">
        <h3 className="result-title">{name ? `${name}的四柱` : "四柱排盘"}</h3>
        <div className="result-time">
          钟表时间 {date}
          <br />
          真太阳时 {trueSolarDate}
          <br />
          {place || "出生地未填写"} · 东经 {longitude.toFixed(2)}° · {genderText(gender)}
        </div>
      </div>
      <div className="pillars">
        {pillarItems.map(([label, pillar]) => {
          return (
            <div className="pillar" key={label}>
              <small>{label}</small>
              <div className="chars">{formatPillar(pillar)}</div>
              <div className="element">
                {elements[pillar.stem]} · {elements[pillar.branch]}
              </div>
            </div>
          );
        })}
      </div>
      <div className="analysis">
        <div className="reading">
          <h3>五行分布</h3>
          <div className="element-bars">
            {elementOrder.map((element) => (
              <div className="bar-row" key={element}>
                <span>{element}</span>
                <div className="bar">
                  <span
                    style={
                      {
                        "--w": `${Math.max(8, (counts[element] / max) * 100)}%`,
                        "--c": elementColors[element],
                      } as CSSProperties
                    }
                  />
                </div>
                <span>{counts[element]}</span>
              </div>
            ))}
          </div>
          <p>
            此局以{dominant}气较显，{subtle}
            气较少。偏多之处可视为惯性与资源，偏少之处可视为需要被照看的能力。
          </p>
        </div>
        <div className="reading">
          <h3>日主观察</h3>
          <ul>
            <li>
              日主为{dayMaster}
              {dayMasterElement}，可先从{dayMasterElement}的性情理解自我节奏。
            </li>
            <li>{elementWords[dayMasterElement]}</li>
            <li>月令为{pillars.month.branch}，它提供季节背景，会影响日主力量的舒展程度。</li>
            <li>本次以真太阳时排盘，较钟表时间修正{solarOffsetMinutes >= 0 ? "增加" : "减少"}约{Math.abs(Math.round(solarOffsetMinutes))}分钟。</li>
            <li>四柱合看为：{allPillars.map(formatPillar).join(" · ")}。</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [result, setResult] = useState<ResultData | null>(null);
  const [place, setPlace] = useState("");
  const [longitude, setLongitude] = useState("120.00");

  function handlePlaceChange(value: string) {
    setPlace(value);
    const inferredLongitude = longitudeForPlace(value);
    if (inferredLongitude !== null) setLongitude(inferredLongitude.toFixed(2));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const birthDate = String(form.get("birthDate") || "");
    const birthTime = String(form.get("birthTime") || "");
    if (!birthDate || !birthTime) return;

    const clockDate = new Date(`${birthDate}T${birthTime}:00`);
    const longitudeValue = Number(form.get("longitude") || standardMeridian);
    const safeLongitude = Number.isFinite(longitudeValue) ? longitudeValue : standardMeridian;
    const solarTime = toTrueSolarTime(clockDate, safeLongitude);
    const year = getYearPillar(solarTime.date);
    const month = getMonthPillar(solarTime.date, year.stem);
    const day = getDayPillar(solarTime.date);
    const hour = getHourPillar(solarTime.date, day.stem);
    const pillars = { year, month, day, hour };

    setResult({
      name: String(form.get("name") || "").trim(),
      place: String(form.get("place") || "").trim(),
      gender: String(form.get("gender") || "none") as Gender,
      date: `${birthDate} ${birthTime}`,
      trueSolarDate: formatDateTime(solarTime.date),
      longitude: safeLongitude,
      solarOffsetMinutes: solarTime.offset,
      pillars,
      counts: countElements([year, month, day, hour]),
    });
  }

  return (
    <>
      <nav aria-label="页面导航">
        <div className="brand">
          <span className="brand-mark">澄</span>
          <span>CHENG GUAN</span>
        </div>
        <div className="nav-links">
          <a href="#concepts">概念</a>
          <a href="#calculator">测算</a>
          <a href="#method">方法</a>
        </div>
      </nav>

      <header className="page">
        <div className="hero-copy">
          <div className="eyebrow">Daoist Calendar Reading</div>
          <h1>澄观</h1>
          <p className="subtitle">
            观察一个出生时刻在岁、月、日、时中的位置。页面把八字视作传统时间语言：可用来认识节律、性情倾向与五行结构，而非决定命运。
          </p>
          <div className="hero-actions">
            <a className="ghost-link" href="#calculator">
              输入出生时间
            </a>
            <a className="ghost-link" href="#concepts">
              先看基础概念
            </a>
          </div>
        </div>
      </header>

      <main className="page">
        <section id="concepts">
          <div className="section-head">
            <div className="kicker">GLOSSARY</div>
            <div>
              <h2>先明其名，再看其象。</h2>
              <p className="lead">
                八字分析先从名词的层级进入：出生时刻形成四柱，四柱由天干与地支组成，干支相遇构成甲子循环，五行则用来观察这一组时间符号的气质分布。
              </p>
            </div>
          </div>

          <figure className="pillar-diagram" aria-label="四柱与八字关系图">
            <div className="pillar-diagram-frame">
              <img
                src="/assets/four-pillars-relation.png"
                alt="出生年、出生月、出生日、出生时分别对应年柱、月柱、日柱、时柱；每柱由天干与地支组成，合为八个字。"
              />
            </div>
          </figure>

          <div className="concept-map" aria-label="八字概念层级流程">
            <div className="concept-flow">
              <article className="flow-card">
                <span className="step-label">01 · TIME</span>
                <h3>出生时间</h3>
                <p>八字先从出生年、月、日、时这四个时间单位开始，不是单看一个符号。</p>
                <div className="time-units" aria-label="出生时间单位">
                  <span>出生年</span>
                  <span>出生月</span>
                  <span>出生日</span>
                  <span>出生时</span>
                </div>
              </article>

              <article className="flow-card">
                <span className="step-label">02 · STRUCTURE</span>
                <h3>四柱骨架</h3>
                <p>四柱承接四个时间位置：年柱、月柱、日柱、时柱。它们是八字结构的骨架。</p>
                <div className="mini-pillars" aria-label="年柱、月柱、日柱、时柱">
                  <div className="mini-pillar">
                    <strong>年柱</strong>
                    <span>
                      天干
                      <br />
                      地支
                    </span>
                  </div>
                  <div className="mini-pillar">
                    <strong>月柱</strong>
                    <span>
                      天干
                      <br />
                      地支
                    </span>
                  </div>
                  <div className="mini-pillar">
                    <strong>日柱</strong>
                    <span>
                      天干
                      <br />
                      地支
                    </span>
                  </div>
                  <div className="mini-pillar">
                    <strong>时柱</strong>
                    <span>
                      天干
                      <br />
                      地支
                    </span>
                  </div>
                </div>
              </article>

              <article className="flow-card">
                <span className="step-label">03 · PAIR</span>
                <h3>干支组成</h3>
                <p>每一柱都由一个天干和一个地支组成：天干为上字，地支为下字。</p>
                <div className="stem-branch" aria-label="天干加地支">
                  <strong>天干</strong>
                  <span>+</span>
                  <strong>地支</strong>
                </div>
                <div className="cycle-note">十天干与十二地支同一步前进，直到第60步同时归位，称为一甲子。</div>
              </article>

              <article className="flow-card">
                <span className="step-label">04 · RESULT</span>
                <h3>四柱合为八字</h3>
                <p>四柱各有一干一支，合在一起就是八个字；八字要把四个时间位置并置观察。</p>
                <div className="eight-chars" aria-label="四柱合为八个字">
                  <span>
                    干<small>支</small>
                  </span>
                  <span>
                    干<small>支</small>
                  </span>
                  <span>
                    干<small>支</small>
                  </span>
                  <span>
                    干<small>支</small>
                  </span>
                </div>
              </article>
            </div>

            <div className="interpret-layer" aria-label="八字分析语言与解读锚点">
              <article className="interpret-card">
                <span className="step-label">05 · LANGUAGE</span>
                <h3>五行是分析语言</h3>
                <p>
                  木、火、土、金、水不是材料清单，而是描述生长、明亮、承载、收敛、流动的关系语言。八字分析常先看五行分布是否偏枯或偏盛。
                </p>
                <div className="inline-list" aria-label="五行">
                  <span className="token">木</span>
                  <span className="token">火</span>
                  <span className="token">土</span>
                  <span className="token">金</span>
                  <span className="token">水</span>
                </div>
              </article>

              <article className="interpret-card">
                <span className="step-label">06 · ANCHOR</span>
                <h3>日主 / 月令是解读锚点</h3>
                <p>
                  日主是日柱天干，用于观察自我表达与承受方式；月令是月柱地支，用于判断季节背景。两者共同帮助理解五行分布的语境。
                </p>
              </article>
            </div>
          </div>
        </section>

        <section id="calculator">
          <div className="section-head">
            <div className="kicker">TIME INPUT</div>
            <div>
              <h2>输入一个具体出生时刻，生成四柱与五行轮廓。</h2>
              <p className="lead">
                此工具按公历日期、出生地经度与均时差换算真太阳时后排盘，年柱以立春附近切换，月柱按节气月令近似切换。若用于正式命理研究，建议再用专业历书校对节气精确分钟。
              </p>
            </div>
          </div>

          <div className="calculator">
            <form className="panel form-panel" onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="name">称呼</label>
                <input id="name" name="name" maxLength={18} placeholder="例如：清和" />
              </div>
              <div className="field">
                <label htmlFor="birthDate">出生日期</label>
                <input id="birthDate" name="birthDate" type="date" required defaultValue="1996-02-19" />
              </div>
              <div className="two-col">
                <div className="field">
                  <label htmlFor="birthTime">出生时间</label>
                  <input id="birthTime" name="birthTime" type="time" required defaultValue="08:30" />
                </div>
                <div className="field">
                  <label htmlFor="gender">参考性别</label>
                  <select id="gender" name="gender" defaultValue="none">
                    <option value="none">不指定</option>
                    <option value="female">女</option>
                    <option value="male">男</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="place">出生地</label>
                <input id="place" name="place" maxLength={24} placeholder="例如：杭州" value={place} onChange={(event) => handlePlaceChange(event.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="longitude">出生地经度（东经）</label>
                <input
                  id="longitude"
                  name="longitude"
                  type="number"
                  min={73}
                  max={135}
                  step="0.01"
                  required
                  value={longitude}
                  onChange={(event) => setLongitude(event.target.value)}
                  placeholder="例如：113.62"
                />
              </div>
              <button type="submit">测算八字</button>
              <p className="note">说明：测算会按东八区标准经线120°E、出生地经度与当日均时差修正为真太阳时。常见省市会自动填入经度，也可手动改成更精确的出生地经度。</p>
            </form>

            <ResultPanel result={result} />
          </div>
        </section>

        <section id="method">
          <div className="section-head">
            <div className="kicker">READING METHOD</div>
            <div>
              <h2>分析不是宣判，而是观察关系。</h2>
              <p className="lead">页面的解读顺序从时间结构开始，到五行比例，再到日主与季节。它保留传统术语，也尽量把术语翻译成可理解的生活语言。</p>
            </div>
          </div>
          <div className="flow">
            <article className="flow-step">
              <span>01</span>
              <h3>定四柱</h3>
              <p>把出生年、月、日、时分别转换为年柱、月柱、日柱、时柱，得到八个字。</p>
            </article>
            <article className="flow-step">
              <span>02</span>
              <h3>看日主</h3>
              <p>日柱的天干常称日主，用来观察自我表达、行动方式与承受力。</p>
            </article>
            <article className="flow-step">
              <span>03</span>
              <h3>察月令</h3>
              <p>月支代表季节背景，决定一局之气的温度、湿度和盛衰语境。</p>
            </article>
            <article className="flow-step">
              <span>04</span>
              <h3>衡五行</h3>
              <p>统计木火土金水的显现，观察哪一类力量更旺，哪一类需要补足。</p>
            </article>
            <article className="flow-step">
              <span>05</span>
              <h3>取平衡</h3>
              <p>把结果回到作息、职业偏好、关系节奏与自我修养，而非绝对吉凶。</p>
            </article>
          </div>
        </section>
      </main>

      <footer className="page">
        <div>澄观 · 生辰八字单页工具</div>
        <div>以传统历法为灵感的文化分析，不替代专业建议或现实决策。</div>
      </footer>
    </>
  );
}

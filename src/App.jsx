import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Bot, ExternalLink, RefreshCw } from 'lucide-react';

const CATEGORY_CONFIG = [
  {
    key: 'official',
    title: 'AI公式アップデート',
    subtitle: '主要AI企業の公式発表',
    feeds: [
      { name: 'OpenAI News', url: 'https://openai.com/news/rss.xml' },
      { name: 'Google AI Blog', url: 'https://blog.google/technology/ai/rss/' },
      { name: 'Meta AI Blog', url: 'https://ai.meta.com/blog/rss/' }
    ]
  },
  {
    key: 'business',
    title: 'AIビジネス活用',
    subtitle: '企業導入・業務変革',
    feeds: [
      { name: 'VentureBeat AI', url: 'https://venturebeat.com/category/ai/feed/' },
      { name: 'The Verge AI', url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml' }
    ]
  },
  {
    key: 'solution',
    title: 'AIソリューション',
    subtitle: 'SaaS・開発実装トレンド',
    feeds: [
      { name: 'TechCrunch AI', url: 'https://techcrunch.com/category/artificial-intelligence/feed/' },
      { name: 'InfoQ AI', url: 'https://www.infoq.com/ai-ml-data-eng/feed/' }
    ]
  },
  {
    key: 'marketing',
    title: 'マーケティング × AI',
    subtitle: '広告・CRM・コンテンツ最適化',
    feeds: [
      { name: 'Search Engine Land', url: 'https://searchengineland.com/feed' },
      { name: 'HubSpot Blog', url: 'https://blog.hubspot.com/marketing/rss.xml' }
    ]
  },
  {
    key: 'economy',
    title: '経済・マクロ',
    subtitle: '投資・雇用・政策動向',
    feeds: [
      { name: 'Reuters Business', url: 'https://www.reutersagency.com/feed/?best-topics=business-finance&post_type=best' },
      { name: 'World Economic Forum', url: 'https://www.weforum.org/feeds/latest' }
    ]
  },
  {
    key: 'policy',
    title: '規制・ガバナンス',
    subtitle: '法規制・倫理・監督',
    feeds: [
      { name: 'OECD AI', url: 'https://oecd.ai/en/wonk/rss' },
      { name: 'NIST News', url: 'https://www.nist.gov/news-events/news/rss.xml' }
    ]
  },
  {
    key: 'startup',
    title: 'スタートアップ・資金調達',
    subtitle: '新興企業・VC動向',
    feeds: [
      { name: 'Crunchbase News', url: 'https://news.crunchbase.com/feed/' },
      { name: 'EU-Startups', url: 'https://www.eu-startups.com/feed/' }
    ]
  },
  {
    key: 'japan',
    title: '国内AIトレンド',
    subtitle: '日本企業・行政・活用事例',
    feeds: [
      { name: 'Publickey', url: 'https://www.publickey1.jp/atom.xml' },
      { name: 'CodeZine', url: 'https://codezine.jp/rss/new/20/index.xml' }
    ]
  }
];

const FALLBACK_NEWS = Object.fromEntries(
  CATEGORY_CONFIG.map((category) => [
    category.key,
    [
      {
        title: `${category.title}の注目トピックを解析中`,
        link: '#',
        source: 'Today’s TOPIC Editorial Desk',
        pubDate: 'Latest'
      },
      {
        title: `${category.title}の最新ニュース取得を継続しています`,
        link: '#',
        source: 'Today’s TOPIC Editorial Desk',
        pubDate: 'Latest'
      },
      {
        title: `${category.title}で注目される課題と機会を整理中`,
        link: '#',
        source: 'Today’s TOPIC Editorial Desk',
        pubDate: 'Latest'
      },
      {
        title: `${category.title}の実装インパクトを分析中`,
        link: '#',
        source: 'Today’s TOPIC Editorial Desk',
        pubDate: 'Latest'
      },
      {
        title: `${category.title}の次の一手を展望中`,
        link: '#',
        source: 'Today’s TOPIC Editorial Desk',
        pubDate: 'Latest'
      }
    ]
  ])
);

const AI_DOCTOR_PERSONA =
  'AI博士は常にメタ視点で未来志向。表面的なニュースをそのまま受け取らず、構造的な問題を発見し、実装可能な解決法へ落とし込む。';

const stripHtml = (value = '') => value.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const parseFeedItems = (xmlText) => {
  const xml = new DOMParser().parseFromString(xmlText, 'text/xml');
  const items = [...xml.querySelectorAll('item, entry')];

  return items.slice(0, 8).map((item) => {
    const title = stripHtml(item.querySelector('title')?.textContent) || 'タイトルなし';
    const linkNode = item.querySelector('link');
    const link =
      linkNode?.getAttribute('href') ||
      linkNode?.textContent ||
      item.querySelector('id')?.textContent ||
      '#';
    const pubDate =
      item.querySelector('pubDate')?.textContent ||
      item.querySelector('updated')?.textContent ||
      item.querySelector('published')?.textContent ||
      '';
    const summary = stripHtml(
      item.querySelector('description')?.textContent ||
      item.querySelector('summary')?.textContent ||
      item.querySelector('content')?.textContent ||
      ''
    );

    return {
      title,
      link,
      summary,
      pubDate: pubDate ? new Date(pubDate).toLocaleDateString('ja-JP') : '最新',
      source: stripHtml(item.querySelector('source')?.textContent || '')
    };
  });
};

const fetchFeed = async (feedUrl) => {
  const proxiedUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(feedUrl)}`;
  const response = await fetch(proxiedUrl);
  if (!response.ok) throw new Error(`Failed feed fetch: ${feedUrl}`);
  const text = await response.text();
  return parseFeedItems(text);
};

const getAiComment = (categoryTitle, title, index) => {
  const templates = [
    `AI博士: 「${categoryTitle}」は短期最適化より再利用可能な仕組み化が鍵。`,
    `AI博士: 「${title}」は単発導入ではなく、データ循環設計まで見据えるべきです。`,
    'AI博士: 成果KPIだけでなく、失敗コストを減らすガードレール設計が重要です。',
    'AI博士: 競争優位はモデル性能差より、現場オペレーション統合の速度で決まります。',
    'AI博士: 次の論点は「誰が意思決定し、どの指標で改善を回すか」です。'
  ];
  return templates[index % templates.length];
};

const buildLongAnalysis = (category, article) => {
  const base = `
【AI博士のメタ分析】
このニュース「${article.title}」を単体の出来事として見ると、技術トピックか業界トレンドの一部に見えます。しかしメタ視点で見ると、本質は「${category.title}」領域における意思決定構造の変化です。つまり、何が新しいかではなく、誰がどの前提で価値判断を下すかが更新されています。

第一に、問題発見の観点です。多くの組織はAI導入を機能比較で判断しがちですが、実際の失敗要因は導入後の運用設計不足です。具体的には、責任分解点の曖昧さ、データ更新の遅れ、評価指標の分断が同時発生し、成果が再現できなくなります。このニュースの背後でも同様に、技術選定よりオペレーション設計がボトルネックになっている可能性が高いと考えられます。

第二に、未来志向の視点です。今後12〜24か月で価値を生む企業は、モデルそのものより「連携基盤」「検証基盤」「監視基盤」を先に整えます。たとえば、企画・開発・法務・現場が同じ指標を見て改善を回せる体制を持つ組織は、外部環境の変化に対しても素早く適応できます。逆に、導入成果を短期KPIの一点でしか測れない組織は、改善余地を見失い、コストだけが積み上がります。

第三に、解決法です。推奨は3段階です。
(1) 観測: この領域で何が起きているかを、技術・市場・規制の3軸で毎週定点観測する。
(2) 実験: 1〜2週間で終わる小さな実験を複数同時に回し、成功/失敗条件を明文化する。
(3) 実装: 成功施策を人依存にせず、ワークフロー・ガイドライン・監視指標へ落とし込む。
この循環を確立すれば、ニュースに反応するだけの受け身から、ニュースを機会化する攻めの意思決定へ転換できます。

結論として、このニュースの価値は「今何が起きたか」以上に「次に何を設計すべきか」を示している点にあります。AI博士としては、組織の競争力は技術トレンドの把握量ではなく、問題発見と解決実装の回転数で決まると見ます。したがって、今この時点で優先すべきは、導入対象の選定よりも、学習可能な運用プロトコルの構築です。これが中長期で最も再現性の高い勝ち筋です。
  `.trim();

  return `${AI_DOCTOR_PERSONA}\n\n${base}`;
};

function App() {
  const [newsByCategory, setNewsByCategory] = useState({});
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [activeCategoryKey, setActiveCategoryKey] = useState(null);
  const [activeArticle, setActiveArticle] = useState(null);

  const loadNews = async () => {
    setLoading(true);
    const next = {};

    for (const category of CATEGORY_CONFIG) {
      const results = await Promise.allSettled(
        category.feeds.map(async (feed) => {
          const items = await fetchFeed(feed.url);
          return items.map((item) => ({ ...item, source: item.source || feed.name }));
        })
      );

      const merged = results
        .filter((entry) => entry.status === 'fulfilled')
        .flatMap((entry) => entry.value)
        .filter((item) => item.title && item.link);

      next[category.key] = merged.length > 0 ? merged.slice(0, 12) : FALLBACK_NEWS[category.key];
    }

    setNewsByCategory(next);
    setLastUpdated(new Date());
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadNews();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const readableUpdatedAt = useMemo(() => {
    if (!lastUpdated) return '取得中...';
    return lastUpdated.toLocaleString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }, [lastUpdated]);

  const activeCategory = useMemo(
    () => CATEGORY_CONFIG.find((category) => category.key === activeCategoryKey) || null,
    [activeCategoryKey]
  );

  const activeCategoryNews = activeCategory
    ? (newsByCategory[activeCategory.key] || FALLBACK_NEWS[activeCategory.key]).slice(0, 5)
    : [];

  if (activeArticle && activeCategory) {
    return (
      <div className="vogue-layout">
        <header className="hero compact">
          <button className="back-btn" onClick={() => setActiveArticle(null)}>
            <ArrowLeft size={16} />
            カテゴリへ戻る
          </button>
          <p className="kicker">{activeCategory.title}</p>
          <h1 className="detail-title">{activeArticle.title}</h1>
          <p className="detail-meta">{activeArticle.source} ・ {activeArticle.pubDate}</p>
        </header>

        <main className="detail-body">
          <article className="detail-card">
            <h2>ニュースの全貌</h2>
            <p>
              {activeArticle.summary ||
                '本記事は現在、外部ソースの要約情報が限定的です。詳細は原文リンクで確認してください。'}
            </p>
            <p>
              本ニュースは{activeCategory.title}領域の変化を示すシグナルであり、短期的な話題性だけでなく、
              事業構造・組織能力・規制適応の3観点で読むことが重要です。現場運用へ落とすときは、導入対象の明確化、
              データフローの整備、評価指標の統一をセットで設計してください。
            </p>
            <a href={activeArticle.link} target="_blank" rel="noreferrer" className="source-link">
              原文を開く
              <ExternalLink size={14} />
            </a>
          </article>

          <article className="detail-card analysis">
            <h2>
              <Bot size={18} /> AI博士の分析コメント（1000文字以上）
            </h2>
            <p>{buildLongAnalysis(activeCategory, activeArticle)}</p>
          </article>
        </main>
      </div>
    );
  }

  if (activeCategory) {
    return (
      <div className="vogue-layout">
        <header className="hero compact">
          <button className="back-btn" onClick={() => setActiveCategoryKey(null)}>
            <ArrowLeft size={16} />
            トップへ戻る
          </button>
          <p className="kicker">CATEGORY VIEW</p>
          <h1>{activeCategory.title}</h1>
          <p className="lead">{activeCategory.subtitle} / 最新ニュースとAI博士コメントを常時5件表示</p>
        </header>

        <main className="category-detail-list">
          {activeCategoryNews.map((item, idx) => (
            <button
              key={`${activeCategory.key}-${idx}`}
              type="button"
              className="detail-news-item"
              onClick={() => setActiveArticle(item)}
            >
              <h3>{item.title}</h3>
              <div className="news-meta">
                <span>{item.source || 'Unknown'}</span>
                <span>{item.pubDate}</span>
              </div>
              <p className="ai-comment">
                <Bot size={14} />
                <span>{getAiComment(activeCategory.title, item.title, idx)}</span>
              </p>
            </button>
          ))}
        </main>
      </div>
    );
  }

  return (
    <div className="vogue-layout">
      <header className="hero">
        <div className="hero-topline">
          <p className="kicker">EDITORIAL AI DIGEST</p>
          <span className="issue">VOL. 02</span>
        </div>
        <h1>Today’s TOPIC</h1>
        <div className="hero-body">
          <p className="lead">
            8つの大カテゴリから、各領域のメイン注目ニュースを表示。カテゴリに入ると最新5件とAI博士コメント、
            さらに記事タップで全貌と長文分析へ進めます。
          </p>
          <div className="meta-panel">
            <p>最終更新: {readableUpdatedAt}</p>
            <button className="refresh-btn" onClick={loadNews} disabled={loading}>
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <main className="category-grid eight">
        {CATEGORY_CONFIG.map((category, categoryIndex) => {
          const categoryNews = newsByCategory[category.key] || FALLBACK_NEWS[category.key];
          const headline = categoryNews[0];

          return (
            <button
              type="button"
              key={category.key}
              className="category-card"
              onClick={() => {
                setActiveCategoryKey(category.key);
                setActiveArticle(null);
              }}
            >
              <div className="category-head">
                <span className="category-index">0{categoryIndex + 1}</span>
                <div>
                  <h2>{category.title}</h2>
                  <p>{category.subtitle}</p>
                </div>
              </div>

              <div className="featured-block">
                <p className="featured-label">MAIN TOPIC</p>
                <h3>{headline?.title}</h3>
                <div className="news-meta">
                  <span>{headline?.source || 'Unknown'}</span>
                  <span>{headline?.pubDate || '最新'}</span>
                </div>
              </div>
            </button>
          );
        })}
      </main>
    </div>
  );
}

export default App;

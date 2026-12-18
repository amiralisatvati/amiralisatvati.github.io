(() => {
  const grid = document.getElementById("resources-grid");
  if (!grid) return;

  const resources =   [
      {
          "title": "Feature Space and Clustering",
          "fa": "فضای ویژگی و خوشه‌بندی",
          "desc": "Feature space, clustering, DBSCAN, outlier detection and feature enrichment.",
          "faDesc": "فضای ویژگی، خوشه‌بندی، DBSCAN، تشخیص نقاط پرت و غنی‌سازی ویژگی‌ها.",
          "tags": [
              "Clustering",
              "DBSCAN",
              "Outlier"
          ],
          "category": "ml",
          "url": "/posts/feature-space-clustering.html"
      },
      {
          "title": "Support Vector Machine — Exam Guide",
          "fa": "جزوه جامع ماشین بردار پشتیبان (SVM)",
          "desc": "Support vectors, hard and soft margins, kernels and exam-style examples.",
          "faDesc": "بردارهای پشتیبان، حاشیه سخت و نرم، کرنل‌ها و مثال‌های امتحانی.",
          "tags": [
              "SVM",
              "Classification"
          ],
          "category": "ml",
          "url": "/posts/svm-exam-guide.html"
      },
      {
          "title": "Unsupervised Learning and Data Mining",
          "fa": "یادگیری بدون نظارت و داده‌کاوی",
          "desc": "K-means, DBSCAN, dimensionality reduction with PCA and association rules.",
          "faDesc": "خوشه‌بندی K-means و DBSCAN، کاهش بعد با PCA و قوانین انجمنی.",
          "tags": [
              "K-means",
              "PCA",
              "Data mining"
          ],
          "category": "ml",
          "url": "/posts/machine-learning-unsupervised.html"
      },
      {
          "title": "Linear Correlation Analysis",
          "fa": "تحلیل همبستگی خطی",
          "desc": "Pearson correlation, Fisher transformation and intraclass correlation.",
          "faDesc": "ضریب همبستگی پیرسون، تبدیل فیشر و همبستگی درون‌طبقه‌ای.",
          "tags": [
              "Pearson",
              "Fisher",
              "ICC"
          ],
          "category": "multivar",
          "url": "/posts/correlation-analysis.html"
      },
      {
          "title": "Hotelling's T-squared Test",
          "fa": "آزمون هتلینگ T²",
          "desc": "Comparing mean vectors, simultaneous confidence intervals and confidence ellipses.",
          "faDesc": "مقایسه بردارهای میانگین، بازه‌های اطمینان همزمان و بیضی‌های اطمینان.",
          "tags": [
              "Hotelling",
              "T²",
              "MANOVA"
          ],
          "category": "multivar",
          "url": "/posts/hotelling-t2.html"
      },
      {
          "title": "Pearson Correlation — Multivariate View",
          "fa": "همبستگی پیرسون در آمار چندمتغیره",
          "desc": "A practical guide to interpreting correlation matrices and multivariate relationships.",
          "faDesc": "راهنمای تفسیر ماتریس همبستگی و روابط چندمتغیره.",
          "tags": [
              "Pearson",
              "Correlation matrix"
          ],
          "category": "multivar",
          "url": "/posts/multivariate-pearson-correlation.html"
      },
      {
          "title": "Friedman Test",
          "fa": "آزمون فریدمن",
          "desc": "A rank-based method for comparing repeated measurements or related groups.",
          "faDesc": "روش رتبه‌ای برای مقایسه اندازه‌گیری‌های تکراری یا گروه‌های وابسته.",
          "tags": [
              "Friedman",
              "Repeated measures"
          ],
          "category": "nonparam",
          "url": "/posts/friedman-test.html"
      },
      {
          "title": "Kruskal–Wallis Test",
          "fa": "آزمون کروسکال–والیس",
          "desc": "Comparing three or more independent groups without relying on normality.",
          "faDesc": "مقایسه سه گروه مستقل یا بیشتر بدون اتکا به فرض نرمال بودن.",
          "tags": [
              "Kruskal–Wallis",
              "Independent groups"
          ],
          "category": "nonparam",
          "url": "/posts/kruskal-wallis-test.html"
      },
      {
          "title": "Mann–Whitney and Runs Tests",
          "fa": "آزمون من–ویتنی و آزمون دنباله‌ها",
          "desc": "A two-independent-sample rank test and a test of randomness.",
          "faDesc": "آزمون رتبه‌ای دو گروه مستقل و آزمون بررسی تصادفی بودن توالی.",
          "tags": [
              "Mann–Whitney",
              "Runs"
          ],
          "category": "nonparam",
          "url": "/posts/mann-whitney-runs.html"
      },
      {
          "title": "Sign and Wilcoxon Tests",
          "fa": "آزمون علامت و ویلکاکسون",
          "desc": "One-sample and paired nonparametric procedures with worked examples.",
          "faDesc": "روش‌های ناپارامتری تک‌نمونه‌ای و زوجی همراه با مثال.",
          "tags": [
              "Sign",
              "Wilcoxon"
          ],
          "category": "nonparam",
          "url": "/posts/nonparametric-one-sample-sign-wilcoxon.html"
      },
      {
          "title": "Nonparametric Tests — Overview",
          "fa": "مروری بر آزمون‌های ناپارامتری",
          "desc": "Choosing between common nonparametric tests based on study design and data structure.",
          "faDesc": "انتخاب آزمون ناپارامتری متناسب با طرح مطالعه و ساختار داده‌ها.",
          "tags": [
              "Nonparametric",
              "Test selection"
          ],
          "category": "nonparam",
          "url": "/posts/nonparametric-tests.html"
      },
      {
          "title": "Spearman and Kendall Rank Correlations",
          "fa": "همبستگی رتبه‌ای اسپیرمن و کندال",
          "desc": "Rank-based measures of association, assumptions and interpretation.",
          "faDesc": "معیارهای رتبه‌ای ارتباط، مفروضات و تفسیر ضرایب اسپیرمن و کندال.",
          "tags": [
              "Spearman",
              "Kendall"
          ],
          "category": "nonparam",
          "url": "/posts/spearman-kendall-full.html"
      },
      {
          "title": "Random Number Generation and Simulation",
          "fa": "تولید اعداد تصادفی و شبیه‌سازی",
          "desc": "Linear congruential generators, inverse transform sampling and Box–Muller.",
          "faDesc": "مولدهای هم‌نهشتی خطی، روش تبدیل معکوس و روش باکس–مولر.",
          "tags": [
              "Monte Carlo",
              "LCG",
              "Box–Muller"
          ],
          "category": "simulation",
          "url": "/posts/simulation-random-number-generation.html"
      },
      {
          "title": "Correlation Tests and Interpretation",
          "fa": "راهنمای جامع آزمون‌های همبستگی",
          "desc": "Pearson, Spearman and Kendall correlation tests with examples and formulas.",
          "faDesc": "آموزش آزمون‌های همبستگی پیرسون، اسپیرمن و کندال همراه با مثال و فرمول.",
          "tags": [
              "Correlation",
              "Inference"
          ],
          "category": "multivar",
          "url": "/posts/correlation-tests/"
      },
      {
          "title": "Multivariate Correlation — Full Note Link",
          "fa": "پیوند نسخه کامل جزوه همبستگی چندمتغیره",
          "desc": "This legacy page redirects to the complete multivariate correlation note.",
          "faDesc": "این نشانی قدیمی به نسخه کامل و اصلی جزوه همبستگی چندمتغیره هدایت می‌شود.",
          "tags": [
              "Multivariate",
              "Correlation"
          ],
          "category": "multivar",
          "url": "/posts/correlation-multivariate-statistics.html"
      },
      {
          "title": "Machine Learning and Unsupervised Methods",
          "fa": "روش‌های یادگیری ماشین بدون نظارت",
          "desc": "A second reference page for clustering and exploratory machine-learning workflows.",
          "faDesc": "مرجع تکمیلی خوشه‌بندی و فرایندهای اکتشافی یادگیری ماشین.",
          "tags": [
              "Machine learning",
              "Clustering"
          ],
          "category": "ml",
          "url": "/posts/unsupervised-learning-and-data-mining.html"
      },
      {
          "title": "Pearson, Spearman and Kendall Correlations",
          "fa": "ضرایب همبستگی پیرسون، اسپیرمن و کندال",
          "desc": "A combined overview of linear and rank correlation measures.",
          "faDesc": "مروری بر همبستگی خطی و ضرایب همبستگی رتبه‌ای با مثال‌های R.",
          "tags": [
              "Pearson",
              "Spearman",
              "Kendall"
          ],
          "category": "multivar",
          "url": "/posts/2025-12-15-statistics-spearman-kendall.html"
      },
      {
          "title": "Correlation — Comprehensive Multivariate Notes",
          "fa": "جزوه جامع همبستگی در آمار چندمتغیره",
          "desc": "A broad set of definitions, formulas and examples for correlation analysis.",
          "faDesc": "مجموعه‌ای از تعریف‌ها، فرمول‌ها و مثال‌های تحلیل همبستگی در آمار چندمتغیره.",
          "tags": [
              "Correlation",
              "Multivariate"
          ],
          "category": "multivar",
          "url": "/posts/correlation-guide.html"
      },
      {
          "title": "Mann–Whitney and Runs Test",
          "fa": "آزمون من–ویتنی و آزمون گشت",
          "desc": "A full lesson on comparing two independent groups and testing randomness.",
          "faDesc": "درس‌نامه‌ای درباره مقایسه دو گروه مستقل و آزمون تصادفی بودن ترتیب داده‌ها.",
          "tags": [
              "Mann–Whitney",
              "Runs test"
          ],
          "category": "nonparam",
          "url": "/posts/mann-whitney-runs-test.html"
      },
      {
          "title": "Hotelling T² and Multivariate Confidence Regions",
          "fa": "آزمون هتلینگ T² و نواحی اطمینان چندمتغیره",
          "desc": "Multivariate T-squared procedures and confidence regions.",
          "faDesc": "روش‌های آزمون T² چندمتغیره و ساخت نواحی اطمینان.",
          "tags": [
              "Hotelling",
              "T²",
              "Confidence region"
          ],
          "category": "multivar",
          "url": "/posts/multivariate-hotelling-T2.html"
      },
      {
          "title": "Spearman and Kendall Correlation Coefficients",
          "fa": "ضرایب همبستگی رتبه‌ای اسپیرمن و کندال",
          "desc": "An additional guide to rank correlations and their statistical properties.",
          "faDesc": "راهنمای تکمیلی ضرایب همبستگی رتبه‌ای و ویژگی‌های آماری آن‌ها.",
          "tags": [
              "Spearman",
              "Kendall"
          ],
          "category": "nonparam",
          "url": "/posts/spearman-kendall-correlation.html"
      },
      {
          "title": "Worked Examples: Spearman and Kendall",
          "fa": "مثال‌های تکمیلی اسپیرمن و کندال",
          "desc": "Worked calculations and interpretation examples for rank correlation.",
          "faDesc": "مثال‌های محاسباتی و تفسیری برای ضرایب همبستگی رتبه‌ای.",
          "tags": [
              "Worked examples",
              "Spearman",
              "Kendall"
          ],
          "category": "nonparam",
          "url": "/posts/spearman-kendall-examples.html"
      },
      {
          "title": "Spearman and Kendall — Basic Guide",
          "fa": "راهنمای ضرایب همبستگی اسپیرمن و کندال",
          "desc": "Definitions, formulas and a short implementation guide in R.",
          "faDesc": "تعریف‌ها، فرمول‌ها و راهنمای کوتاه پیاده‌سازی در R.",
          "tags": [
              "Spearman",
              "Kendall",
              "R"
          ],
          "category": "nonparam",
          "url": "/posts/spearman-kendall.html"
      },
      {
          "title": "Support Vector Machine",
          "fa": "ماشین بردار پشتیبان (SVM)",
          "desc": "An introductory lesson on support vector machines and classification.",
          "faDesc": "درس‌نامه‌ای مقدماتی درباره ماشین بردار پشتیبان و طبقه‌بندی.",
          "tags": [
              "SVM",
              "Classification"
          ],
          "category": "ml",
          "url": "/posts/svm-guide.html"
      },
      {
          "title": "Topology: Compactness and Metric Spaces",
          "fa": "توپولوژی: فشردگی و فضاهای متریک",
          "desc": "Compactness, open covers, metric spaces and key theorems with examples.",
          "faDesc": "فشردگی، پوشش‌های باز، فضاهای متریک و قضیه‌های مهم همراه با مثال.",
          "tags": [
              "Topology",
              "Compactness",
              "Analysis"
          ],
          "category": "math",
          "url": "/posts/topology-compactness-analysis/"
      }
  ];

  const search = document.getElementById("resource-search");
  const filters = document.getElementById("resource-filters");
  const empty = document.getElementById("resources-empty");
  const count = document.getElementById("resource-count");
  const year = document.getElementById("year");
  let activeFilter = "all";
  let query = "";
  let language = document.getElementById("root")?.lang || "en";

  const tagTranslations = {
    "Clustering":"خوشه‌بندی","Outlier":"نقطه پرت","Classification":"طبقه‌بندی",
    "Data mining":"داده‌کاوی","Pearson":"پیرسون","Fisher":"فیشر","Correlation":"همبستگی",
    "Hotelling":"هتلینگ","Independent groups":"گروه‌های مستقل","Repeated measures":"اندازه‌گیری تکراری",
    "Mann–Whitney":"من–ویتنی","Runs":"آزمون دنباله‌ها","Sign":"علامت","Wilcoxon":"ویلکاکسون",
    "Nonparametric":"ناپارامتری","Test selection":"انتخاب آزمون","Spearman":"اسپیرمن",
    "Kendall":"کندال","Monte Carlo":"مونت‌کارلو","Box–Muller":"باکس–مولر","Inference":"استنباط آماری",
    "Multivariate":"چندمتغیره","Correlation matrix":"ماتریس همبستگی","Confidence region":"ناحیه اطمینان",
    "Worked examples":"مثال‌های حل‌شده","Compactness":"فشردگی","Analysis":"آنالیز"
  };
  const normalize = value => String(value || "").toLocaleLowerCase()
    .replace(/[ي]/g, "ی").replace(/[ك]/g, "ک")
    .replace(/[\u064B-\u065F\u0670]/g, "").trim();

  const render = () => {
    const q = normalize(query);
    const matches = resources.filter(item => {
      const inCategory = activeFilter === "all" || item.category === activeFilter;
      const searchable = normalize([
        item.title, item.fa, item.desc, item.faDesc, ...item.tags
      ].join(" "));
      return inCategory && (!q || searchable.includes(q));
    });

    grid.replaceChildren();
    matches.forEach(item => {
      const card = document.createElement("article");
      card.className = "page-card";
      const icon = document.createElement("div");
      icon.className = "card-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = item.category === "ml" ? "⌘" :
        item.category === "multivar" ? "Σ" :
        item.category === "nonparam" ? "ρ" : item.category === "math" ? "∿" : "🎲";
      const title = document.createElement("h3");
      title.textContent = language === "fa" ? item.fa : item.title;
      const description = document.createElement("p");
      description.textContent = language === "fa" ? item.faDesc : item.desc;
      const tagRow = document.createElement("div");
      tagRow.className = "tag-row";
      item.tags.forEach(tag => {
        const node = document.createElement("span");
        node.className = "tag";
        node.textContent = language === "fa" ? (tagTranslations[tag] || tag) : tag;
        tagRow.appendChild(node);
      });
      const action = document.createElement("div");
      action.className = "card-actions";
      const link = document.createElement("a");
      link.className = "btn p";
      link.href = item.url;
      link.textContent = language === "fa" ? "مطالعه جزوه ←" : "Read the note →";
      action.appendChild(link);
      card.append(icon, title, description, tagRow, action);
      grid.appendChild(card);
    });
    empty.hidden = matches.length > 0;
    count.textContent = language === "fa" ?
      "نمایش " + matches.length + " مورد از " + resources.length + " منبع" :
      "Showing " + matches.length + " of " + resources.length + " resources";
  };

  if (search) search.addEventListener("input", () => { query = search.value; render(); });
  if (filters) filters.addEventListener("click", event => {
    const button = event.target.closest("button[data-filter]");
    if (!button) return;
    activeFilter = button.dataset.filter;
    filters.querySelectorAll("button").forEach(item =>
      item.setAttribute("aria-pressed", String(item === button))
    );
    render();
  });
  if (year) year.textContent = String(new Date().getFullYear());
  render();
  const root = document.getElementById("root");
  if (root) new MutationObserver(() => {
    language = root.lang || "en";
    render();
  }).observe(root, { attributes:true, attributeFilter:["lang"] });
})();

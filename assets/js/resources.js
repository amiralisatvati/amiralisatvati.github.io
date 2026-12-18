(() => {
  const grid = document.getElementById("resources-grid");
  if (!grid) return;

  const resources = [
    { title:"Feature Space and Clustering", fa:"فضای ویژگی و خوشه‌بندی", desc:"Feature space, clustering, DBSCAN, outlier detection and feature enrichment.", faDesc:"فضای ویژگی، خوشه‌بندی، DBSCAN، تشخیص نقاط پرت و غنی‌سازی ویژگی‌ها.", tags:["Clustering","DBSCAN","Outlier"], category:"ml", url:"/posts/feature-space-clustering.html" },
    { title:"Support Vector Machine — Exam Guide", fa:"جزوه جامع ماشین بردار پشتیبان (SVM)", desc:"Support vectors, hard and soft margins, kernels and exam-style examples.", faDesc:"ماشین بردار پشتیبان، حاشیه سخت و نرم، کرنل‌ها و نمونه‌سؤالات امتحانی.", tags:["SVM","Classification"], category:"ml", url:"/posts/svm-exam-guide.html" },
    { title:"Unsupervised Learning and Data Mining", fa:"یادگیری بدون نظارت و داده‌کاوی", desc:"K-means, DBSCAN, dimensionality reduction with PCA and association rules.", faDesc:"خوشه‌بندی K-means و DBSCAN، کاهش بعد با PCA و قوانین انجمنی.", tags:["K-means","PCA","Data mining"], category:"ml", url:"/posts/machine-learning-unsupervised.html" },
    { title:"Linear Correlation Analysis", fa:"تحلیل همبستگی خطی", desc:"Pearson correlation, Fisher transformation and intraclass correlation.", faDesc:"ضریب همبستگی پیرسون، تبدیل فیشر و همبستگی درون‌طبقه‌ای.", tags:["Pearson","Fisher","ICC"], category:"multivar", url:"/posts/correlation-analysis.html" },
    { title:"Hotelling's T-squared Test", fa:"آزمون هتلینگ T²", desc:"Comparing mean vectors, simultaneous confidence intervals and confidence ellipses.", faDesc:"مقایسه بردارهای میانگین، بازه‌های اطمینان همزمان و بیضی اطمینان.", tags:["Hotelling","T²","MANOVA"], category:"multivar", url:"/posts/hotelling-t2.html" },
    { title:"Pearson Correlation — Multivariate View", fa:"همبستگی پیرسون در آمار چندمتغیره", desc:"A practical guide to interpreting correlation matrices and multivariate relationships.", faDesc:"راهنمای تفسیر ماتریس همبستگی و روابط چندمتغیره.", tags:["Pearson","Correlation matrix"], category:"multivar", url:"/posts/multivariate-pearson-correlation.html" },
    { title:"Friedman Test", fa:"آزمون فریدمن", desc:"A rank-based method for comparing repeated measurements or related groups.", faDesc:"روش رتبه‌ای برای مقایسه اندازه‌گیری‌های تکراری یا گروه‌های وابسته.", tags:["Friedman","Repeated measures"], category:"nonparam", url:"/posts/friedman-test.html" },
    { title:"Kruskal–Wallis Test", fa:"آزمون کروسکال–والیس", desc:"Comparing three or more independent groups without relying on normality.", faDesc:"مقایسه سه گروه مستقل یا بیشتر بدون اتکا به فرض نرمال بودن.", tags:["Kruskal–Wallis","Independent groups"], category:"nonparam", url:"/posts/kruskal-wallis-test.html" },
    { title:"Mann–Whitney and Runs Tests", fa:"آزمون من–ویتنی و آزمون دنباله‌ها", desc:"A two-independent-sample rank test and a test of randomness.", faDesc:"آزمون رتبه‌ای دو گروه مستقل و آزمون بررسی تصادفی بودن توالی.", tags:["Mann–Whitney","Runs"], category:"nonparam", url:"/posts/mann-whitney-runs.html" },
    { title:"Sign and Wilcoxon Tests", fa:"آزمون علامت و ویلکاکسون", desc:"One-sample and paired nonparametric procedures with worked examples.", faDesc:"روش‌های ناپارامتری تک‌نمونه‌ای و زوجی همراه با مثال.", tags:["Sign","Wilcoxon"], category:"nonparam", url:"/posts/nonparametric-one-sample-sign-wilcoxon.html" },
    { title:"Nonparametric Tests — Overview", fa:"مروری بر آزمون‌های ناپارامتری", desc:"Choosing between common nonparametric tests based on study design and data structure.", faDesc:"انتخاب آزمون ناپارامتری متناسب با طرح مطالعه و ساختار داده‌ها.", tags:["Nonparametric","Test selection"], category:"nonparam", url:"/posts/nonparametric-tests.html" },
    { title:"Spearman and Kendall Rank Correlations", fa:"همبستگی رتبه‌ای اسپیرمن و کندال", desc:"Rank-based measures of association, assumptions and interpretation.", faDesc:"معیارهای رتبه‌ای ارتباط، مفروضات و تفسیر نتایج.", tags:["Spearman","Kendall"], category:"nonparam", url:"/posts/spearman-kendall-full.html" },
    { title:"Random Number Generation and Simulation", fa:"تولید اعداد تصادفی و شبیه‌سازی", desc:"Linear congruential generators, inverse transform sampling and Box–Muller.", faDesc:"مولدهای هم‌نهشتی خطی، روش تبدیل معکوس و روش باکس–مولر.", tags:["Monte Carlo","LCG","Box–Muller"], category:"simulation", url:"/posts/2025-12-15-simulation-chapter3-random-number-generation.html" },
    { title:"Correlation Tests and Interpretation", fa:"آزمون‌ها و تفسیر همبستگی", desc:"A compact reference to common correlation tests and their interpretation.", faDesc:"مرجعی فشرده برای آزمون‌های رایج همبستگی و تفسیر آن‌ها.", tags:["Correlation","Inference"], category:"multivar", url:"/posts/correlation-tests.html" },
    { title:"Multivariate Statistics and Correlation", fa:"آمار چندمتغیره و همبستگی", desc:"Connections between correlation, multivariate structure and statistical interpretation.", faDesc:"ارتباط همبستگی با ساختار چندمتغیره و تفسیر آماری.", tags:["Multivariate","Correlation"], category:"multivar", url:"/posts/correlation-multivariate-statistics.html" },
    { title:"Machine Learning and Unsupervised Methods", fa:"روش‌های یادگیری ماشین بدون نظارت", desc:"A second reference page for clustering and exploratory machine-learning workflows.", faDesc:"مرجع تکمیلی خوشه‌بندی و فرایندهای اکتشافی یادگیری ماشین.", tags:["Machine learning","Clustering"], category:"ml", url:"/posts/unsupervised-learning-and-data-mining.html" }
  ];

  const search = document.getElementById("resource-search");
  const filters = document.getElementById("resource-filters");
  const empty = document.getElementById("resources-empty");
  const count = document.getElementById("resource-count");
  const year = document.getElementById("year");
  let activeFilter = "all";
  let query = "";
  let language = document.getElementById("root")?.lang || "en";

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
        item.category === "nonparam" ? "ρ" : "🎲";
      const title = document.createElement("h3");
      title.textContent = language === "fa" ? item.fa : item.title;
      const description = document.createElement("p");
      description.textContent = language === "fa" ? item.faDesc : item.desc;
      const tagRow = document.createElement("div");
      tagRow.className = "tag-row";
      item.tags.forEach(tag => {
        const node = document.createElement("span");
        node.className = "tag";
        node.textContent = tag;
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

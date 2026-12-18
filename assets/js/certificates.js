(() => {
  const grid = document.getElementById("certificates-grid");
  if (!grid) return;

  const items = [
    { title:"Data Science Introduction Virtual Experience", fa:"تجربه مجازی مقدماتی علم داده", issuer:"Commonwealth Bank / Forage", faIssuer:"Commonwealth Bank / Forage", detail:"February 2025", faDetail:"فوریه ۲۰۲۵", category:"Virtual experience" },
    { title:"Python for Data Science", fa:"پایتون برای علم داده", issuer:"Pars Pajoohan", faIssuer:"پارس پژوهان", detail:"12 hours · August 2024", faDetail:"۱۲ ساعت · اوت ۲۰۲۴", category:"Programming" },
    { title:"Data Analysis with Python Workshop", fa:"کارگاه تحلیل داده با پایتون", issuer:"Vali-Asr University of Rafsanjan", faIssuer:"دانشگاه ولی‌عصر رفسنجان", detail:"12 hours", faDetail:"۱۲ ساعت", category:"Workshop" },
    { title:"R Programming in RStudio Workshop", fa:"کارگاه برنامه‌نویسی R در RStudio", issuer:"Ferdowsi University of Mashhad", faIssuer:"دانشگاه فردوسی مشهد", detail:"12 hours", faDetail:"۱۲ ساعت", category:"Workshop" },
    { title:"Power BI Workshop", fa:"کارگاه Power BI", issuer:"3rd Data Science Seminar · Ferdowsi University of Mashhad", faIssuer:"سومین سمینار علم داده · دانشگاه فردوسی مشهد", detail:"4 hours", faDetail:"۴ ساعت", category:"Workshop" },
    { title:"Generative AI for Statistical Data Analysis", fa:"هوش مصنوعی مولد برای تحلیل آماری داده‌ها", issuer:"3rd Data Science Seminar", faIssuer:"سومین سمینار علم داده", detail:"4 hours", faDetail:"۴ ساعت", category:"Workshop" },
    { title:"Learn Power BI Twice as Fast with AI", fa:"یادگیری سریع‌تر Power BI با کمک هوش مصنوعی", issuer:"Maktabkhooneh", faIssuer:"مکتب‌خونه", detail:"31 hours", faDetail:"۳۱ ساعت", category:"Online course" },
    { title:"The Art of Problem Solving with Data", fa:"هنر حل مسئله با داده", issuer:"Maktabkhooneh", faIssuer:"مکتب‌خونه", detail:"12 hours", faDetail:"۱۲ ساعت", category:"Online course" },
    { title:"Summer Business School", fa:"مدرسه تابستانه کسب‌وکار", issuer:"University of Mazandaran", faIssuer:"دانشگاه مازندران", detail:"40 hours · Soft skills, ideation, management and marketing", faDetail:"۴۰ ساعت · مهارت‌های نرم، ایده‌پردازی، مدیریت و بازاریابی", category:"Training program" },
    { title:"Canva Animation Workshop", fa:"کارگاه پویانمایی با Canva", issuer:"IEEE Student Branch · Shahid Beheshti University", faIssuer:"شاخه دانشجویی IEEE · دانشگاه شهید بهشتی", detail:"Workshop", faDetail:"کارگاه", category:"Workshop" }
  ];

  const language = () => document.getElementById("root")?.lang || "en";
  const requestUrl = title => "mailto:amirali.satvati@gmail.com?subject=" +
    encodeURIComponent("Certificate document request: " + title);

  const render = () => {
    const fa = language() === "fa";
    grid.replaceChildren();
    items.forEach(item => {
      const card = document.createElement("article");
      card.className = "page-card";
      const icon = document.createElement("div");
      icon.className = "card-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = item.category === "Programming" ? "⌘" :
        item.category === "Online course" ? "▶" :
        item.category === "Virtual experience" ? "✦" : "✓";
      const title = document.createElement("h3");
      title.textContent = fa ? item.fa : item.title;
      const issuer = document.createElement("p");
      issuer.textContent = fa ? item.faIssuer : item.issuer;
      const detail = document.createElement("p");
      detail.className = "meta";
      detail.textContent = fa ? item.faDetail : item.detail;
      const status = document.createElement("span");
      status.className = "credential-status";
      status.textContent = fa ? "فایل عمومی در سایت بارگذاری نشده" : "Document not publicly hosted";
      const actions = document.createElement("div");
      actions.className = "card-actions";
      const link = document.createElement("a");
      link.className = "btn p";
      link.href = requestUrl(item.title);
      link.textContent = fa ? "درخواست مدرک از طریق ایمیل" : "Request document by email";
      actions.appendChild(link);
      card.append(icon, title, issuer, detail, status, actions);
      grid.appendChild(card);
    });
  };

  const count = document.getElementById("cert-count");
  if (count) count.textContent = String(items.length);
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
  render();
  const root = document.getElementById("root");
  if (root) new MutationObserver(render).observe(root, { attributes:true, attributeFilter:["lang"] });
})();

// ============================================================
// CareerConnect — React Context, useState & localStorage Layer
// Provides global state across pages using:
//   - React.createContext / React.useContext
//   - React.useState / React.useEffect
//   - Browser localStorage persistence & cross-tab sync
// ============================================================

(function () {
  const { createContext, useContext, useState, useEffect, useCallback } = React;

  const STORAGE_KEYS = {
    users: "cc_users",
    session: "cc_session",
    saved: "cc_saved",
    apps: "cc_apps",
    messages: "cc_messages",
    employerJobs: "cc_employer_jobs",
    newsletter: "cc_newsletter",
    recentSearches: "cc_recent_searches",
  };

  function normalizeText(value) {
    return String(value || "").trim().toLowerCase();
  }

  function makeJobKey(title, company) {
    return normalizeText(title) + "::" + normalizeText(company);
  }

  function readStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      if (Array.isArray(fallback) && !Array.isArray(parsed)) return fallback;
      return parsed;
    } catch (err) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      return false;
    }
  }

  async function hashPassword(password) {
    if (window.crypto && window.crypto.subtle) {
      const encoded = new TextEncoder().encode(String(password));
      const buffer = await window.crypto.subtle.digest("SHA-256", encoded);
      return Array.from(new Uint8Array(buffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    return "demo:" + String(password);
  }

  // ── Custom Hook: useLocalStorageState (useState + localStorage) ──
  function useLocalStorageState(key, initialValue) {
    const [value, setValue] = useState(() => readStorage(key, initialValue));

    useEffect(() => {
      writeStorage(key, value);
    }, [key, value]);

    useEffect(() => {
      function handleStorageChange(event) {
        if (event.key === key) {
          setValue(readStorage(key, initialValue));
        }
      }
      window.addEventListener("storage", handleStorageChange);
      return () => window.removeEventListener("storage", handleStorageChange);
    }, [key]);

    return [value, setValue];
  }

  // ── Shared Job Catalog ───────────────────────────────────────
  const CORE_JOBS = [
    {
      key: makeJobKey("Frontend Developer", "Google"),
      logo: "G",
      title: "Frontend Developer",
      company: "Google",
      location: "Mountain View, CA",
      type: "Full-time",
      industry: "Technology",
      salary: "$135k – $175k",
      salaryMin: 135,
      salaryMax: 175,
      experience: "2–4 yrs",
      description: "Build elegant interfaces used by millions of people and collaborate with a world-class product team.",
      tags: ["React", "TypeScript", "CSS"],
      detailLink: "jobs/frontend-developer-google.html",
      applyLink: "apply/frontend-developer-google.html",
      featured: true,
    },
    {
      key: makeJobKey("Backend Developer", "Microsoft"),
      logo: "M",
      title: "Backend Developer",
      company: "Microsoft",
      location: "Redmond, WA",
      type: "Full-time",
      industry: "Technology",
      salary: "$125k – $165k",
      salaryMin: 125,
      salaryMax: 165,
      experience: "3–5 yrs",
      description: "Design scalable services and reliable APIs for the next generation of cloud products.",
      tags: ["Node.js", "Azure", "APIs"],
      detailLink: "jobs/backend-developer-microsoft.html",
      applyLink: "apply/backend-developer-microsoft.html",
      featured: true,
    },
    {
      key: makeJobKey("UI/UX Designer", "Adobe"),
      logo: "A",
      title: "UI/UX Designer",
      company: "Adobe",
      location: "San Jose, CA",
      type: "Hybrid",
      industry: "Design",
      salary: "$105k – $145k",
      salaryMin: 105,
      salaryMax: 145,
      experience: "2–4 yrs",
      description: "Shape intuitive experiences that empower creative people everywhere.",
      tags: ["Figma", "Research", "Prototyping"],
      detailLink: "jobs/ui-ux-designer-adobe.html",
      applyLink: "apply/ui-ux-designer-adobe.html",
      featured: true,
    },
    {
      key: makeJobKey("AI Engineer", "Amazon"),
      logo: "a",
      title: "AI Engineer",
      company: "Amazon",
      location: "Seattle, WA",
      type: "Full-time",
      industry: "Artificial Intelligence",
      salary: "$145k – $205k",
      salaryMin: 145,
      salaryMax: 205,
      experience: "4–7 yrs",
      description: "Invent on behalf of customers by shipping intelligent, production-ready systems.",
      tags: ["Python", "ML", "AWS"],
      detailLink: "jobs/ai-engineer-amazon.html",
      applyLink: "apply/ai-engineer-amazon.html",
      featured: true,
    },
    {
      key: makeJobKey("Software Engineer", "Meta"),
      logo: "∞",
      title: "Software Engineer",
      company: "Meta",
      location: "Menlo Park, CA",
      type: "Remote",
      industry: "Technology",
      salary: "$145k – $195k",
      salaryMin: 145,
      salaryMax: 195,
      experience: "2–5 yrs",
      description: "Create products that connect billions of people and communities around the world.",
      tags: ["Python", "GraphQL", "React"],
      detailLink: "jobs/software-engineer-meta.html",
      applyLink: "apply/software-engineer-meta.html",
      featured: false,
    },
    {
      key: makeJobKey("Cloud Engineer", "IBM"),
      logo: "IBM",
      title: "Cloud Engineer",
      company: "IBM",
      location: "Austin, TX",
      type: "Hybrid",
      industry: "Cloud Computing",
      salary: "$115k – $158k",
      salaryMin: 115,
      salaryMax: 158,
      experience: "3–6 yrs",
      description: "Help enterprise teams modernize their infrastructure and ship with confidence.",
      tags: ["Kubernetes", "Terraform", "Cloud"],
      detailLink: "jobs/cloud-engineer-ibm.html",
      applyLink: "apply/cloud-engineer-ibm.html",
      featured: false,
    },
    {
      key: makeJobKey("Data Analyst", "Infosys"),
      logo: "I",
      title: "Data Analyst",
      company: "Infosys",
      location: "New York, NY",
      type: "Full-time",
      industry: "Analytics",
      salary: "$82k – $112k",
      salaryMin: 82,
      salaryMax: 112,
      experience: "1–3 yrs",
      description: "Turn complex data into clear insights that guide better business decisions.",
      tags: ["SQL", "Tableau", "Python"],
      detailLink: "jobs/data-analyst-infosys.html",
      applyLink: "apply/data-analyst-infosys.html",
      featured: false,
    },
    {
      key: makeJobKey("Cyber Security Analyst", "Accenture"),
      logo: "A",
      title: "Cyber Security Analyst",
      company: "Accenture",
      location: "Chicago, IL",
      type: "Onsite",
      industry: "Cybersecurity",
      salary: "$98k – $135k",
      salaryMin: 98,
      salaryMax: 135,
      experience: "2–5 yrs",
      description: "Protect global organizations against emerging threats with a high-impact team.",
      tags: ["SIEM", "Risk", "Security"],
      detailLink: "jobs/cyber-security-analyst-accenture.html",
      applyLink: "apply/cyber-security-analyst-accenture.html",
      featured: false,
    },
  ];

  const EXTRA_RAW = [
    ["Product Designer","Figma","Remote","Full-time","Design","Design intuitive workflows and polished product experiences.","$110k – $150k","3–5 yrs","Figma, UX Research, Prototyping"],
    ["Data Scientist","Netflix","Los Gatos, CA","Hybrid","Analytics","Build models and translate complex datasets into useful insights.","$130k – $180k","3–6 yrs","Python, SQL, Machine Learning"],
    ["DevOps Engineer","Atlassian","Bengaluru, India","Remote","Cloud Computing","Improve CI/CD pipelines, reliability, and developer tooling.","₹18L – ₹32L","3–5 yrs","Docker, Kubernetes, CI/CD"],
    ["Security Engineer","Cisco","Austin, TX","Full-time","Cybersecurity","Strengthen systems through security reviews and threat analysis.","$120k – $165k","3–6 yrs","SIEM, Risk, Networking"],
    ["Mobile App Developer","Uber","Hyderabad, India","Hybrid","Technology","Build smooth mobile experiences for customers and partners.","₹16L – ₹28L","2–5 yrs","Android, Kotlin, APIs"],
    ["Business Analyst","Deloitte","New York, NY","Full-time","Analytics","Work with stakeholders to define requirements and measure outcomes.","$85k – $120k","2–4 yrs","SQL, Reporting, Excel"],
    ["Machine Learning Engineer","NVIDIA","Santa Clara, CA","Full-time","Artificial Intelligence","Deploy scalable ML systems and optimize model performance.","$150k – $220k","4–7 yrs","Python, ML, PyTorch"],
    ["Cloud Architect","Oracle","Remote","Remote","Cloud Computing","Design secure cloud architecture for enterprise workloads.","$145k – $195k","5–8 yrs","AWS, Azure, Architecture"],
    ["Graphic Designer","Canva","Sydney, Australia","Hybrid","Design","Create clear visual assets for campaigns and product launches.","A$80k – A$115k","2–4 yrs","Illustrator, Branding, Layout"],
    ["QA Automation Engineer","TCS","Pune, India","Full-time","Technology","Build automated tests and improve release confidence.","₹9L – ₹17L","2–5 yrs","Selenium, Java, Testing"],
    ["Frontend Engineer","Shopify","Remote","Remote","Technology","Create accessible, responsive storefront experiences.","$115k – $160k","3–5 yrs","React, TypeScript, CSS"],
    ["Database Administrator","IBM","Raleigh, NC","Full-time","Cloud Computing","Maintain database performance, backups, and availability.","$95k – $135k","3–6 yrs","SQL, PostgreSQL, Backup"],
    ["Digital Marketing Specialist","HubSpot","Boston, MA","Hybrid","Marketing","Plan campaigns and optimize acquisition across digital channels.","$70k – $100k","2–4 yrs","SEO, Analytics, Campaigns"],
    ["HR Coordinator","Adobe","San Jose, CA","Full-time","Human Resources","Support recruitment coordination and employee programs.","$60k – $82k","1–3 yrs","Recruiting, HRIS, Communication"],
    ["Technical Writer","GitLab","Remote","Remote","Technology","Document developer workflows and technical product features.","$90k – $125k","2–5 yrs","Documentation, APIs, Markdown"],
    ["Financial Analyst","JPMorgan Chase","Mumbai, India","Hybrid","Finance","Prepare forecasts, evaluate performance, and explain variances.","₹12L – ₹22L","2–5 yrs","Excel, Modeling, Reporting"],
    ["Research Scientist","OpenAI","San Francisco, CA","Full-time","Artificial Intelligence","Explore model capabilities and evaluate new research directions.","$180k – $280k","PhD / equivalent","Research, Python, ML"],
    ["Network Engineer","Juniper Networks","Denver, CO","Full-time","Technology","Operate and troubleshoot enterprise network infrastructure.","$100k – $145k","3–6 yrs","TCP/IP, Routing, Security"],
    ["Content Strategist","Notion","Remote","Remote","Marketing","Shape product storytelling and create useful content programs.","$95k – $130k","3–5 yrs","Writing, SEO, Strategy"],
    ["UX Researcher","Airbnb","Seattle, WA","Hybrid","Design","Run user studies and turn findings into product recommendations.","$120k – $165k","3–6 yrs","Interviews, Research, UX"],
    ["Full Stack Developer","Walmart Global Tech","Bengaluru, India","Hybrid","Technology","Deliver frontend and backend features for high-traffic services.","₹18L – ₹30L","3–6 yrs","JavaScript, APIs, SQL"],
    ["Operations Analyst","Flipkart","Bengaluru, India","Full-time","Analytics","Use operational data to identify bottlenecks and improvements.","₹8L – ₹15L","1–4 yrs","Excel, SQL, Dashboards"],
    ["IT Support Specialist","Dell","Chennai, India","Full-time","Technology","Troubleshoot hardware, software, and user access issues.","₹5L – ₹9L","1–3 yrs","Windows, Networking, Support"],
    ["Product Manager","Spotify","Stockholm, Sweden","Hybrid","Technology","Set product priorities and align engineering and design teams.","€90k – €130k","4–7 yrs","Roadmaps, Metrics, Agile"],
    ["AI Research Intern","Amazon","Seattle, WA","Internship","Artificial Intelligence","Assist with experiments and prototypes for applied AI projects.","$35 – $55/hr","Currently studying","Python, ML, Research"],
    ["Recruiter","LinkedIn","Gurugram, India","Full-time","Human Resources","Partner with hiring teams and guide candidates through hiring.","₹10L – ₹18L","2–5 yrs","Sourcing, Interviews, ATS"],
    ["Video Editor","YouTube","Remote","Contract","Design","Edit engaging short- and long-form video content.","$35 – $60/hr","2–4 yrs","Premiere Pro, Storytelling, Motion"],
    ["Sales Development Representative","Salesforce","Chicago, IL","Full-time","Sales","Build pipeline through outreach and thoughtful customer discovery.","$65k – $95k","1–3 yrs","CRM, Outreach, Communication"],
    ["Research Data Analyst","WHO","Geneva, Switzerland","Contract","Analytics","Clean and analyze research datasets for evidence-based reports.","CHF 70k – CHF 95k","2–5 yrs","Statistics, R, SQL"],
    ["Technical Program Manager","Microsoft","Redmond, WA","Full-time","Technology","Coordinate cross-functional engineering programs and delivery risks.","$135k – $185k","5–8 yrs","Planning, Agile, Cloud"],
  ];

  const EXTRA_JOBS = EXTRA_RAW.map(([title, company, location, type, industry, description, salary, experience, tags]) => ({
    key: makeJobKey(title, company),
    logo: company.slice(0, 1),
    title,
    company,
    location,
    type,
    industry,
    salary,
    experience,
    description,
    tags: tags.split(", "),
    detailLink: "",
    applyLink: "",
    featured: false,
  }));

  const INITIAL_JOBS = [...CORE_JOBS, ...EXTRA_JOBS];

  // ── React Context ────────────────────────────────────────────
  const JobPortalContext = createContext(null);

  function useJobPortal() {
    const ctx = useContext(JobPortalContext);
    if (!ctx) {
      throw new Error("useJobPortal must be used inside a JobPortalProvider");
    }
    return ctx;
  }

  function JobPortalProvider({ children }) {
    const [savedJobs, setSavedJobs] = useLocalStorageState(STORAGE_KEYS.saved, []);
    const [applications, setApplications] = useLocalStorageState(STORAGE_KEYS.apps, []);
    const [employerJobs, setEmployerJobs] = useLocalStorageState(STORAGE_KEYS.employerJobs, []);
    const [users, setUsers] = useLocalStorageState(STORAGE_KEYS.users, []);
    const [session, setSession] = useLocalStorageState(STORAGE_KEYS.session, null);
    const [messages, setMessages] = useLocalStorageState(STORAGE_KEYS.messages, []);
    const [newsletterEmails, setNewsletterEmails] = useLocalStorageState(STORAGE_KEYS.newsletter, []);
    const [recentSearches, setRecentSearches] = useLocalStorageState(STORAGE_KEYS.recentSearches, []);
    const [toast, setToast] = useState(null);

    const showToast = useCallback((message, isError = false) => {
      setToast({ id: Date.now(), message, isError });
    }, []);

    useEffect(() => {
      if (!toast) return;
      const timer = setTimeout(() => setToast(null), 3500);
      return () => clearTimeout(timer);
    }, [toast]);

    // Saved jobs
    const isJobSaved = useCallback(
      (jobKey) => savedJobs.some((item) => item.key === jobKey),
      [savedJobs]
    );

    const toggleSaveJob = useCallback(
      (job) => {
        const key = job.key || makeJobKey(job.title, job.company);
        const exists = savedJobs.some((item) => item.key === key);
        if (exists) {
          setSavedJobs((prev) => prev.filter((item) => item.key !== key));
          showToast("Removed from saved jobs.");
          return false;
        }
        const entry = {
          key,
          title: job.title,
          company: job.company,
          location: job.location || "",
          type: job.type || "",
          salary: job.salary || (job.salaryMin ? `$${job.salaryMin}k – $${job.salaryMax}k` : ""),
          experience: job.experience || "",
          logo: job.logo || (job.company ? job.company.slice(0, 1) : "J"),
          href: job.detailLink || job.applyLink || job.href || "jobs.html",
          savedAt: new Date().toISOString(),
        };
        setSavedJobs((prev) => [...prev, entry]);
        showToast("Job saved! Persisted in localStorage.");
        return true;
      },
      [savedJobs, setSavedJobs, showToast]
    );

    // Applications
    const hasApplied = useCallback(
      (jobKey) => applications.some((app) => app.key === jobKey),
      [applications]
    );

    const submitApplication = useCallback(
      (appData) => {
        const key = appData.key || makeJobKey(appData.title, appData.company);
        if (applications.some((a) => a.key === key)) {
          showToast("You have already applied for this role.", true);
          return false;
        }
        const newApp = {
          id: "app_" + Date.now(),
          key,
          title: appData.title,
          company: appData.company,
          location: appData.location || "",
          logo: appData.logo || (appData.company ? appData.company.slice(0, 1) : "J"),
          applicantName: appData.applicantName || session?.name || "Candidate",
          applicantEmail: appData.applicantEmail || session?.email || "",
          note: appData.note || "",
          status: "In review",
          submittedAt: new Date().toISOString(),
          href: appData.href || "jobs.html",
        };
        setApplications((prev) => [...prev, newApp]);
        showToast(`Application submitted for ${appData.title} at ${appData.company}!`);
        return true;
      },
      [applications, session, setApplications, showToast]
    );

    const withdrawApplication = useCallback(
      (appId) => {
        setApplications((prev) => prev.filter((a) => a.id !== appId));
        showToast("Application withdrawn.");
      },
      [setApplications, showToast]
    );

    // Employer jobs
    const addEmployerJob = useCallback(
      (jobData) => {
        const newJob = {
          id: "emp_" + Date.now(),
          key: makeJobKey(jobData.title, jobData.company),
          logo: (jobData.company || "C").trim().slice(0, 1).toUpperCase(),
          title: jobData.title.trim(),
          company: jobData.company.trim(),
          location: jobData.location.trim(),
          type: jobData.type || "Full-time",
          industry: jobData.industry || "Technology",
          salary: jobData.salary?.trim() || "Competitive",
          experience: jobData.experience?.trim() || "2–4 yrs",
          description: jobData.description.trim(),
          tags: jobData.tags
            ? String(jobData.tags).split(",").map((t) => t.trim()).filter(Boolean)
            : [jobData.industry || "Technology", jobData.type || "Full-time"],
          postedAt: new Date().toISOString(),
          isEmployerPost: true,
        };
        setEmployerJobs((prev) => [newJob, ...prev]);
        showToast("Job listing published and saved to localStorage.");
        return newJob;
      },
      [setEmployerJobs, showToast]
    );

    const updateEmployerJob = useCallback(
      (jobId, updates) => {
        setEmployerJobs((prev) =>
          prev.map((job) =>
            job.id === jobId
              ? {
                  ...job,
                  ...updates,
                  key: makeJobKey(updates.title || job.title, updates.company || job.company),
                  logo: (updates.company || job.company || "C").trim().slice(0, 1).toUpperCase(),
                }
              : job
          )
        );
        showToast("Job listing updated.");
      },
      [setEmployerJobs, showToast]
    );

    const deleteEmployerJob = useCallback(
      (jobId) => {
        setEmployerJobs((prev) => prev.filter((job) => job.id !== jobId));
        showToast("Job listing deleted.");
      },
      [setEmployerJobs, showToast]
    );

    // Auth / Profile
    const registerUser = useCallback(
      async ({ name, phone, email, password, role }) => {
        const cleanEmail = normalizeText(email);
        if (users.some((u) => normalizeText(u.email) === cleanEmail)) {
          throw new Error("An account with this email already exists.");
        }
        const passwordHash = await hashPassword(password);
        const userRecord = {
          id: "usr_" + Date.now(),
          name: name.trim(),
          phone: (phone || "").trim(),
          email: cleanEmail,
          passwordHash,
          role: role || "Job Seeker",
          headline: role === "Employer" ? "Hiring Manager" : "Job Seeker",
          location: "",
          createdAt: new Date().toISOString(),
        };
        setUsers((prev) => [...prev, userRecord]);
        const activeSession = {
          id: userRecord.id,
          name: userRecord.name,
          email: userRecord.email,
          phone: userRecord.phone,
          role: userRecord.role,
          headline: userRecord.headline,
          location: userRecord.location,
        };
        setSession(activeSession);
        showToast("Account created and signed in!");
        return activeSession;
      },
      [users, setUsers, setSession, showToast]
    );

    const loginUser = useCallback(
      async ({ email, password }) => {
        const cleanEmail = normalizeText(email);
        const existing = users.find((u) => normalizeText(u.email) === cleanEmail);
        if (!existing) {
          throw new Error("No account found for that email. Please register first.");
        }
        const passwordHash = await hashPassword(password);
        if (existing.passwordHash !== passwordHash) {
          throw new Error("Incorrect password. Please try again.");
        }
        const activeSession = {
          id: existing.id,
          name: existing.name,
          email: existing.email,
          phone: existing.phone || "",
          role: existing.role,
          headline: existing.headline || existing.role,
          location: existing.location || "",
        };
        setSession(activeSession);
        showToast(`Welcome back, ${existing.name.split(/\s+/)[0]}!`);
        return activeSession;
      },
      [users, setSession, showToast]
    );

    const logoutUser = useCallback(() => {
      setSession(null);
      showToast("Signed out.");
    }, [setSession, showToast]);

    const updateProfile = useCallback(
      (updates) => {
        const nextSession = {
          ...(session || {
            id: "guest_" + Date.now(),
            role: "Job Seeker",
            email: "guest@careerconnect.local",
          }),
          ...updates,
        };
        setSession(nextSession);
        if (session?.id) {
          setUsers((prev) =>
            prev.map((u) => (u.id === session.id ? { ...u, ...updates } : u))
          );
        }
        showToast("Profile updated in localStorage.");
        return nextSession;
      },
      [session, setSession, setUsers, showToast]
    );

    // Contact messages
    const sendMessage = useCallback(
      ({ name, email, subject, message }) => {
        const record = {
          id: "msg_" + Date.now(),
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          sentAt: new Date().toISOString(),
        };
        setMessages((prev) => [record, ...prev]);
        showToast("Message sent and saved to localStorage!");
        return record;
      },
      [setMessages, showToast]
    );

    // Newsletter
    const subscribeNewsletter = useCallback(
      (email) => {
        const clean = normalizeText(email);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
          showToast("Please enter a valid email address.", true);
          return false;
        }
        if (newsletterEmails.includes(clean)) {
          showToast("You are already subscribed with that email.");
          return true;
        }
        setNewsletterEmails((prev) => [...prev, clean]);
        showToast("Subscribed to CareerConnect weekly updates!");
        return true;
      },
      [newsletterEmails, setNewsletterEmails, showToast]
    );

    // Recent searches
    const saveRecentSearch = useCallback(
      (searchObj) => {
        const label = [searchObj.query, searchObj.location, searchObj.category]
          .filter(Boolean)
          .join(" · ");
        if (!label) return;
        setRecentSearches((prev) => {
          const filtered = prev.filter((item) => item.label !== label);
          return [{ ...searchObj, label, at: Date.now() }, ...filtered].slice(0, 5);
        });
      },
      [setRecentSearches]
    );

    const allJobs = [...employerJobs, ...INITIAL_JOBS];

    const value = {
      STORAGE_KEYS,
      allJobs,
      savedJobs,
      isJobSaved,
      toggleSaveJob,
      applications,
      hasApplied,
      submitApplication,
      withdrawApplication,
      employerJobs,
      addEmployerJob,
      updateEmployerJob,
      deleteEmployerJob,
      users,
      session,
      registerUser,
      loginUser,
      logoutUser,
      updateProfile,
      messages,
      sendMessage,
      newsletterEmails,
      subscribeNewsletter,
      recentSearches,
      saveRecentSearch,
      toast,
      showToast,
    };

    return (
      <JobPortalContext.Provider value={value}>
        {children}
      </JobPortalContext.Provider>
    );
  }

  window.CareerConnectReact = {
    STORAGE_KEYS,
    INITIAL_JOBS,
    makeJobKey,
    normalizeText,
    useLocalStorageState,
    JobPortalContext,
    JobPortalProvider,
    useJobPortal,
  };
})();

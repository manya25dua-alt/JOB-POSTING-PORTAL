// ============================================================
// CareerConnect — React Components (useState + useContext + localStorage)
// ============================================================

(function () {
  const { useState, useEffect } = React;
  const { JobPortalProvider, useJobPortal, normalizeText } = window.CareerConnectReact;

  // ── Toast Banner (reads global toast from Context) ───────────
  function ToastBanner() {
    const { toast } = useJobPortal();
    if (!toast) return null;
    return (
      <div
        id="cc-toast"
        role="status"
        aria-live="polite"
        style={{
          position: "fixed",
          right: "20px",
          bottom: "20px",
          zIndex: 99999,
          maxWidth: "min(420px, calc(100vw - 40px))",
          padding: "14px 18px",
          borderRadius: "12px",
          color: "#fff",
          background: toast.isError ? "#b42318" : "#166534",
          boxShadow: "0 12px 35px rgba(0, 0, 0, 0.2)",
          fontSize: "14px",
          fontWeight: 500,
        }}
      >
        {toast.message}
      </div>
    );
  }

  // ── NotificationBadge Component ──────────────────────────────
  function NotificationBadge({ count }) {
    if (!count) return null;
    return (
      <span
        style={{
          background: "var(--orange, #f97316)",
          color: "#fff",
          borderRadius: "999px",
          padding: "2px 7px",
          fontSize: "11px",
          fontWeight: 700,
          lineHeight: 1.2,
          marginLeft: "4px",
        }}
      >
        {count}
      </span>
    );
  }

  // ── Navbar Actions (Context-synced Auth + Saved Count) ───────
  function NavActionsBar() {
    const { session, savedJobs, logoutUser } = useJobPortal();

    return (
      <>
        <a
          className="btn btn-ghost"
          href="profile.html?tab=saved"
          title="View saved jobs"
          style={{ padding: "9px 12px", fontSize: "13px" }}
        >
          <i className="fa-solid fa-bookmark" style={{ color: "var(--blue)" }}></i>
          <span className="nav-saved-label">Saved</span>
          <NotificationBadge count={savedJobs.length} />
        </a>
        {session ? (
          <>
            <a
              className="btn btn-ghost nav-signin"
              href={session.role === "Employer" ? "employer.html" : "profile.html"}
            >
              {session.role === "Employer" ? "Employer Hub" : "My Profile"}
            </a>
            <button
              type="button"
              className="btn btn-primary nav-register"
              onClick={() => {
                logoutUser();
                if (/profile\.html|employer\.html/i.test(window.location.pathname)) {
                  window.location.href = "index.html";
                }
              }}
            >
              Sign Out
            </button>
          </>
        ) : (
          <>
            <a className="btn btn-ghost nav-signin" href="login.html">Sign In</a>
            <a className="btn btn-primary nav-register" href="register.html">Register</a>
          </>
        )}
      </>
    );
  }

  // ── JobCard Component (Home Featured Grid) ───────────────────
  function JobCard({ job }) {
    const { isJobSaved, toggleSaveJob, hasApplied } = useJobPortal();
    const saved = isJobSaved(job.key);
    const applied = hasApplied(job.key);

    return (
      <article className="job-card">
        <div className="job-top">
          <div className="logo-box">{job.logo}</div>
          <button
            type="button"
            className="icon-btn save-btn"
            aria-pressed={saved}
            title={saved ? "Remove saved job" : "Save job"}
            aria-label={saved ? "Remove saved job" : "Save job"}
            onClick={() => toggleSaveJob(job)}
            style={saved ? { color: "var(--blue)", background: "var(--soft)" } : undefined}
          >
            <i className={saved ? "fa-solid fa-bookmark" : "fa-regular fa-bookmark"}></i>
          </button>
        </div>
        <h3>{job.title}</h3>
        <p>{job.company}</p>
        <div className="meta">
          <span><i className="fa-solid fa-location-dot"></i>{job.location}</span>
          <span><i className="fa-solid fa-clock"></i>{job.type}</span>
        </div>
        <div className="salary">
          {job.salary} <small>/ year</small>
        </div>
        <div className="card-footer">
          <span className="tag">{applied ? "Applied" : job.experience}</span>
          <a href={job.detailLink || "jobs.html"} className="btn btn-outline">
            View Job
          </a>
        </div>
      </article>
    );
  }

  // ── Featured Jobs Section (useState filter + Context jobs) ───
  function FeaturedJobsSection() {
    const { allJobs } = useJobPortal();
    const [activeCategory, setActiveCategory] = useState("All");

    const categories = ["All", "Technology", "Design", "Artificial Intelligence", "New Posts"];

    const visibleJobs = allJobs
      .filter((job) => {
        if (activeCategory === "All") return job.featured || job.isEmployerPost;
        if (activeCategory === "New Posts") return Boolean(job.isEmployerPost);
        return normalizeText(job.industry) === normalizeText(activeCategory);
      })
      .slice(0, 4);

    return (
      <>
        <div className="cc-pill-row">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`cc-filter-pill ${activeCategory === cat ? "active" : ""}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="jobs-grid">
          {visibleJobs.length > 0 ? (
            visibleJobs.map((job) => <JobCard key={job.key} job={job} />)
          ) : (
            <p className="description" style={{ gridColumn: "1 / -1" }}>
              No employer posts yet. Create one in{" "}
              <a href="employer.html" style={{ color: "var(--blue)", fontWeight: 700 }}>
                For Employers
              </a>{" "}
              to see it appear here!
            </p>
          )}
        </div>
      </>
    );
  }

  // ── SearchBar Component (useState + localStorage recent searches) ──
  function SearchBar() {
    const { recentSearches, saveRecentSearch } = useJobPortal();
    const [query, setQuery] = useState("");
    const [location, setLocation] = useState("");
    const [category, setCategory] = useState("");

    const navigateToSearch = (searchParamsObj) => {
      const params = new URLSearchParams();
      if (searchParamsObj.query.trim()) params.set("query", searchParamsObj.query.trim());
      if (searchParamsObj.location.trim()) params.set("location", searchParamsObj.location.trim());
      if (searchParamsObj.category.trim()) params.set("category", searchParamsObj.category.trim());
      saveRecentSearch(searchParamsObj);
      const qs = params.toString();
      window.location.href = "jobs.html" + (qs ? "?" + qs : "");
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      navigateToSearch({ query, location, category });
    };

    return (
      <div>
        <form className="search-box" onSubmit={handleSubmit}>
          <label className="search-field">
            <i className="fa-solid fa-magnifying-glass"></i>
            <input
              name="query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Job title, keyword..."
            />
          </label>
          <label className="search-field">
            <i className="fa-solid fa-location-dot"></i>
            <input
              name="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location"
            />
          </label>
          <label className="search-field">
            <i className="fa-solid fa-layer-group"></i>
            <select
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All categories</option>
              <option value="Technology">Technology</option>
              <option value="Design">Design</option>
              <option value="Analytics">Analytics</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="Artificial Intelligence">Artificial Intelligence</option>
              <option value="Cloud Computing">Cloud Computing</option>
            </select>
          </label>
          <button className="btn btn-primary" type="submit">Search Jobs</button>
        </form>

        {recentSearches.length > 0 && (
          <div className="cc-recent-searches">
            <span>Recent:</span>
            {recentSearches.map((item, idx) => (
              <button
                key={idx}
                type="button"
                className="cc-recent-chip"
                onClick={() => navigateToSearch({
                  query: item.query || "",
                  location: item.location || "",
                  category: item.category || "",
                })}
              >
                <i className="fa-solid fa-clock-rotate-left"></i> {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── Newsletter Form (useState + useContext + localStorage) ────
  function NewsletterForm() {
    const { subscribeNewsletter } = useJobPortal();
    const [email, setEmail] = useState("");

    const handleSubmit = (e) => {
      e.preventDefault();
      if (subscribeNewsletter(email)) {
        setEmail("");
      }
    };

    return (
      <form className="newsletter-form" onSubmit={handleSubmit}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          required
        />
        <button className="btn btn-orange" type="submit">Subscribe</button>
      </form>
    );
  }

  // ── Quick Apply Modal (useState + useContext + localStorage) ─
  function QuickApplyModal({ job, onClose }) {
    const { session, submitApplication, hasApplied } = useJobPortal();
    const [name, setName] = useState(session?.name || "");
    const [email, setEmail] = useState(session?.email || "");
    const [portfolio, setPortfolio] = useState("");
    const [note, setNote] = useState("");

    if (!job) return null;
    const alreadyApplied = hasApplied(job.key);

    const handleSubmit = (e) => {
      e.preventDefault();
      if (!name.trim() || !email.trim()) return;
      const ok = submitApplication({
        key: job.key,
        title: job.title,
        company: job.company,
        location: job.location,
        logo: job.logo,
        applicantName: name.trim(),
        applicantEmail: email.trim(),
        note: [portfolio.trim(), note.trim()].filter(Boolean).join(" — "),
        href: job.detailLink || "jobs.html",
      });
      if (ok) onClose();
    };

    return (
      <div className="cc-modal-backdrop" onClick={onClose}>
        <div className="cc-modal-card" onClick={(e) => e.stopPropagation()}>
          <div className="section-head" style={{ marginBottom: "16px" }}>
            <div>
              <span className="section-kicker">Quick Apply</span>
              <h2 style={{ fontSize: "22px" }}>{job.title}</h2>
              <p style={{ margin: 0 }}>{job.company} &middot; {job.location}</p>
            </div>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          {alreadyApplied ? (
            <div>
              <p className="description" style={{ marginBottom: "16px" }}>
                You have already applied to this role. Track its status in your profile dashboard.
              </p>
              <a href="profile.html?tab=applications" className="btn btn-primary">
                View My Applications
              </a>
            </div>
          ) : (
            <form className="form-grid" onSubmit={handleSubmit}>
              <div>
                <label>Full name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  required
                />
              </div>
              <div>
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div>
                <label>Portfolio / LinkedIn (optional)</label>
                <input
                  value={portfolio}
                  onChange={(e) => setPortfolio(e.target.value)}
                  placeholder="https://portfolio.dev"
                />
              </div>
              <div>
                <label>Cover note</label>
                <textarea
                  rows="3"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Why are you a great fit for this role?"
                ></textarea>
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", alignItems: "center" }}>
                <button className="btn btn-primary" type="submit">
                  Submit Application <i className="fa-solid fa-paper-plane"></i>
                </button>
                {job.applyLink && (
                  <a href={job.applyLink} className="btn btn-outline">
                    Full Application Page
                  </a>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  // ── Jobs Explorer Page (jobs.html) ───────────────────────────
  function JobsExplorer() {
    const { allJobs, isJobSaved, toggleSaveJob, hasApplied } = useJobPortal();

    const [query, setQuery] = useState("");
    const [locationFilter, setLocationFilter] = useState("");
    const [jobType, setJobType] = useState("");
    const [industry, setIndustry] = useState("");
    const [sortBy, setSortBy] = useState("featured");
    const [savedOnly, setSavedOnly] = useState(false);
    const [applyingJob, setApplyingJob] = useState(null);

    useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      if (params.get("query")) setQuery(params.get("query"));
      if (params.get("location")) setLocationFilter(params.get("location"));
      if (params.get("category")) setIndustry(params.get("category"));
      if (params.get("saved") === "1") setSavedOnly(true);
    }, []);

    const q = normalizeText(query);
    const where = normalizeText(locationFilter);
    const typeNorm = normalizeText(jobType);
    const indNorm = normalizeText(industry);

    const filteredJobs = allJobs
      .filter((job) => {
        if (savedOnly && !isJobSaved(job.key)) return false;
        const searchable = normalizeText(
          [job.title, job.company, job.description, job.industry, ...(job.tags || [])].join(" ")
        );
        const matchesQuery = !q || searchable.includes(q);
        const matchesLoc = !where || normalizeText(job.location).includes(where);
        const matchesType = !typeNorm || normalizeText(job.type).includes(typeNorm);
        const matchesIndustry =
          !indNorm ||
          normalizeText(job.industry) === indNorm ||
          searchable.includes(indNorm);
        return matchesQuery && matchesLoc && matchesType && matchesIndustry;
      })
      .sort((a, b) => {
        if (sortBy === "title") return a.title.localeCompare(b.title);
        if (sortBy === "company") return a.company.localeCompare(b.company);
        return 0;
      });

    const resetFilters = () => {
      setQuery("");
      setLocationFilter("");
      setJobType("");
      setIndustry("");
      setSortBy("featured");
      setSavedOnly(false);
    };

    return (
      <>
        <div className="filters-layout">
          <aside className="filter-panel">
            <h3>Filter Jobs</h3>
            <div className="filter-group">
              <label>Search</label>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Title, skill, or company"
              />
            </div>
            <div className="filter-group">
              <label>Location</label>
              <input
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="City or remote"
              />
            </div>
            <div className="filter-group">
              <label>Job Type</label>
              <select value={jobType} onChange={(e) => setJobType(e.target.value)}>
                <option value="">All types</option>
                <option value="Full-time">Full-time</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Onsite">Onsite</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>
            <div className="filter-group">
              <label>Industry</label>
              <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
                <option value="">All industries</option>
                <option value="Analytics">Analytics</option>
                <option value="Artificial Intelligence">Artificial Intelligence</option>
                <option value="Cloud Computing">Cloud Computing</option>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Design">Design</option>
                <option value="Technology">Technology</option>
                <option value="Marketing">Marketing</option>
                <option value="Finance">Finance</option>
                <option value="Human Resources">Human Resources</option>
              </select>
            </div>
            <label className="check-row" style={{ cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={savedOnly}
                onChange={(e) => setSavedOnly(e.target.checked)}
              />
              Saved jobs only
            </label>
            <button
              type="button"
              className="btn btn-outline"
              style={{ width: "100%", marginTop: "8px" }}
              onClick={resetFilters}
            >
              Reset Filters
            </button>
          </aside>

          <div>
            <div className="toolbar">
              <span>
                Showing {filteredJobs.length} job{filteredJobs.length === 1 ? "" : "s"}
              </span>
              <select
                className="input"
                style={{ width: "auto" }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="featured">Sort by: Featured</option>
                <option value="title">Title A–Z</option>
                <option value="company">Company A–Z</option>
              </select>
            </div>

            <div className="jobs-list">
              {filteredJobs.length === 0 ? (
                <div className="detail-main" style={{ textAlign: "center", padding: "36px" }}>
                  <p className="description" style={{ marginBottom: "14px" }}>
                    No jobs match those filters. Try adjusting your search criteria.
                  </p>
                  <button type="button" className="btn btn-primary" onClick={resetFilters}>
                    Show all jobs
                  </button>
                </div>
              ) : (
                filteredJobs.map((job) => {
                  const saved = isJobSaved(job.key);
                  const applied = hasApplied(job.key);
                  return (
                    <article key={job.key} className="wide-job">
                      <div>
                        <div className="logo-box">{job.logo}</div>
                      </div>
                      <div>
                        <h3>
                          {job.detailLink ? (
                            <a href={job.detailLink}>{job.title}</a>
                          ) : (
                            job.title
                          )}
                        </h3>
                        <p>
                          <strong>{job.company}</strong> &middot; {job.location}
                        </p>
                        <div className="meta">
                          <span><i className="fa-solid fa-money-bill-wave"></i>{job.salary}</span>
                          <span><i className="fa-solid fa-briefcase"></i>{job.experience}</span>
                          <span><i className="fa-solid fa-house"></i>{job.type}</span>
                        </div>
                        <p className="description">{job.description}</p>
                        <div className="tags">
                          {(job.tags || []).map((tag, i) => (
                            <span key={i} className="tag">{tag}</span>
                          ))}
                          {job.isEmployerPost && (
                            <span className="tag" style={{ background: "#fff7ed", color: "var(--orange)" }}>
                              Employer Post
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="card-footer">
                        <button
                          type="button"
                          className="icon-btn save-btn"
                          aria-pressed={saved}
                          title={saved ? "Remove saved job" : "Save job"}
                          onClick={() => toggleSaveJob(job)}
                          style={saved ? { color: "var(--blue)", background: "var(--soft)" } : undefined}
                        >
                          <i className={saved ? "fa-solid fa-bookmark" : "fa-regular fa-bookmark"}></i>
                        </button>
                        <button
                          type="button"
                          className={`btn ${applied ? "btn-outline" : "btn-primary"}`}
                          onClick={() => setApplyingJob(job)}
                        >
                          {applied ? "Applied ✓" : "Apply"}
                        </button>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <QuickApplyModal job={applyingJob} onClose={() => setApplyingJob(null)} />
      </>
    );
  }

  // ── Profile Dashboard (profile.html) ─────────────────────────
  function ProfileDashboard() {
    const {
      session,
      savedJobs,
      applications,
      toggleSaveJob,
      withdrawApplication,
      updateProfile,
      logoutUser,
    } = useJobPortal();

    const [activeTab, setActiveTab] = useState("overview");
    const [name, setName] = useState(session?.name || "Guest Candidate");
    const [headline, setHeadline] = useState(session?.headline || "Product Designer");
    const [location, setLocation] = useState(session?.location || "Remote");
    const [email, setEmail] = useState(session?.email || "guest@careerconnect.local");

    useEffect(() => {
      const params = new URLSearchParams(window.location.search);
      const tab = params.get("tab");
      if (tab && ["overview", "saved", "applications", "settings"].includes(tab)) {
        setActiveTab(tab);
      }
    }, []);

    useEffect(() => {
      if (session) {
        setName(session.name || "");
        setHeadline(session.headline || session.role || "");
        setLocation(session.location || "");
        setEmail(session.email || "");
      }
    }, [session]);

    const displayName = session?.name || "Guest Candidate";
    const firstName = displayName.split(/\s+/)[0] || "there";
    const initials = displayName
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "CC";

    const handleSaveSettings = (e) => {
      e.preventDefault();
      if (!name.trim()) return;
      updateProfile({
        name: name.trim(),
        headline: headline.trim(),
        location: location.trim(),
        email: email.trim(),
      });
    };

    return (
      <div className="profile-shell">
        <aside className="profile-nav">
          <div style={{ textAlign: "center", padding: "8px 0 18px" }}>
            <div className="logo-box" style={{ margin: "auto", width: "58px", height: "58px", fontSize: "22px" }}>
              {initials}
            </div>
            <h3 style={{ fontSize: "16px", marginTop: "12px" }}>{displayName}</h3>
            <small style={{ color: "var(--muted)" }}>
              {session?.headline || session?.email || "Sign in to sync your account"}
            </small>
          </div>
          <a
            href="#overview"
            className={activeTab === "overview" ? "active" : ""}
            onClick={(e) => { e.preventDefault(); setActiveTab("overview"); }}
          >
            <i className="fa-solid fa-chart-pie"></i> Overview
          </a>
          <a
            href="#saved"
            className={activeTab === "saved" ? "active" : ""}
            onClick={(e) => { e.preventDefault(); setActiveTab("saved"); }}
          >
            <i className="fa-solid fa-bookmark"></i> Saved Jobs ({savedJobs.length})
          </a>
          <a
            href="#applications"
            className={activeTab === "applications" ? "active" : ""}
            onClick={(e) => { e.preventDefault(); setActiveTab("applications"); }}
          >
            <i className="fa-solid fa-paper-plane"></i> Applications ({applications.length})
          </a>
          <a
            href="#settings"
            className={activeTab === "settings" ? "active" : ""}
            onClick={(e) => { e.preventDefault(); setActiveTab("settings"); }}
          >
            <i className="fa-solid fa-user"></i> Profile settings
          </a>
          <a
            href="index.html"
            onClick={(e) => {
              e.preventDefault();
              logoutUser();
              window.location.href = "index.html";
            }}
          >
            <i className="fa-solid fa-right-from-bracket"></i> Sign out
          </a>
        </aside>

        <main className="profile-content">
          <div className="section-head">
            <div>
              <span className="section-kicker">Your workspace</span>
              <h2>Welcome, {firstName}</h2>
              <p>Your saved jobs, applications, and profile stay stored in localStorage.</p>
            </div>
            <a href="jobs.html" className="btn btn-primary">Find a job</a>
          </div>

          <div className="dashboard-cards">
            <div className="mini-stat" onClick={() => setActiveTab("saved")} style={{ cursor: "pointer" }}>
              <strong>{savedJobs.length}</strong>
              <span>Saved jobs</span>
            </div>
            <div className="mini-stat" onClick={() => setActiveTab("applications")} style={{ cursor: "pointer" }}>
              <strong>{applications.length}</strong>
              <span>Applications</span>
            </div>
            <div className="mini-stat">
              <strong>{session ? "Active" : "Guest"}</strong>
              <span>Account status</span>
            </div>
          </div>

          {activeTab === "overview" && (
            <div className="detail-section">
              <h3>Recent applications</h3>
              {applications.length === 0 ? (
                <p className="description">
                  No applications saved in this browser yet.{" "}
                  <a href="jobs.html" style={{ color: "var(--blue)", fontWeight: 700 }}>
                    Browse jobs
                  </a>{" "}
                  to apply!
                </p>
              ) : (
                applications.slice().reverse().slice(0, 5).map((app) => (
                  <div
                    key={app.id}
                    className="wide-job"
                    style={{ margin: "10px 0", gridTemplateColumns: "auto 1fr auto" }}
                  >
                    <div><div className="logo-box">{app.logo || "J"}</div></div>
                    <div>
                      <h3 style={{ fontSize: "15px" }}>{app.title}</h3>
                      <p>
                        {app.company} &middot; Applied {new Date(app.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className="tag"
                      style={{ alignSelf: "center", color: "#16a34a", background: "#dcfce7" }}
                    >
                      {app.status}
                    </span>
                  </div>
                ))
              )}

              <h3 style={{ marginTop: "24px" }}>Saved jobs preview</h3>
              {savedJobs.length === 0 ? (
                <p className="description">Bookmark any job on Home or Jobs to keep it here.</p>
              ) : (
                savedJobs.slice(0, 3).map((job) => (
                  <div
                    key={job.key}
                    className="wide-job"
                    style={{ margin: "10px 0", gridTemplateColumns: "auto 1fr auto" }}
                  >
                    <div><div className="logo-box">{job.logo || "J"}</div></div>
                    <div>
                      <h3 style={{ fontSize: "15px" }}>{job.title}</h3>
                      <p>{job.company} {job.location ? `· ${job.location}` : ""}</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => toggleSaveJob(job)}
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "saved" && (
            <div className="detail-section">
              <h3>Saved jobs ({savedJobs.length})</h3>
              {savedJobs.length === 0 ? (
                <p className="description">You have no saved jobs yet.</p>
              ) : (
                savedJobs.map((job) => (
                  <div
                    key={job.key}
                    className="wide-job"
                    style={{ margin: "10px 0", gridTemplateColumns: "auto 1fr auto" }}
                  >
                    <div><div className="logo-box">{job.logo || "J"}</div></div>
                    <div>
                      <h3 style={{ fontSize: "16px" }}>{job.title}</h3>
                      <p>
                        <strong>{job.company}</strong>
                        {job.location ? ` · ${job.location}` : ""}
                      </p>
                    </div>
                    <div className="card-footer">
                      <a href={job.href || "jobs.html"} className="btn btn-outline">View</a>
                      <button
                        type="button"
                        className="icon-btn"
                        title="Remove saved job"
                        onClick={() => toggleSaveJob(job)}
                      >
                        <i className="fa-solid fa-trash"></i>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "applications" && (
            <div className="detail-section">
              <h3>Your applications ({applications.length})</h3>
              {applications.length === 0 ? (
                <p className="description">You haven&apos;t submitted any applications yet.</p>
              ) : (
                applications.slice().reverse().map((app) => (
                  <div
                    key={app.id}
                    className="wide-job"
                    style={{ margin: "10px 0", gridTemplateColumns: "auto 1fr auto" }}
                  >
                    <div><div className="logo-box">{app.logo || "J"}</div></div>
                    <div>
                      <h3 style={{ fontSize: "16px" }}>{app.title}</h3>
                      <p>
                        <strong>{app.company}</strong> &middot; Applied{" "}
                        {new Date(app.submittedAt).toLocaleDateString()}
                      </p>
                      {app.note && <p className="description">{app.note}</p>}
                    </div>
                    <div className="card-footer">
                      <span className="tag" style={{ color: "#16a34a", background: "#dcfce7" }}>
                        {app.status}
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => withdrawApplication(app.id)}
                      >
                        Withdraw
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === "settings" && (
            <div className="detail-section">
              <h3>Profile settings</h3>
              <form className="form-grid" onSubmit={handleSaveSettings}>
                <div className="two-col">
                  <div>
                    <label>Full name</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div>
                    <label>Headline / Role</label>
                    <input value={headline} onChange={(e) => setHeadline(e.target.value)} />
                  </div>
                </div>
                <div className="two-col">
                  <div>
                    <label>Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                  <div>
                    <label>Location</label>
                    <input value={location} onChange={(e) => setLocation(e.target.value)} />
                  </div>
                </div>
                <button className="btn btn-primary" type="submit" style={{ width: "fit-content" }}>
                  Save Changes
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ── Employer Dashboard (employer.html) ───────────────────────
  function EmployerDashboard() {
    const {
      employerJobs,
      applications,
      addEmployerJob,
      updateEmployerJob,
      deleteEmployerJob,
    } = useJobPortal();

    const [showForm, setShowForm] = useState(true);
    const [editingId, setEditingId] = useState(null);
    const [title, setTitle] = useState("");
    const [company, setCompany] = useState("");
    const [location, setLocation] = useState("");
    const [type, setType] = useState("Full-time");
    const [industry, setIndustry] = useState("Technology");
    const [salary, setSalary] = useState("");
    const [experience, setExperience] = useState("");
    const [tags, setTags] = useState("");
    const [description, setDescription] = useState("");

    const clearForm = () => {
      setEditingId(null);
      setTitle("");
      setCompany("");
      setLocation("");
      setType("Full-time");
      setIndustry("Technology");
      setSalary("");
      setExperience("");
      setTags("");
      setDescription("");
    };

    const startEdit = (job) => {
      setShowForm(true);
      setEditingId(job.id);
      setTitle(job.title);
      setCompany(job.company);
      setLocation(job.location);
      setType(job.type || "Full-time");
      setIndustry(job.industry || "Technology");
      setSalary(job.salary || "");
      setExperience(job.experience || "");
      setTags((job.tags || []).join(", "));
      setDescription(job.description || "");
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      if (!title.trim() || !company.trim() || !location.trim() || !description.trim()) return;
      if (editingId) {
        updateEmployerJob(editingId, {
          title: title.trim(),
          company: company.trim(),
          location: location.trim(),
          type,
          industry,
          salary: salary.trim() || "Competitive",
          experience: experience.trim() || "2–4 yrs",
          tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
          description: description.trim(),
        });
      } else {
        addEmployerJob({
          title,
          company,
          location,
          type,
          industry,
          salary,
          experience,
          tags,
          description,
        });
      }
      clearForm();
    };

    return (
      <>
        <div className="dashboard-cards">
          <div className="mini-stat">
            <strong>{employerJobs.length}</strong>
            <span>Your active job posts</span>
          </div>
          <div className="mini-stat">
            <strong>{applications.length}</strong>
            <span>Candidate applications</span>
          </div>
          <div className="mini-stat">
            <strong>{employerJobs.length > 0 ? "Synced" : "Ready"}</strong>
            <span>localStorage status</span>
          </div>
        </div>

        <div className="detail-main" style={{ marginBottom: "24px" }}>
          <div className="section-head">
            <div>
              <h2>Your job posts</h2>
              <p>Create, edit, or remove job listings stored in localStorage (live on Jobs page).</p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                if (editingId) clearForm();
                setShowForm((prev) => !prev);
              }}
            >
              <i className="fa-solid fa-plus"></i> {showForm ? "Hide Form" : "Post a Job"}
            </button>
          </div>

          {showForm && (
            <form className="form-grid" onSubmit={handleSubmit} style={{ marginBottom: "28px" }}>
              <div className="two-col">
                <div>
                  <label>Job title</label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. React Frontend Engineer"
                    required
                  />
                </div>
                <div>
                  <label>Company</label>
                  <input
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="e.g. CareerConnect Labs"
                    required
                  />
                </div>
              </div>
              <div className="two-col">
                <div>
                  <label>Location</label>
                  <input
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Bengaluru, India or Remote"
                    required
                  />
                </div>
                <div>
                  <label>Job type</label>
                  <select value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="Full-time">Full-time</option>
                    <option value="Remote">Remote</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
              </div>
              <div className="two-col">
                <div>
                  <label>Industry</label>
                  <select value={industry} onChange={(e) => setIndustry(e.target.value)}>
                    <option value="Technology">Technology</option>
                    <option value="Design">Design</option>
                    <option value="Analytics">Analytics</option>
                    <option value="Artificial Intelligence">Artificial Intelligence</option>
                    <option value="Cloud Computing">Cloud Computing</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                  </select>
                </div>
                <div>
                  <label>Salary range</label>
                  <input
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="e.g. $120k – $155k"
                  />
                </div>
              </div>
              <div className="two-col">
                <div>
                  <label>Experience</label>
                  <input
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g. 2–4 yrs"
                  />
                </div>
                <div>
                  <label>Skills (comma-separated)</label>
                  <input
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="React, TypeScript, CSS"
                  />
                </div>
              </div>
              <div>
                <label>Description</label>
                <textarea
                  rows="3"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the role, responsibilities, and team..."
                  required
                ></textarea>
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <button className="btn btn-primary" type="submit">
                  {editingId ? "Update Job Listing" : "Publish Job Listing"}
                </button>
                {editingId && (
                  <button type="button" className="btn btn-outline" onClick={clearForm}>
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          )}

          <div className="jobs-list">
            {employerJobs.length === 0 ? (
              <p className="description">
                No custom listings created yet. Use the form above to publish your first job!
              </p>
            ) : (
              employerJobs.map((job) => (
                <article
                  key={job.id}
                  className="wide-job"
                  style={{ gridTemplateColumns: "auto 1fr auto" }}
                >
                  <div><div className="logo-box">{job.logo}</div></div>
                  <div>
                    <h3 style={{ fontSize: "16px" }}>{job.title}</h3>
                    <p>
                      <strong>{job.company}</strong> &middot; {job.location} &middot; {job.type}
                    </p>
                    <p className="description">{job.description}</p>
                    <div className="tags">
                      {(job.tags || []).map((t, i) => (
                        <span key={i} className="tag">{t}</span>
                      ))}
                    </div>
                  </div>
                  <div className="card-footer">
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => startEdit(job)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      title="Delete listing"
                      onClick={() => deleteEmployerJob(job.id)}
                    >
                      <i className="fa-solid fa-trash"></i>
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </>
    );
  }

  // ── Login Form (login.html) ──────────────────────────────────
  function LoginForm() {
    const { loginUser, showToast } = useJobPortal();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
      e.preventDefault();
      if (!email.trim() || !password) {
        showToast("Please enter both email and password.", true);
        return;
      }
      setSubmitting(true);
      try {
        const activeSession = await loginUser({ email, password, remember });
        setTimeout(() => {
          window.location.href =
            activeSession.role === "Employer" ? "employer.html" : "profile.html";
        }, 450);
      } catch (err) {
        showToast(err.message || "Sign-in failed.", true);
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <form className="form-grid" onSubmit={handleSubmit}>
        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>
        <div>
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </div>
        <div className="form-check">
          <label>
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />{" "}
            Remember me
          </label>
          <a
            href="#forgot"
            onClick={(e) => {
              e.preventDefault();
              showToast("Password reset requires a backend email service.");
            }}
          >
            Forgot password?
          </a>
        </div>
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign In"}{" "}
          <i className="fa-solid fa-arrow-right"></i>
        </button>
      </form>
    );
  }

  // ── Register Form (register.html) ────────────────────────────
  function RegisterForm() {
    const { registerUser, showToast } = useJobPortal();
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [role, setRole] = useState("");
    const [accepted, setAccepted] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
      e.preventDefault();
      if (!name.trim() || !email.trim()) {
        showToast("Please complete your name and email.", true);
        return;
      }
      if (password.length < 8) {
        showToast("Use a password with at least 8 characters.", true);
        return;
      }
      if (password !== confirmPassword) {
        showToast("Passwords do not match.", true);
        return;
      }
      if (!role) {
        showToast("Please select a role.", true);
        return;
      }
      if (!accepted) {
        showToast("Please accept the Terms and Privacy Policy.", true);
        return;
      }

      setSubmitting(true);
      try {
        const activeSession = await registerUser({ name, phone, email, password, role });
        setTimeout(() => {
          window.location.href =
            activeSession.role === "Employer" ? "employer.html" : "profile.html";
        }, 450);
      } catch (err) {
        showToast(err.message || "Could not create account.", true);
      } finally {
        setSubmitting(false);
      }
    };

    return (
      <form className="form-grid" onSubmit={handleSubmit}>
        <div className="two-col">
          <div>
            <label>Full name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              required
            />
          </div>
          <div>
            <label>Phone number</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 000 0000"
            />
          </div>
        </div>
        <div>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />
        </div>
        <div>
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            required
          />
        </div>
        <div>
          <label>Confirm password</label>
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repeat your password"
            required
          />
        </div>
        <div>
          <label>I am a</label>
          <select value={role} onChange={(e) => setRole(e.target.value)} required>
            <option value="">Select a role</option>
            <option value="Job Seeker">Job Seeker</option>
            <option value="Employer">Employer</option>
          </select>
        </div>
        <label className="check-row" style={{ cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />{" "}
          I accept the Terms and Privacy Policy
        </label>
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Creating account..." : "Create Account"}{" "}
          <i className="fa-solid fa-arrow-right"></i>
        </button>
      </form>
    );
  }

  // ── Contact Form (contact.html) ──────────────────────────────
  function ContactForm() {
    const { session, messages, sendMessage, showToast } = useJobPortal();
    const [name, setName] = useState(session?.name || "");
    const [email, setEmail] = useState(session?.email || "");
    const [subject, setSubject] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = (e) => {
      e.preventDefault();
      if (!name.trim() || !email.trim() || !subject.trim() || !message.trim()) {
        showToast("Please complete all fields.", true);
        return;
      }
      sendMessage({ name, email, subject, message });
      setSubject("");
      setMessage("");
    };

    return (
      <>
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="two-col">
            <div>
              <label>Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                required
              />
            </div>
            <div>
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
          </div>
          <div>
            <label>Subject</label>
            <input
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="How can we help?"
              required
            />
          </div>
          <div>
            <label>Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us a little more..."
              required
            ></textarea>
          </div>
          <button className="btn btn-primary" type="submit">
            Send Message <i className="fa-solid fa-arrow-right"></i>
          </button>
        </form>

        {messages.length > 0 && (
          <div className="detail-section" style={{ marginTop: "24px" }}>
            <h3>Sent messages ({messages.length})</h3>
            {messages.slice(0, 3).map((msg) => (
              <div key={msg.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
                <strong>{msg.subject}</strong>
                <p className="description" style={{ margin: "4px 0 0" }}>
                  {msg.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </>
    );
  }

  // ── AppShell: Mounts all active page portals inside ONE Provider ──
  function AppShell({ targets }) {
    return (
      <>
        <ToastBanner />
        {targets.navActions &&
          ReactDOM.createPortal(<NavActionsBar />, targets.navActions)}
        {targets.heroSearch &&
          ReactDOM.createPortal(<SearchBar />, targets.heroSearch)}
        {targets.featuredJobs &&
          ReactDOM.createPortal(<FeaturedJobsSection />, targets.featuredJobs)}
        {targets.newsletter &&
          ReactDOM.createPortal(<NewsletterForm />, targets.newsletter)}
        {targets.jobsExplorer &&
          ReactDOM.createPortal(<JobsExplorer />, targets.jobsExplorer)}
        {targets.profileDashboard &&
          ReactDOM.createPortal(<ProfileDashboard />, targets.profileDashboard)}
        {targets.employerDashboard &&
          ReactDOM.createPortal(<EmployerDashboard />, targets.employerDashboard)}
        {targets.loginForm &&
          ReactDOM.createPortal(<LoginForm />, targets.loginForm)}
        {targets.registerForm &&
          ReactDOM.createPortal(<RegisterForm />, targets.registerForm)}
        {targets.contactForm &&
          ReactDOM.createPortal(<ContactForm />, targets.contactForm)}
      </>
    );
  }

  function mountCareerConnectReact() {
    if (window.__ccReactMounted) return;
    window.__ccReactMounted = true;

    const targetIds = {
      navActions: "react-nav-actions",
      heroSearch: "react-hero-search",
      featuredJobs: "react-featured-jobs",
      newsletter: "react-newsletter",
      jobsExplorer: "react-jobs-explorer",
      profileDashboard: "react-profile-dashboard",
      employerDashboard: "react-employer-dashboard",
      loginForm: "react-login-form",
      registerForm: "react-register-form",
      contactForm: "react-contact-form",
    };

    const targets = {};
    Object.keys(targetIds).forEach((key) => {
      const el = document.getElementById(targetIds[key]);
      if (el) {
        el.innerHTML = "";
        targets[key] = el;
      }
    });

    let rootHost = document.getElementById("cc-react-root");
    if (!rootHost) {
      rootHost = document.createElement("div");
      rootHost.id = "cc-react-root";
      document.body.appendChild(rootHost);
    }

    const root = ReactDOM.createRoot(rootHost);
    root.render(
      <JobPortalProvider>
        <AppShell targets={targets} />
      </JobPortalProvider>
    );
  }

  window.CareerConnectComponents = {
    ToastBanner,
    NotificationBadge,
    NavActionsBar,
    JobCard,
    FeaturedJobsSection,
    SearchBar,
    NewsletterForm,
    QuickApplyModal,
    JobsExplorer,
    ProfileDashboard,
    EmployerDashboard,
    LoginForm,
    RegisterForm,
    ContactForm,
    mountCareerConnectReact,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountCareerConnectReact, { once: true });
  } else {
    mountCareerConnectReact();
  }
})();

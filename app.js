"use strict";

const SKILLS = [
  "JavaScript", "TypeScript", "Python", "Java", "C++", "C#", ".NET", "SQL",
  "HTML", "CSS", "React", "Angular", "Vue", "Node.js", "Express", "Django",
  "Flask", "FastAPI", "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Git",
  "Linux", "Machine learning", "Data analysis", "Data visualization",
  "Power BI", "Tableau", "Excel", "Pandas", "NumPy", "TensorFlow", "PyTorch",
  "REST API", "GraphQL", "PostgreSQL", "MySQL", "MongoDB", "Redis",
  "Project management", "Agile", "Scrum", "Communication", "Leadership",
  "Salesforce", "Figma", "UX research", "Financial modeling", "Accounting",
  "Marketing", "SEO", "Recruiting", "Customer service"
];

const CERTIFICATIONS = [
  "Certified ScrumMaster", "Google Analytics", "CompTIA Security+",
  "AWS Certified", "Azure certification", "PMP", "CPA", "CFA", "SHRM-CP",
  "SHRM-SCP", "PHR", "SPHR", "CISSP", "CCNA", "Six Sigma"
];

const EDUCATION_LEVELS = {
  "high-school": 1,
  associate: 2,
  bachelor: 3,
  master: 4,
  doctorate: 5
};

const EDUCATION_LABELS = {
  "high-school": "High school",
  associate: "Associate",
  bachelor: "Bachelor's",
  master: "Master's",
  doctorate: "Doctorate"
};

const IMPACT_VERBS = /\b(?:improved|increased|reduced|saved|grew|achieved|generated|cut|launched|delivered|exceeded|boosted|decreased|raised|lowered|expanded|accelerated|optimized)\b/i;
const PERSONAL_LABELS = /\b(?:age|date of birth|birth date|dob|gender|sex|marital status|religion|nationality|home address|address|photo|headshot|profile picture)\s*(?::|-|\b)/i;
const ACTION_VERBS = /\b(?:build|built|create|created|develop|developed|design|designed|implement|implemented|analyze|analyzed|manage|managed|lead|led|deliver|delivered|maintain|maintained|improve|improved|launch|launched|optimize|optimized|reduce|reduced|increase|increased|automate|automated|deploy|deployed|support|supported|engineer|engineered|devise|devised|establish|established|produce|produced|coordinate|coordinated|execute|executed|use|used|using)\b/i;

const candidates = [];
let screened = false;
let rankedCandidates = [];

const elements = {
  jobTitle: document.getElementById("job-title"),
  jobPosting: document.getElementById("job-posting"),
  hrEmail: document.getElementById("hr-email"),
  requiredSkills: document.getElementById("required-skills"),
  preferredSkills: document.getElementById("preferred-skills"),
  minimumYears: document.getElementById("minimum-years"),
  education: document.getElementById("education-requirement"),
  requiredCertifications: document.getElementById("required-certifications"),
  candidateName: document.getElementById("candidate-name"),
  resumeText: document.getElementById("resume-text"),
  resumeFiles: document.getElementById("resume-files"),
  candidateCount: document.getElementById("candidate-count"),
  resultsBody: document.getElementById("results-body"),
  candidateDetails: document.getElementById("candidate-details"),
  totalCandidates: document.getElementById("total-candidates"),
  strongFits: document.getElementById("qualified-candidates"),
  screenButton: document.getElementById("screen-candidates"),
  copyButton: document.getElementById("copy-shortlist"),
  emailButton: document.getElementById("email-shortlist"),
  emailPreview: document.getElementById("email-preview"),
  emailSubject: document.getElementById("email-subject"),
  emailBody: document.getElementById("email-body"),
  liveMessage: document.getElementById("live-message")
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function normalized(value) {
  return value.trim().toLocaleLowerCase();
}

function splitItems(value) {
  const seen = new Set();
  return value.split(/[,\n;]+/).map((item) => item.trim()).filter((item) => {
    const key = normalized(item);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function containsPhrase(text, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}($|[^a-z0-9])`, "i").test(text);
}

function extractSkills(text) {
  return SKILLS.filter((skill) => containsPhrase(text, skill));
}

function hasSkillEvidence(resume, skill) {
  const explicitSkillSection = /\b(?:skills|technical skills|core competencies|proficiencies|expertise|technologies)\s*[:\-]/i;
  const statements = splitResumeIntoStatements(resume);
  const lines = resume.split(/\r?\n/);
  let inSkillSection = false;
  const skillSectionEvidence = lines.some((line) => {
    if (/^\s*(?:skills|technical skills|core competencies|proficiencies|expertise|technologies)\s*:?\s*$/i.test(line)) {
      inSkillSection = true;
      return false;
    }
    if (!line.trim() || /^\s*(?:experience|employment|education|certifications?|projects?)\s*:?\s*$/i.test(line)) {
      inSkillSection = false;
      return false;
    }
    return inSkillSection && containsPhrase(line, skill);
  });
  if (skillSectionEvidence) return true;
  return statements.some((statement) =>
    containsPhrase(statement, skill)
    && (ACTION_VERBS.test(statement)
      || explicitSkillSection.test(statement)
      || /\b(?:proficient|skilled|experienced|experience with|expert in|knowledge of|familiar with|using)\b/i.test(statement))
  );
}

function extractPostingSkills(posting) {
  const preferred = [];
  const required = [];
  const chunks = posting.split(/[\r\n.!?;]+/);
  for (const skill of extractSkills(posting)) {
    const skillChunk = chunks.find((chunk) => containsPhrase(chunk, skill)) || "";
    const target = /\b(?:preferred|nice to have|bonus|desirable|a plus|ideally)\b/i.test(skillChunk)
      ? preferred
      : required;
    target.push(skill);
  }
  return { required, preferred };
}

function stripPersonalDetails(resume) {
  const streetAddress = /^\s*\d{1,6}\s+[\w.'-]+(?:\s+[\w.'-]+){0,5}\s+(?:street|st|road|rd|avenue|ave|boulevard|blvd|lane|ln|drive|dr|court|ct|way|place|pl)\b.*$/i;
  return resume.split(/\r?\n/)
    .filter((line) => !PERSONAL_LABELS.test(line) && !streetAddress.test(line))
    .join("\n")
    .replace(/\b\d{1,3}\s*[- ]?year[- ]old\b/gi, " ")
    .replace(/\b\d{1,3}\s+years?\s+old\b/gi, " ")
    .replace(/\b\d{1,3}\s*y\/o\b/gi, " ")
    .replace(/\b(?:she|he|they)\/(?:her|him|them)\b/gi, " ")
    .replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, " ")
    .replace(/\b(?:\+?\d{1,3}[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/g, " ");
}

function extractYears(text) {
  const matches = [...text.matchAll(/(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)(?:\s+of\s+(?:relevant\s+)?experience)?/gi)];
  if (matches.length === 0) return null;
  return Math.max(...matches.map((match) => Number(match[1])));
}

function extractEducation(text) {
  const inProgress = /\b(?:pursuing|working toward|currently enrolled|candidate for|in progress|expected|anticipated|studying for)\b/i;
  const patterns = [
    ["doctorate", /\b(?:ph\.?\s*d\.?|doctorate|doctoral degree)\b/i],
    ["master", /\b(?:master'?s|m\.?\s*s\.?|m\.?\s*b\.?\s*a\.?|master of)\b/i],
    ["bachelor", /\b(?:bachelor'?s|b\.?\s*s\.?|b\.?\s*a\.?|b\.?\s*sc\.?|bachelor of)\b/i],
    ["associate", /\b(?:associate'?s degree|associate degree)\b/i],
    ["high-school", /\b(?:high school diploma|secondary school diploma|ged)\b/i]
  ];
  for (const [level, pattern] of patterns) {
    if (splitResumeIntoStatements(text).some((statement) =>
      pattern.test(statement) && !inProgress.test(statement)
    )) return level;
  }
  return null;
}

function extractCertifications(text) {
  const inProgress = /\b(?:pursuing|working toward|candidate|in progress|expected|anticipated|studying for|preparing for|coursework)\b/i;
  const statements = splitResumeIntoStatements(text);
  return CERTIFICATIONS.filter((certification) => statements.some((statement) =>
    containsPhrase(statement, certification) && !inProgress.test(statement)
  ));
}

function splitResumeIntoStatements(text) {
  return text.split(/\r?\n/).flatMap((line) => line.match(/[^.!?]+[.!?]?/g) || [])
    .map((statement) => statement.trim()).filter(Boolean);
}

function extractAchievements(text) {
  const metric = /(?:[$€£]\s?\d[\d,.]*|\b\d[\d,.]*\s*(?:%|percent|x\b|hours?\b|days?\b|weeks?\b|months?\b|users?\b|customers?\b|clients?\b|employees?\b|projects?\b|million\b|billion\b))/i;
  return splitResumeIntoStatements(text)
    .filter((statement) => IMPACT_VERBS.test(statement) && metric.test(statement))
    .map((statement) => statement.replace(/[.!?]+$/, ""))
    .slice(0, 3);
}

function extractDepthEvidence(text, relevantSkills) {
  if (!relevantSkills.length) return [];
  return splitResumeIntoStatements(text).filter((statement) =>
    ACTION_VERBS.test(statement) && relevantSkills.some((skill) => containsPhrase(statement, skill))
  ).slice(0, 3);
}

function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function getCriteria() {
  const requiredSkills = splitItems(elements.requiredSkills.value);
  const preferredSkills = splitItems(elements.preferredSkills.value);
  const parsedMinimumYears = elements.minimumYears.value === "" ? null : Number(elements.minimumYears.value);
  const minimumYears = parsedMinimumYears !== null && Number.isFinite(parsedMinimumYears)
    && parsedMinimumYears >= 0 && parsedMinimumYears <= 60
    ? parsedMinimumYears
    : null;
  const education = elements.education.value || null;
  const certifications = splitItems(elements.requiredCertifications.value);
  const hasRequirement = requiredSkills.length > 0 || preferredSkills.length > 0
    || minimumYears !== null || Boolean(education) || certifications.length > 0;
  const weights = {
    required: requiredSkills.length ? 40 : 0,
    experience: minimumYears !== null && Number.isFinite(minimumYears) ? 30 : 0,
    education: education || certifications.length ? 15 : 0,
    preferred: preferredSkills.length ? 10 : 0,
    impact: hasRequirement ? 5 : 0
  };
  return {
    requiredSkills,
    preferredSkills,
    minimumYears,
    education,
    certifications,
    weights,
    totalWeight: Object.values(weights).reduce((sum, weight) => sum + weight, 0)
  };
}

function getTier(score) {
  if (score >= 80) return { name: "Strong Fit", className: "strong-fit" };
  if (score >= 60) return { name: "Partial Fit", className: "partial-fit" };
  return { name: "Low Fit", className: "low-fit" };
}

function formatYears(years) {
  return `${years} year${years === 1 ? "" : "s"}`;
}

function scoreCandidate(candidate, criteria) {
  const resume = candidate.resume;
  const matchedRequired = criteria.requiredSkills.filter((skill) => hasSkillEvidence(resume, skill));
  const matchedPreferred = criteria.preferredSkills.filter((skill) => hasSkillEvidence(resume, skill));
  const missingSkills = criteria.requiredSkills.filter((skill) => !matchedRequired.includes(skill));
  const experienceYears = extractYears(resume);
  const education = extractEducation(resume);
  const certifications = extractCertifications(resume);
  const matchedCertifications = criteria.certifications.filter((certification) =>
    certifications.some((found) => containsPhrase(found, certification) || containsPhrase(certification, found))
  );
  const achievements = extractAchievements(resume);
  const depthEvidence = extractDepthEvidence(resume, matchedRequired);
  const depthSkills = matchedRequired.filter((skill) => depthEvidence.some((statement) => containsPhrase(statement, skill)));
  const missingRequirements = [];
  let weightedPoints = 0;

  if (criteria.weights.required) {
    weightedPoints += 40 * matchedRequired.length / criteria.requiredSkills.length;
    missingSkills.forEach((skill) => missingRequirements.push(`Required skill: ${skill}`));
  }

  if (criteria.weights.experience) {
    const yearsRatio = experienceYears === null
      ? 0
      : criteria.minimumYears === 0
        ? 1
        : Math.min(experienceYears / criteria.minimumYears, 1);
    const yearsPoints = criteria.requiredSkills.length ? 20 : 30;
    let experiencePoints = yearsPoints * yearsRatio;
    if (criteria.requiredSkills.length) {
      experiencePoints += 10 * depthSkills.length / criteria.requiredSkills.length;
    }
    weightedPoints += Math.min(experiencePoints, 30);
    if (experienceYears === null || experienceYears < criteria.minimumYears) {
      missingRequirements.push(experienceYears === null
        ? `Relevant experience: ${criteria.minimumYears}+ years not stated`
        : `Relevant experience: ${experienceYears} of ${criteria.minimumYears} years stated`);
    }
  }

  const educationCriteriaCount = Number(Boolean(criteria.education)) + Number(criteria.certifications.length > 0);
  if (educationCriteriaCount) {
    if (criteria.education) {
      const meetsEducation = education !== null
        && EDUCATION_LEVELS[education] >= EDUCATION_LEVELS[criteria.education];
      if (meetsEducation) {
        weightedPoints += criteria.weights.education / educationCriteriaCount;
      } else {
        missingRequirements.push(education
          ? `Education: ${EDUCATION_LABELS[education]} below requirement`
          : `Education: ${EDUCATION_LABELS[criteria.education]} not stated`);
      }
    }
    if (criteria.certifications.length) {
      weightedPoints += criteria.weights.education * matchedCertifications.length
        / criteria.certifications.length / educationCriteriaCount;
      criteria.certifications.filter((certification) => !matchedCertifications.includes(certification))
        .forEach((certification) => missingRequirements.push(`Certification: ${certification}`));
    }
  }

  if (criteria.weights.preferred) {
    weightedPoints += 10 * matchedPreferred.length / criteria.preferredSkills.length;
  }
  weightedPoints += 5 * Math.min(achievements.length / 3, 1);

  const score = criteria.totalWeight
    ? Math.round(weightedPoints / criteria.totalWeight * 100)
    : 0;
  const tier = getTier(score);
  const educationLabel = education ? EDUCATION_LABELS[education] : "Not stated";
  const achievementText = achievements.length
    ? achievements.map((achievement) => `“${achievement}”`).join("; ")
    : "No quantified achievement detected";

  const skillSentence = criteria.requiredSkills.length
    ? `Matched ${matchedRequired.length} of ${criteria.requiredSkills.length} required skills${matchedRequired.length ? ` (${matchedRequired.join(", ")})` : ""}${missingSkills.length ? `; missing ${missingSkills.join(", ")}` : "; no required skills missing"}`
    : "No required skills were specified";
  const experienceSentence = criteria.minimumYears !== null
    ? (experienceYears === null
      ? `The resume does not state a total experience duration against the ${criteria.minimumYears}-year requirement`
      : `The resume states ${formatYears(experienceYears)} of experience against the ${criteria.minimumYears}-year requirement`)
    : "No minimum experience duration was specified";
  const educationSentence = criteria.education
    ? (education && EDUCATION_LEVELS[education] >= EDUCATION_LEVELS[criteria.education]
      ? `${educationLabel} education meets the ${EDUCATION_LABELS[criteria.education]} minimum`
      : `${educationLabel} education does not demonstrate the ${EDUCATION_LABELS[criteria.education]} minimum`)
    : "No education minimum was specified";
  const certificationSentence = criteria.certifications.length
    ? `${matchedCertifications.length} of ${criteria.certifications.length} required certifications are evidenced`
    : "No certification requirement was specified";
  const justification = `${skillSentence}. ${experienceSentence}; ${educationSentence}; ${certificationSentence}.`;

  return {
    ...candidate,
    score,
    tier,
    matchedRequired,
    matchedPreferred,
    missingSkills,
    missingRequirements,
    experienceYears,
    education,
    educationLabel,
    certifications,
    matchedCertifications,
    achievements,
    achievementText,
    depthEvidence,
    depthSkills,
    justification
  };
}

function getMissingInputs() {
  const missing = [];
  if (!elements.jobTitle.value.trim()) missing.push("job title");
  if (!elements.jobPosting.value.trim()) missing.push("job posting");
  if (!candidates.length) missing.push("at least one candidate resume");
  if (!validEmail(elements.hrEmail.value)) missing.push("a valid HR recipient email");
  if (elements.minimumYears.value !== "" && getCriteria().minimumYears === null) {
    missing.push("a minimum experience value from 0 to 60 years");
  }
  if (!getCriteria().totalWeight) missing.push("at least one scoring requirement");
  return missing;
}

function markUnscreened() {
  screened = false;
  rankedCandidates = [];
  renderResults();
}

function renderResults() {
  const criteria = getCriteria();
  elements.candidateCount.textContent = candidates.length === 0
    ? "No candidates added yet"
    : `${candidates.length} candidate${candidates.length === 1 ? "" : "s"} added`;
  elements.totalCandidates.textContent = screened ? String(candidates.length) : "0";
  elements.strongFits.textContent = screened
    ? String(rankedCandidates.filter((candidate) => candidate.score >= 80).length)
    : "0";
  elements.copyButton.disabled = !screened;
  elements.emailButton.disabled = !screened;
  elements.candidateDetails.innerHTML = "";

  if (!screened) {
    const message = candidates.length
      ? "Complete the required inputs and select Screen candidates to generate the report."
      : "Provide a job title, posting, HR email, and at least one resume, then screen candidates.";
    elements.resultsBody.innerHTML = `<tr class="empty-row"><td colspan="7"><span class="empty-icon" aria-hidden="true">⌕</span><strong>Your ranked report will appear here</strong><span>${escapeHtml(message)}</span></td></tr>`;
    return;
  }

  elements.resultsBody.innerHTML = rankedCandidates.map((candidate, index) => {
    const scoreClass = candidate.score >= 80 ? "high" : candidate.score < 60 ? "low" : "";
    const matchedSkills = [
      ...candidate.matchedRequired,
      ...candidate.matchedPreferred.map((skill) => `${skill} (preferred)`)
    ];
    const matched = matchedSkills.length
      ? matchedSkills.map((item) => `<span class="evidence-tag">${escapeHtml(item)}</span>`).join("")
      : '<span class="missing-list clear">None found</span>';
    const missing = candidate.missingSkills.length
      ? candidate.missingSkills.map((item) => `<span class="missing-skill-tag">${escapeHtml(item)}</span>`).join("")
      : '<span class="missing-list clear">None</span>';
    return `<tr>
      <td>${String(index + 1).padStart(2, "0")}</td>
      <td class="candidate-cell">${escapeHtml(candidate.name)}</td>
      <td class="score-cell"><div class="score-value">${candidate.score}<span class="score-track"><span class="score-fill ${scoreClass}" style="display:block;width:${candidate.score}%"></span></span></div><span class="score-denominator">/100</span></td>
      <td><span class="tier-badge ${candidate.tier.className}">${candidate.tier.name}</span></td>
      <td><div class="evidence-list">${matched}</div></td>
      <td><div class="evidence-list">${missing}</div></td>
      <td><button class="remove-candidate" type="button" data-remove="${escapeHtml(candidate.id)}" aria-label="Remove ${escapeHtml(candidate.name)}">×</button></td>
    </tr>`;
  }).join("");

  elements.candidateDetails.innerHTML = rankedCandidates.map((candidate, index) => {
    const educationCertifications = [
      candidate.educationLabel,
      ...candidate.certifications
    ].filter((value) => value !== "Not stated");
    const achievements = candidate.achievements.length
      ? `<ul>${candidate.achievements.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
      : "<span>None detected</span>";
    const depth = candidate.depthEvidence.length
      ? candidate.depthEvidence.map(escapeHtml).join("<br>")
      : "No action-and-skill evidence found in the same resume statement";
    return `<article class="candidate-detail-card">
      <div class="detail-card-heading"><div><span class="detail-rank">#${index + 1}</span><h3>${escapeHtml(candidate.name)}</h3><span class="tier-badge ${candidate.tier.className}">${candidate.tier.name}</span></div><span class="detail-score">${candidate.score}<small>/100</small></span></div>
      <p class="justification">${escapeHtml(candidate.justification)}</p>
      <div class="detail-facts">
        <div><span class="detail-label">RELEVANT EXPERIENCE (STATED)</span><span>${candidate.experienceYears === null ? "Not stated" : `${candidate.experienceYears} year${candidate.experienceYears === 1 ? "" : "s"}`}</span><small>Verify duration and role relevance in the source resume.</small></div>
        <div><span class="detail-label">EDUCATION & CERTIFICATIONS</span><span>${educationCertifications.length ? escapeHtml(educationCertifications.join(", ")) : "Not stated"}</span></div>
        <div><span class="detail-label">ROLE-ALIGNED EXPERIENCE EVIDENCE</span><span>${depth}</span></div>
        <div><span class="detail-label">MEASURABLE ACHIEVEMENTS</span>${achievements}</div>
        <div class="detail-missing"><span class="detail-label">OTHER MISSING REQUIREMENTS</span><span>${candidate.missingRequirements.length ? escapeHtml(candidate.missingRequirements.join("; ")) : "None identified"}</span></div>
      </div>
    </article>`;
  }).join("");
}

function announce(message) {
  elements.liveMessage.textContent = message;
}

function buildEmailDraft() {
  const jobTitle = elements.jobTitle.value.trim();
  const date = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  const strongFits = rankedCandidates.filter((candidate) => candidate.score >= 80);
  const topCandidate = rankedCandidates[0];
  const overview = `Screened ${rankedCandidates.length} candidate${rankedCandidates.length === 1 ? "" : "s"} for ${jobTitle}. `
    + (topCandidate
      ? `Top-ranked candidate: ${topCandidate.name} (${topCandidate.score}/100, ${topCandidate.tier.name}). `
      : "No candidates were ranked. ")
    + `${strongFits.length} Strong Fit${strongFits.length === 1 ? "" : "s"} identified.`;
  const tableHeader = [
    "Rank | Candidate | Score (/100) | Tier | Matched Skills | Missing Skills",
    "-----|-----------|--------------|------|----------------|---------------"
  ];
  const tableRows = rankedCandidates.map((candidate, index) =>
    `${index + 1} | ${candidate.name} | ${candidate.score}/100 | ${candidate.tier.name} | ${[...candidate.matchedRequired, ...candidate.matchedPreferred.map((skill) => `${skill} (preferred)`)].join(", ") || "None"} | ${candidate.missingSkills.join(", ") || "None"}`
  );
  const justifications = rankedCandidates.flatMap((candidate, index) => [
    `${index + 1}. ${candidate.name} — ${candidate.score}/100, ${candidate.tier.name}`,
    `   ${candidate.justification}`,
    `   Education/certifications: ${[candidate.educationLabel, ...candidate.certifications].filter((value) => value !== "Not stated").join(", ") || "Not stated"}. Stated experience: ${candidate.experienceYears === null ? "Not stated" : formatYears(candidate.experienceYears)}.`,
    `   Measurable achievements: ${candidate.achievements.join("; ") || "None detected"}.`
  ]);
  return {
    subject: `Ranked Resume Screening Report – ${jobTitle} (${date})`,
    body: [
      "Hello HR team,",
      "",
      `Resume screening report: ${jobTitle}`,
      `Date: ${date}`,
      "",
      "EXECUTIVE OVERVIEW",
      overview,
      "",
      "RANKED SUMMARY",
      ...tableHeader,
      ...tableRows,
      "",
      "CANDIDATE JUSTIFICATIONS & EVIDENCE",
      ...justifications,
      "",
      "This report is a recommender aid, not a hiring decision. Please review the original resumes and make all final hiring decisions. Scores are based only on stated, job-related evidence; personal details are excluded.",
      "",
      "Regards,",
      "Resume Screening Workspace"
    ].join("\n")
  };
}

function addCandidate(name, resume) {
  const sanitizedResume = stripPersonalDetails(resume);
  if (!sanitizedResume.trim()) {
    announce("No resume text remained after removing personal details. Check the file or paste job-related resume content.");
    elements.resumeText.focus();
    return false;
  }
  const candidateName = name.replace(/[\r\n\t]+/g, " ").trim() || `Candidate ${String(candidates.length + 1).padStart(2, "0")}`;
  candidates.push({
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    name: candidateName,
    resume: sanitizedResume
  });
  markUnscreened();
  return true;
}

document.getElementById("add-candidate").addEventListener("click", () => {
  if (addCandidate(elements.candidateName.value, elements.resumeText.value)) {
    elements.candidateName.value = "";
    elements.resumeText.value = "";
    elements.candidateName.focus();
    announce("Candidate added. Personal details were removed from the resume text.");
  } else if (!elements.resumeText.value.trim()) {
    announce("Please provide the candidate's resume text before adding them.");
    elements.resumeText.focus();
  }
});

document.getElementById("extract-criteria").addEventListener("click", () => {
  const posting = elements.jobPosting.value.trim();
  if (!posting) {
    announce("Please provide the job posting before extracting criteria.");
    elements.jobPosting.focus();
    return;
  }
  const skills = extractPostingSkills(posting);
  const existingRequired = splitItems(elements.requiredSkills.value);
  const existingPreferred = splitItems(elements.preferredSkills.value);
  const requiredSet = new Set(existingRequired.map(normalized));
  const preferredSet = new Set(existingPreferred.map(normalized));
  elements.requiredSkills.value = [...existingRequired, ...skills.required.filter((skill) => !requiredSet.has(normalized(skill)))].join(", ");
  elements.preferredSkills.value = [...existingPreferred, ...skills.preferred.filter((skill) => !preferredSet.has(normalized(skill)))].join(", ");
  const yearsMatch = posting.match(/(\d+(?:\.\d+)?)\s*\+?\s*(?:years?|yrs?)/i);
  const education = extractEducation(posting);
  if (!elements.minimumYears.value && yearsMatch) elements.minimumYears.value = yearsMatch[1];
  if (!elements.education.value && education) elements.education.value = education;
  const certifications = extractCertifications(posting);
  const existingCertifications = splitItems(elements.requiredCertifications.value);
  const existingCertificationSet = new Set(existingCertifications.map(normalized));
  elements.requiredCertifications.value = [
    ...existingCertifications,
    ...certifications.filter((certification) => !existingCertificationSet.has(normalized(certification)))
  ].join(", ");
  markUnscreened();
  announce(`Suggested ${skills.required.length + skills.preferred.length} skills, ${yearsMatch ? "an experience requirement" : "no experience requirement"}, and ${education || certifications.length ? "education or certification criteria" : "no education criteria"} from the job posting. Review all suggestions.`);
});

elements.resumeFiles.addEventListener("change", async (event) => {
  const files = [...event.target.files];
  let added = 0;
  for (const file of files) {
    try {
      const text = await file.text();
      if (addCandidate(file.name.replace(/\.(txt|md)$/i, ""), text)) added++;
    } catch (error) {
      console.error(`Could not read ${file.name}`, error);
      announce(`Could not read ${file.name}. Check that it is a plain-text file.`);
    }
  }
  event.target.value = "";
  if (added) announce(`${added} resume${added === 1 ? "" : "s"} added locally; personal details were stripped.`);
});

elements.resultsBody.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove]");
  if (!button) return;
  const index = candidates.findIndex((candidate) => candidate.id === button.dataset.remove);
  if (index !== -1) {
    const [removed] = candidates.splice(index, 1);
    markUnscreened();
    announce(`${removed.name} removed. Screen the remaining candidates again to refresh the report.`);
  }
});

elements.screenButton.addEventListener("click", () => {
  const missing = getMissingInputs();
  if (missing.length) {
    announce(`Before screening, please provide ${missing.join(", ")}.`);
    if (!elements.jobTitle.value.trim()) elements.jobTitle.focus();
    else if (!elements.jobPosting.value.trim()) elements.jobPosting.focus();
    else if (!validEmail(elements.hrEmail.value)) elements.hrEmail.focus();
    else if (!candidates.length) elements.candidateName.focus();
    return;
  }
  const criteria = getCriteria();
  rankedCandidates = candidates.map((candidate, inputOrder) => ({
    ...scoreCandidate(candidate, criteria),
    inputOrder
  })).sort((a, b) => b.score - a.score || a.inputOrder - b.inputOrder);
  screened = true;
  renderResults();
  announce(`Screened ${rankedCandidates.length} candidate${rankedCandidates.length === 1 ? "" : "s"}. Ranked report is ready for human review.`);
});

elements.copyButton.addEventListener("click", async () => {
  const draft = buildEmailDraft();
  const fullText = `To: ${elements.hrEmail.value.trim()}\nSubject: ${draft.subject}\n\n${draft.body}`;
  try {
    await navigator.clipboard.writeText(fullText);
    announce("Complete ranked email report copied to clipboard.");
  } catch (error) {
    console.error("Could not copy the report", error);
    announce("Clipboard access was blocked. Use Email report to review and copy the complete draft.");
  }
});

elements.emailButton.addEventListener("click", () => {
  const draft = buildEmailDraft();
  document.getElementById("email-to").value = elements.hrEmail.value.trim();
  elements.emailSubject.value = draft.subject;
  elements.emailBody.value = draft.body;
  elements.emailPreview.showModal();
});

document.getElementById("copy-email-draft").addEventListener("click", async () => {
  const completeDraft = `To: ${elements.hrEmail.value.trim()}\nSubject: ${elements.emailSubject.value}\n\n${elements.emailBody.value}`;
  try {
    await navigator.clipboard.writeText(completeDraft);
    announce("Complete email draft copied. It has not been sent.");
  } catch (error) {
    console.error("Could not copy the email draft", error);
    elements.emailBody.focus();
    elements.emailBody.select();
    announce("Clipboard access was blocked. The email body is selected for manual copying.");
  }
});

document.getElementById("open-email-app").addEventListener("click", () => {
  const recipient = elements.hrEmail.value.trim();
  const subject = encodeURIComponent(elements.emailSubject.value);
  const body = encodeURIComponent(elements.emailBody.value);
  const mailto = `mailto:${encodeURIComponent(recipient)}?subject=${subject}&body=${body}`;
  if (mailto.length > 7000) {
    announce("The full report is too long for a mailto draft. Copy the complete draft and paste it into your email app.");
    elements.emailBody.focus();
    elements.emailBody.select();
    return;
  }
  window.location.href = mailto;
  announce("Requested your default email app. Review the draft before sending; if no app opens, copy the complete draft.");
});

document.getElementById("load-example").addEventListener("click", () => {
  elements.jobTitle.value = "Product Data Analyst";
  elements.hrEmail.value = "hr@example.com";
  elements.jobPosting.value = "Product Data Analyst. Required: SQL, Python, and data analysis. 3+ years of experience. Bachelor's degree required. Tableau experience is preferred.";
  elements.requiredSkills.value = "SQL, Python, Data analysis";
  elements.preferredSkills.value = "Tableau";
  elements.minimumYears.value = "3";
  elements.education.value = "bachelor";
  elements.requiredCertifications.value = "";
  candidates.splice(0, candidates.length,
    {
      id: "sample-1",
      name: "Candidate 01",
      resume: "Data analyst with 5 years of experience using SQL, Python, and data analysis to build reporting pipelines.\nBachelor's degree in Statistics. Created Tableau dashboards for product teams.\nImproved reporting speed by 35%."
    },
    {
      id: "sample-2",
      name: "Candidate 02",
      resume: "Business analyst with 3 years of experience. Skilled in SQL and Tableau reporting. Master's degree in Business Analytics.\nPartnered with stakeholders on data analysis and reduced manual reporting by 20%."
    },
    {
      id: "sample-3",
      name: "Candidate 03",
      resume: "Junior reporting analyst. 1 year of experience with Python and Excel. Associate degree in Information Systems.\nBuilt weekly reports and assisted with data analysis."
    }
  );
  markUnscreened();
  announce("Synthetic example loaded. Select Screen candidates to view the ranked report.");
});

[
  elements.jobTitle,
  elements.jobPosting,
  elements.hrEmail,
  elements.requiredSkills,
  elements.preferredSkills,
  elements.minimumYears,
  elements.education,
  elements.requiredCertifications
].forEach((control) => control.addEventListener("input", markUnscreened));

renderResults();

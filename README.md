# Shortlist

A privacy-minded resume-screening workspace that runs in a modern browser. It applies a transparent, deterministic rubric and makes recommendations for HR review; it is not an AI hiring decision-maker.

## Run it

Open `index.html` in a modern browser. No server, package installation, account, or API key is required. Select **Load example**, then **Screen candidates** to review a synthetic report and email preview.

## Workflow

1. Enter the job title, HR recipient email, and full job posting.
2. Select **Extract from job post**, then review/edit required and preferred skills, minimum experience, education, and certifications. The extraction is a suggestion based on a built-in vocabulary; it does not infer requirements that are not identified.
3. Paste resume text or upload `.txt`/`.md` files. For PDF or DOCX, copy the text into the resume field. Enter each candidate's name or ID separately.
4. Select **Screen candidates** after all required inputs are present. Review rank, score, fit tier, matched/missing required skills, experience and education/certifications evidence, measurable achievements, and a two-sentence justification for each candidate.
5. **Copy report** copies the complete report. **Email report** displays a complete draft with an executive overview, ranked summary, and justifications. After review, open it in the configured email app or copy it manually. No email service is connected and nothing is sent automatically.

## Scoring rubric

- Required skills match: 40 points, proportion of explicitly listed/clearly evidenced required skills.
- Relevant experience: 30 points, up to 20 points for stated years versus the minimum and up to 10 for required skills appearing with action evidence in the same resume statement.
- Education and certifications: 15 points, shared by configured education and certification requirements.
- Preferred skills and impact: 15 points, up to 10 for preferred skills and 5 for measurable achievements stated in the resume.

When a category has no configured job requirement, it is excluded and the remaining category weights are normalized to 100. Fit tiers are Strong Fit (80–100), Partial Fit (60–79), and Low Fit (below 60). The built-in text matcher is literal and may miss synonyms, context, formatting, or role relevance. Experience is displayed as the largest stated duration found, not a verified sum of employment periods. Check every finding against the original resume.

## Privacy and limitations

Resume contents are processed locally in browser memory, are not uploaded, and are cleared when the page is refreshed or closed. Before scoring, the app removes labeled lines for age, birth date, gender, marital status, religion, nationality, address, and photos, as well as detected contact details and common street-address lines. Candidate identifiers are entered separately. These pattern-based removals cannot guarantee that every personal detail or bias signal is removed; review the inputs and outputs. The app does not score protected characteristics, but human review is still required.

The page loads fonts from Google Fonts when an internet connection is available; resume contents are never sent to that service. To avoid external font requests, remove the `@import` at the top of `styles.css`.

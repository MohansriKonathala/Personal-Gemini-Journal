# Gemini Reflection & Journal Studio

A secure, user-authenticated mindful reflection and brainstorming application powered by **Firebase Authentication**, **Cloud Firestore** (with cryptographic per-user data isolation), and the **Gemini 3.6 Flash API** via a resilient model fallback ladder.

---

## 🌟 Key Architecture & Features

- **Federated Authentication**: Outsources identity verification to Firebase Auth (Google Sign-In), ensuring zero passwords or raw credentials are ever stored or handled by the app.
- **Strict Data Isolation**: Multi-turn dialogue entries and executive syntheses are stored under `/users/{userId}/interactions/{interactionId}` protected by strict Firestore Security Rules.
- **Resilient AI Pipeline**: Server-side Gemini integration featuring a 4-tier automated fallback ladder (`gemini-3.6-flash` → `gemini-3.1-flash-lite` → `gemini-flash-latest` → `gemini-3.7-flash`).
- **Synthesis & Brainstorming Engines**: Multi-mode cognitive processing (Empathetic Reflections, Divergent Brainstorming, and Executive Digests).
- **OWASP & Agentic Threat Model**: Comprehensive defenses against prompt injection, broken access control, and secret leakage.

---

## 🔒 Firestore Security Rules

Deploy these rules to guarantee that each authenticated user can only read, write, and query their own journal interactions:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/interactions/{interactionId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## 🚀 Step-by-Step Google Cloud Deployment Guide

### 1. Prerequisites & GCP API Setup

Ensure the Google Cloud SDK (`gcloud`) is installed and authenticated:

```bash
# Set your active GCP project
gcloud config set project YOUR_PROJECT_ID

# Enable required Google Cloud APIs
gcloud services enable \
  run.googleapis.com \
  secretmanager.googleapis.com \
  firestore.googleapis.com \
  cloudbuild.googleapis.com
```

---

### 2. Secret Manager Configuration

Store your Gemini API key in Google Cloud Secret Manager and grant Cloud Run access:

```bash
# 1. Create the secret in Secret Manager
gcloud secrets create GEMINI_API_KEY --replication-policy="automatic"

# 2. Add the secret version containing your API Key
echo -n "YOUR_GEMINI_API_KEY" | gcloud secrets versions add GEMINI_API_KEY --data-file=-

# 3. Grant the default Compute Engine service account access to read the secret
PROJECT_NUMBER=$(gcloud projects describe YOUR_PROJECT_ID --format="value(projectNumber)")

gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

---

### 3. Deploy to Cloud Run

Deploy the containerized full-stack application directly to Google Cloud Run:

```bash
gcloud run deploy gemini-journal-studio \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest \
  --set-env-vars NODE_ENV=production
```

---

### 4. Mandatory Challenge Verification Labeling

Apply the required campaign verification label to your Cloud Run service:

```bash
gcloud run services update gemini-journal-studio \
  --update-labels=dev-tutorial=cloud-run-ai-challenge \
  --region=us-central1
```

---

## 🛡️ Agentic Threat Model Summary Table

| Threat Zone | Scenario / Risk | OWASP Mapping | Implemented Countermeasure | Status |
| :--- | :--- | :--- | :--- | :--- |
| **Input Surfaces** | Malformed payloads & prompt injections | OWASP A03 / LLM01 | Strict schema validation, null-safe destructuring, and payload length limits. | ✅ Enforced |
| **Planning & Reasoning** | System persona override attempts | OWASP LLM01 | Separation of system instructions from user-authored inputs. | ✅ Enforced |
| **Tool Execution** | API rate limits and model outages | OWASP LLM04 | 4-tier automated fallback ladder (`3.6-flash → 3.1-flash-lite → flash-latest → 3.7-flash`). | ✅ Enforced |
| **Memory & State** | Cross-tenant data leaks in database | OWASP A01 | Path-isolated security rules (`request.auth.uid == userId`). | ✅ Deployed |
| **Inter-System Communication** | Key exposure in client-side bundles | OWASP A07 | Zero hardcoded keys; secrets loaded on server via Secret Manager. | ✅ Enforced |

---

## 🧪 Functional Walkthrough & Testing Verification

1. **Authentication**: Click **Sign In with Google** (or **Guest Demo**) on the landing page to initialize the session.
2. **Reflection**: Type a journal entry, select a mood, and press **Send** to receive thoughtful mirroring from Gemini 3.6 Flash.
3. **Brainstorming**: Switch the mode to **Brainstorm** to generate creative perspectives and structured action steps.
4. **Synthesis**: Click **Summarize** to extract the core essence, cognitive patterns, and actionable commitments.
5. **Persistence**: Refresh the browser; all interactions, moods, and turn histories remain saved in Cloud Firestore.
6. **Isolation**: Sign out and sign in with a different user account to verify complete isolation of past reflections.

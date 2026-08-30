# Gemini Reflection & Journal Studio

A secure, user-authenticated mindful reflection and brainstorming application powered by **Google AI Studio**, **Gemini**, **Firebase Authentication**, **Cloud Firestore**, **Google Cloud Secret Manager**, and **Google Cloud Run**.

The application extends the Personal Gemini Journal concept from the Google Cloud Run AI Challenge with AI-powered reflection, brainstorming, executive synthesis, resilient Gemini processing, user-isolated data storage, and security-focused development practices.

---

## 🚀 Live Demo

**Live Application:**
[https://personal-gemini-journal-797348189766.asia-southeast1.run.app](https://personal-gemini-journal-797348189766.asia-southeast1.run.app)

**GitHub Repository:**
[https://github.com/MohansriKonathala/Personal-Gemini-Journal](https://github.com/MohansriKonathala/Personal-Gemini-Journal)

**Cloud Run Service:** `personal-gemini-journal`

**Cloud Run Region:** `asia-southeast1`

---

## 🌟 Key Features

### 🧠 1. Empathetic Reflection

Users can write personal journal entries, select their mood, and receive thoughtful AI-generated reflections.

The application uses Gemini to understand the user's input and provide a supportive reflective response.

### 💡 2. Divergent Brainstorming

The **Brainstorm** mode helps users explore their thoughts from multiple perspectives.

It can generate:

* Different viewpoints
* Creative possibilities
* Alternative approaches
* Structured action steps

This makes the application useful not only as a journal but also as a thinking and idea-generation assistant.

### 📊 3. Executive Synthesis

The **Summarize** feature analyzes journal interactions and extracts:

* Core ideas
* Important themes
* Cognitive patterns
* Actionable commitments

This helps users turn long reflections into concise and useful insights.

### 🔐 4. User Authentication

The application uses **Firebase Authentication with Google Sign-In**.

User authentication allows the application to associate journal interactions with the correct authenticated user without storing passwords or raw credentials in the application.

### 🗄️ 5. User-Isolated Firestore Storage

Journal interactions and conversation history are stored in Cloud Firestore under user-specific paths:

```text
/users/{userId}/interactions/{interactionId}
```

Firestore Security Rules ensure that an authenticated user can only access their own journal interactions.

### 🔄 6. Resilient Gemini Pipeline

The server-side Gemini integration uses a multi-level fallback strategy.

The configured fallback ladder is:

```text
gemini-3.6-flash
        ↓
gemini-3.1-flash-lite
        ↓
gemini-flash-latest
        ↓
gemini-3.7-flash
```

If a recoverable Gemini API failure occurs, the application can attempt the next model in the fallback sequence.

This improves application resilience against temporary model availability or API failures.

### 🛡️ 7. Security-Focused Architecture

The application was developed using security-focused custom instructions in Google AI Studio.

Security considerations include:

* Input validation
* Payload length limits
* Prompt-injection awareness
* Separation of system instructions from user input
* User-level Firestore access control
* Server-side API key handling
* Google Cloud Secret Manager
* Protection against accidental credential exposure
* Threat-model-driven development
* Functional testing

---

## 🏗️ Application Architecture

```text
                         ┌───────────────────┐
                         │       USER        │
                         └─────────┬─────────┘
                                   │
                                   ▼
                       ┌───────────────────────┐
                       │ Firebase Authentication│
                       │     Google Sign-In    │
                       └───────────┬───────────┘
                                   │
                                   ▼
                    ┌─────────────────────────────┐
                    │ Gemini Reflection &         │
                    │ Journal Studio              │
                    │                             │
                    │ • Reflection                │
                    │ • Brainstorming             │
                    │ • Executive Synthesis       │
                    └─────────────┬───────────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    │                           │
                    ▼                           ▼
          ┌──────────────────┐        ┌──────────────────┐
          │    Gemini API    │        │  Cloud Firestore │
          │                  │        │                  │
          │ Model Fallback   │        │ User-isolated    │
          │ Pipeline         │        │ Journal Data     │
          └────────┬─────────┘        └──────────────────┘
                   │
                   ▼
          ┌──────────────────┐
          │ Google Cloud     │
          │ Secret Manager  │
          │                  │
          │ Gemini API Key   │
          └──────────────────┘

                   Deployment
                       │
                       ▼
          ┌──────────────────────┐
          │   Google Cloud Run   │
          │                      │
          │ personal-gemini-     │
          │ journal              │
          └──────────────────────┘
```

---

## 🧰 Technology Stack

| Technology                      | Purpose                                                     |
| ------------------------------- | ----------------------------------------------------------- |
| **Google AI Studio**            | AI-assisted application development and custom instructions |
| **Gemini API**                  | Reflection, brainstorming, and synthesis                    |
| **React**                       | Frontend application                                        |
| **TypeScript**                  | Application development                                     |
| **Firebase Authentication**     | User authentication and Google Sign-In                      |
| **Cloud Firestore**             | Persistent user-isolated journal data                       |
| **Google Cloud Secret Manager** | Secure API key storage                                      |
| **Google Cloud Run**            | Application deployment and hosting                          |
| **Google Cloud CLI**            | Cloud configuration and deployment                          |

---

## 🤖 Built with Google AI Studio

This project was developed using **Google AI Studio** and custom instructions to guide the application development process.

The custom instructions focused on building a secure and production-oriented AI application.

The development approach included:

* Secure application architecture
* Agentic threat modeling
* Prompt-injection awareness
* Authentication and authorization
* Firestore data isolation
* Secure secret management
* Gemini API resilience
* Input validation
* Access-control validation
* Functional testing
* Cloud Run deployment

The Personal Gemini Journal concept was used as the foundation and extended with additional AI capabilities including:

* Empathetic Reflection
* Divergent Brainstorming
* Executive Synthesis
* Resilient Gemini processing

---

## 🔒 Firestore Security Rules

Journal interactions are stored under:

```text
/users/{userId}/interactions/{interactionId}
```

The following Firestore Security Rules ensure that an authenticated user can only read and write their own interactions:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    match /users/{userId}/interactions/{interactionId} {
      allow read, write:
        if request.auth != null
        && request.auth.uid == userId;
    }
  }
}
```

### How the Rule Works

The rule checks two conditions:

1. The user must be authenticated.
2. The authenticated user's UID must match the `userId` in the Firestore path.

Therefore:

```text
User A
   ↓
/users/UserA/interactions/...
   ↓
Access allowed

User A
   ↓
/users/UserB/interactions/...
   ↓
Access denied
```

This provides user-level data isolation.

---

## 🛡️ Security & Threat Model

The application follows a threat-model-driven development approach.

| Threat Zone                    | Scenario / Risk                                  | Countermeasure                                            | Status        |
| ------------------------------ | ------------------------------------------------ | --------------------------------------------------------- | ------------- |
| **Input Surfaces**             | Malformed payloads and prompt injection attempts | Schema validation, null-safe handling, and payload limits | ✅ Implemented |
| **Planning & Reasoning**       | Attempts to override system instructions         | Separation of system instructions and user-authored input | ✅ Implemented |
| **AI Processing**              | API limits, model failures, and outages          | Multi-tier Gemini fallback strategy                       | ✅ Implemented |
| **Memory & State**             | Cross-user data exposure                         | User-specific Firestore paths and Security Rules          | ✅ Implemented |
| **Inter-System Communication** | API key exposure                                 | Server-side Secret Manager integration                    | ✅ Implemented |

---

## 🔐 Security Principles

The application follows these principles:

### 1. No Hardcoded API Keys

Production API credentials are not hardcoded into the client-side application.

### 2. Server-Side Secret Handling

The Gemini API key is stored using **Google Cloud Secret Manager**.

### 3. Authentication Before Personal-Data Access

Users authenticate through Firebase Authentication before accessing their personal journal experience.

### 4. User-Bound Database Access

Firestore Security Rules ensure that users can only access their own journal interactions.

### 5. Treat User Input as Untrusted

User-generated content is treated as untrusted input and validated before processing.

### 6. AI Prompt Protection

System instructions are separated from user-authored content to reduce prompt-injection risks.

### 7. Resilient AI Processing

The application uses a Gemini model fallback strategy to improve reliability.

---

## 🔄 Gemini Model Fallback Strategy

The application uses the following fallback sequence:

```text
Primary
   │
   ▼
gemini-3.6-flash
   │
   │ Failure
   ▼
gemini-3.1-flash-lite
   │
   │ Failure
   ▼
gemini-flash-latest
   │
   │ Failure
   ▼
gemini-3.7-flash
```

This approach allows the server to attempt another configured Gemini model when a recoverable failure occurs.

---

# ☁️ Google Cloud Deployment

## Step 1: Prerequisites

Install the Google Cloud CLI and authenticate:

```bash
gcloud auth login
```

Set your Google Cloud project:

```bash
gcloud config set project YOUR_PROJECT_ID
```

Replace `YOUR_PROJECT_ID` with your actual Google Cloud project ID.

---

## Step 2: Enable Required Google Cloud APIs

Enable the required services:

```bash
gcloud services enable \
  run.googleapis.com \
  secretmanager.googleapis.com \
  firestore.googleapis.com \
  cloudbuild.googleapis.com
```

These services are required for Cloud Run deployment, Secret Manager, Firestore, and Cloud Build.

---

## Step 3: Configure Secret Manager

Create a Secret Manager secret for the Gemini API key:

```bash
gcloud secrets create GEMINI_API_KEY \
  --replication-policy="automatic"
```

Add the Gemini API key:

```bash
echo -n "YOUR_GEMINI_API_KEY" | \
  gcloud secrets versions add GEMINI_API_KEY \
  --data-file=-
```

Replace `YOUR_GEMINI_API_KEY` with your own Gemini API key.

---

## Step 4: Grant Secret Access

Retrieve the Google Cloud project number:

```bash
PROJECT_NUMBER=$(gcloud projects describe YOUR_PROJECT_ID \
  --format="value(projectNumber)")
```

Grant the Cloud Run runtime service account access to the secret:

```bash
gcloud secrets add-iam-policy-binding GEMINI_API_KEY \
  --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
  --role="roles/secretmanager.secretAccessor"
```

---

## Step 5: Deploy to Google Cloud Run

The deployed Cloud Run service for this project is:

```text
personal-gemini-journal
```

The deployment region is:

```text
asia-southeast1
```

Deploy the application using:

```bash
gcloud run deploy personal-gemini-journal \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest \
  --set-env-vars NODE_ENV=production
```

After deployment, Google Cloud Run provides a URL for the application.

---

## Step 6: Verify the Cloud Run Deployment

Open the Cloud Run service in Google Cloud Console.

Verify:

```text
Service:
personal-gemini-journal

Region:
asia-southeast1

Status:
Deployed / Running
```

Open the generated Cloud Run URL and test the application.

---

## Step 7: Apply the Challenge Verification Label

The Google Cloud Run AI Challenge requires the following label:

```text
Key: dev-tutorial
Value: cloud-run-ai-challenge
```

Using the Google Cloud CLI:

```bash
gcloud run services update personal-gemini-journal \
  --update-labels=dev-tutorial=cloud-run-ai-challenge \
  --region=asia-southeast1
```

The resulting label is:

```text
dev-tutorial=cloud-run-ai-challenge
```

---

## 🧪 Functional Walkthrough & Testing

The following tests verify the major application features.

### Test 1: Authentication

1. Open the live application.
2. Select **Sign In with Google**.
3. Complete authentication.
4. Verify that the authenticated journal interface is displayed.

The application also provides a **Guest Demo** option where available.

### Test 2: Reflection

1. Enter a journal entry.
2. Select a mood.
3. Click **Send**.
4. Verify that Gemini generates a reflective response.

### Test 3: Brainstorming

1. Switch to **Brainstorm** mode.
2. Enter a thought, topic, or problem.
3. Submit the input.
4. Verify that the application generates multiple perspectives and structured action steps.

### Test 4: Executive Synthesis

1. Create one or more journal interactions.
2. Click **Summarize**.
3. Verify that the application generates a synthesis containing useful insights such as:

   * Core ideas
   * Cognitive patterns
   * Actionable commitments

### Test 5: Data Persistence

1. Create a journal interaction.
2. Refresh the browser.
3. Verify that the previous interaction remains available.

This confirms persistence through Cloud Firestore.

### Test 6: User Data Isolation

1. Sign in with User A.
2. Create journal interactions.
3. Sign out.
4. Sign in with User B.
5. Verify that User A's interactions are not accessible.

This verifies user-level data isolation through Firebase Authentication and Firestore Security Rules.

---

## 📁 Project Structure

```text
Personal-Gemini-Journal/
│
├── src/
│   └── Application source code
│
├── firestore.rules
│   └── Firestore security rules
│
├── server.ts
│   └── Server-side Gemini integration
│
├── package.json
│   └── Project dependencies and scripts
│
├── README.md
│   └── Project documentation
│
└── Configuration files
```

---

## 🔑 Environment & Secret Management

Production credentials should never be committed to GitHub.

The Gemini API key should be stored using:

**Google Cloud Secret Manager**

The application accesses the secret from the server-side Cloud Run environment.

### Never Commit

```text
.env
API keys
Service account JSON files
Passwords
Private credentials
Access tokens
```

---

## 🌟 What Was Added Beyond the Starter Concept

The Personal Gemini Journal concept was extended with additional functionality and security considerations.

### Empathetic Reflection

Provides AI-generated reflections based on the user's journal entry and mood.

### Divergent Brainstorming

Provides multiple perspectives and structured action-oriented ideas.

### Executive Synthesis

Converts journal conversations into concise themes, patterns, and commitments.

### Resilient Gemini Processing

Uses a multi-model fallback architecture to improve AI availability.

### Security-First Design

Adds authentication, user-level Firestore isolation, server-side secret handling, input validation, and prompt-injection awareness.

---

## 🎯 Google Cloud Run AI Challenge

This project was developed as part of the **Google Cloud Run AI Challenge**.

The Personal Gemini Journal concept was used as the foundation and extended into a more feature-rich application with additional AI modes and security-focused architecture.

### Challenge Components

* ✅ Google AI Studio
* ✅ Custom Instructions
* ✅ Gemini integration
* ✅ Firebase Authentication
* ✅ Cloud Firestore
* ✅ User data isolation
* ✅ Google Cloud Secret Manager
* ✅ Google Cloud Run
* ✅ Challenge verification label
* ✅ Public GitHub repository
* ✅ Deployment documentation
* ✅ Functional testing
* ✅ Custom AI features

---

## 📌 Project Links

### 🌐 Live Application

[https://personal-gemini-journal-797348189766.asia-southeast1.run.app](https://personal-gemini-journal-797348189766.asia-southeast1.run.app)

### 💻 GitHub Repository

[https://github.com/MohansriKonathala/Personal-Gemini-Journal](https://github.com/MohansriKonathala/Personal-Gemini-Journal)

### ☁️ Cloud Run

```text
Service: personal-gemini-journal
Region: asia-southeast1
Label: dev-tutorial=cloud-run-ai-challenge
```

---

## 🙌 Acknowledgements

Built with:

* Google AI Studio
* Gemini
* Firebase Authentication
* Cloud Firestore
* Google Cloud Secret Manager
* Google Cloud Run
* React
* TypeScript

Created as part of the **Google Cloud Run AI Challenge**.

#AccelerateAIwithCloudRun

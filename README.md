# AiPrep - AI-Powered Interview Preparation Platform

AiPrep is a comprehensive, full-stack platform designed to help students and job seekers prepare for technical and behavioral interviews. It leverages artificial intelligence to analyze resumes, critique ATS compatibility, generate custom mock interview questions, conduct voice-enabled mock interviews, evaluate answers, simulate coding coding rounds, and formulate personalized weekly learning roadmaps.

---

## 🚀 Key Features

* **JWT-Secured User Authentication**: Hashed password registration and token-based stateless authentication filters using Spring Security.
* **ATS Resume Analyzer**: Extracts text from uploaded PDF documents (using Apache PDFBox) and passes it to the AI tracker to compute ATS scores, outline strengths, identify weaknesses, and draft improvements.
* **Dual-Mode AI Engine**:
  * **OpenAI Mode**: Connects to the GPT-4o-mini completions endpoint if `OPENAI_API_KEY` is present.
  * **Zero-Setup Mock AI Fallback**: If no API key is specified, it uses a high-fidelity keyword parsing and rule-based fallback engine to evaluate answers, score resumes, and generate roadmaps, ensuring the application is immediately runnable out-of-the-box.
* **Real-Time Voice Mock Booth**: Conducts oral mock interviews using browser-native **Web Speech APIs** (Speech Recognition for microphone dictation and Speech Synthesis for reading questions aloud) costing zero API tokens.
* **Coding Round Simulator**: Interactive Java programming workspace. Includes problem lists, syntax-colored textareas, and an compiler validation harness that verifies logical correctness and reports time/space complexity rankings.
* **Personalized Study Planner**: Formulates customized week-by-week roadmaps with interactive checkboxes to track coverage.
* **Unified Progress Dashboard**: Aggregates statistics and maps dynamic radar charts using Recharts.

---

## 📸 UI Preview

<table>
   <tr>
      <td><img src="./image.png" alt="AiPrep screenshot 1" width="100%" /></td>
      <td><img src="./image%20copy.png" alt="AiPrep screenshot 2" width="100%" /></td>
      <td><img src="./image%20copy%202.png" alt="AiPrep screenshot 3" width="100%" /></td>
   </tr>
   <tr>
      <td><img src="./image%20copy%203.png" alt="AiPrep screenshot 4" width="100%" /></td>
      <td><img src="./image%20copy%204.png" alt="AiPrep screenshot 5" width="100%" /></td>
      <td><img src="./image%20copy%205.png" alt="AiPrep screenshot 6" width="100%" /></td>
   </tr>
   <tr>
      <td><img src="./image%20copy%206.png" alt="AiPrep screenshot 7" width="100%" /></td>
      <td><img src="./image%20copy%207.png" alt="AiPrep screenshot 8" width="100%" /></td>
      <td><img src="./image%20copy%208.png" alt="AiPrep screenshot 9" width="100%" /></td>
   </tr>
</table>

---

## 🛠️ Tech Stack

* **Backend**: Java 17, Spring Boot 3.3.0, Spring Security, JPA/Hibernate, Apache PDFBox, Maven
* **Frontend**: React 19, Vite, TypeScript, Material UI (MUI) v5, Recharts, Axios
* **Database**: H2 (Default in-memory), MySQL 8 (Profile optional)
* **Deployment**: Docker, Docker Compose

---

## 📊 System Architecture

```text
┌─────────────────┐       Axios HTTP REST Requests        ┌──────────────────┐
│  React Frontend │ ────────────────────────────────────> │  Spring Boot API │
│   (MUI + TS)    │ <──────────────────────────────────── │    (Java 17)     │
└─────────────────┘        Secure JSON Payloads           └──────────────────┘
         │                                                         │
         ▼ (Web Speech API)                                        ├──────────────────┐
┌─────────────────┐                                                ▼                  ▼
│ Voice Synth/Rec │                                       ┌──────────┐          ┌──────────┐
└─────────────────┘                                       │  OpenAI  │          │ Local H2 │
                                                          │   GPT    │          │ / MySQL  │
                                                          └──────────┘          └──────────┘
```

---

## ⚙️ Quick Start (Local Run)

You can spin up both the backend and frontend instantly with **zero database configuration** using the default in-memory H2 profile.

### 1. Start the Spring Boot Backend
Navigate to the `backend` directory:
```bash
cd backend
```
Compile and start the server:
```bash
mvn spring-boot:run
```
The server will start on [http://localhost:8080](http://localhost:8080).
*Note: H2 database console is available at [http://localhost:8080/h2-console](http://localhost:8080/h2-console) (JDBC URL: `jdbc:h2:mem:aiprepdb`, User: `sa`, Password: empty).*

### 2. Start the React Frontend
Navigate to the `frontend` directory:
```bash
cd frontend
```
Install dependencies and run:
```bash
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your web browser.

---

## ⚙️ Running with MySQL Database (Docker)

If you wish to use a persistent MySQL database:

1. Start the MySQL container:
   ```bash
   docker-compose up -d
   ```
2. Start the Spring Boot backend with the `mysql` profile activated:
   ```bash
   cd backend
   mvn spring-boot:run -Dspring-boot.run.profiles=mysql
   ```

---

## 🛡️ Profile Alignment

This project demonstrates strong credentials in full-stack engineering and cloud-native systems:
* **OOP and Architecture**: Complete separation of concerns (Controllers, Services, Repositories, DTOs, Entities).
* **Cybersecurity Focus**: Implements state-of-the-art stateless JWT filtering, BCrypt password encryption, CORS settings, and validation controls on REST APIs.
* **AI & API Integration**: Dual-mode engine showcase, handling multi-part uploads, PDF text binary parsing, and interactive speech features.

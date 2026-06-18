package com.aiprep.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@Service
public class AiService {

    private static final Logger logger = LoggerFactory.getLogger(AiService.class);

    @Value("${openai.api.key:}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public boolean isRealAiEnabled() {
        return apiKey != null && !apiKey.trim().isEmpty() && !apiKey.equals("${OPENAI_API_KEY:}");
    }

    /**
     * Calls OpenAI API or falls back to Mock Resume Analyzer.
     */
    public String analyzeResume(String resumeText) {
        if (isRealAiEnabled()) {
            try {
                logger.info("OpenAI API key detected. Running real AI Resume Analysis...");
                String prompt = "You are an expert ATS (Applicant Tracking System) parser and resume reviewer. " +
                        "Analyze the following resume text. Output a JSON object containing: " +
                        "1) 'atsScore' (an integer from 0 to 100), " +
                        "2) 'strengths' (a list of strings detailing key positive attributes), " +
                        "3) 'weaknesses' (a list of strings highlighting missing skills or improvements), " +
                        "4) 'suggestions' (a list of actionable suggestions).\n\n" +
                        "Resume Text:\n" + resumeText;
                
                return callOpenAi(prompt, "json");
            } catch (Exception e) {
                logger.error("OpenAI call failed for resume analysis, falling back to Mock AI", e);
            }
        }
        
        return runMockResumeAnalysis(resumeText);
    }

    /**
     * Calls OpenAI API or falls back to Mock Question Generator.
     */
    public String generateQuestions(String role, String experience, String difficulty) {
        if (isRealAiEnabled()) {
            try {
                logger.info("OpenAI API key detected. Running real AI Question Generator...");
                String prompt = String.format(
                        "Generate a list of 5 interview questions for a role of '%s' at '%s' experience level with '%s' difficulty. " +
                        "Include 3 Technical questions, 1 Data Structures & Algorithms (DSA) question, and 1 behavioral (HR) question. " +
                        "Return a JSON array of objects, where each object has fields: " +
                        "'category' (e.g., 'Technical', 'DSA', 'HR'), " +
                        "'difficulty' (e.g., 'Easy', 'Medium', 'Hard'), " +
                        "'question' (the question string).\n\n" +
                        "Format response as a JSON array.",
                        role, experience, difficulty
                );
                return callOpenAi(prompt, "json");
            } catch (Exception e) {
                logger.error("OpenAI call failed for question generation, falling back to Mock AI", e);
            }
        }
        
        return runMockQuestionGeneration(role, experience, difficulty);
    }

    /**
     * Calls OpenAI API or falls back to Mock Mock Interview Evaluator.
     */
    public String evaluateAnswer(String question, String answer) {
        if (isRealAiEnabled()) {
            try {
                logger.info("OpenAI API key detected. Running real AI Answer Evaluator...");
                String prompt = String.format(
                        "You are an interviewer. Evaluate the candidate's answer to the given question.\n\n" +
                        "Question: %s\n" +
                        "Candidate's Answer: %s\n\n" +
                        "Return a JSON object containing: " +
                        "1) 'score' (an integer from 1 to 10), " +
                        "2) 'strengths' (a list of strings detailing what they answered correctly), " +
                        "3) 'improvements' (a list of strings detailing what details they missed or how to communicate better).",
                        question, answer
                );
                return callOpenAi(prompt, "json");
            } catch (Exception e) {
                logger.error("OpenAI call failed for answer evaluation, falling back to Mock AI", e);
            }
        }
        
        return runMockAnswerEvaluation(question, answer);
    }

    /**
     * Calls OpenAI API or falls back to Mock Study Plan Generator.
     */
    public String generateStudyPlan(String targetRole, String currentLevel) {
        if (isRealAiEnabled()) {
            try {
                logger.info("OpenAI API key detected. Running real AI Study Plan Generator...");
                String prompt = String.format(
                        "Create a personalized 4-week study plan roadmap for a student targeting the role of '%s' starting from '%s' level. " +
                        "Return a JSON object containing keys 'week1', 'week2', 'week3', 'week4', each having fields 'title' and a list of 'topics' (strings).",
                        targetRole, currentLevel
                );
                return callOpenAi(prompt, "json");
            } catch (Exception e) {
                logger.error("OpenAI call failed for study plan generation, falling back to Mock AI", e);
            }
        }
        
        return runMockStudyPlan(targetRole, currentLevel);
    }

    // ==========================================
    // OPENAI CLIENT UTILITY
    // ==========================================
    
    private String callOpenAi(String prompt, String formatType) throws Exception {
        String url = "https://api.openai.com/v1/chat/completions";
        
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);
        
        Map<String, Object> requestBody = new HashMap<>();
        requestBody.put("model", "gpt-4o-mini"); // Uses fast, cost-effective model
        
        List<Map<String, String>> messages = new ArrayList<>();
        Map<String, String> systemMessage = new HashMap<>();
        systemMessage.put("role", "system");
        systemMessage.put("content", "You are a helpful career advisor assistant. You MUST return output in clean, valid JSON format only.");
        messages.add(systemMessage);
        
        Map<String, String> userMessage = new HashMap<>();
        userMessage.put("role", "user");
        userMessage.put("content", prompt);
        messages.add(userMessage);
        
        requestBody.put("messages", messages);
        
        if ("json".equals(formatType)) {
            Map<String, String> responseFormat = new HashMap<>();
            responseFormat.put("type", "json_object");
            requestBody.put("response_format", responseFormat);
        }
        
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
        ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
        
        if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
            List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
            if (!choices.isEmpty()) {
                Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                return (String) message.get("content");
            }
        }
        
        throw new RuntimeException("Empty response from OpenAI API");
    }

    // ==========================================
    // MOCK AI FALLBACK ENGINES
    // ==========================================

    private String runMockResumeAnalysis(String text) {
        String lower = text.toLowerCase();
        int score = 55; // Base score
        List<String> strengths = new ArrayList<>();
        List<String> weaknesses = new ArrayList<>();
        List<String> suggestions = new ArrayList<>();

        if (lower.length() < 120) {
            score = 28;
            strengths.add("Short and readable format");
            weaknesses.add("Resume contains very little detail");
            suggestions.add("Expand resume with academic achievements, technical projects, and internships.");
        } else {
            // Check skills
            boolean hasJava = lower.contains("java");
            boolean hasSpring = lower.contains("spring") || lower.contains("springboot");
            boolean hasReact = lower.contains("react");
            boolean hasDatabase = lower.contains("sql") || lower.contains("mysql") || lower.contains("postgres") || lower.contains("mongodb");
            boolean hasDocker = lower.contains("docker");
            boolean hasAws = lower.contains("aws") || lower.contains("cloud");
            boolean hasSecurity = lower.contains("security") || lower.contains("jwt") || lower.contains("cryptography");
            boolean hasDsa = lower.contains("dsa") || lower.contains("data structure") || lower.contains("algorithms");

            if (hasJava) {
                score += 8;
                strengths.add("Good foundational Core Java skills");
            } else {
                weaknesses.add("Missing primary backend programming language core (Java)");
                suggestions.add("Learn Java Core OOP concepts, Collections Framework, and Multithreading.");
            }

            if (hasSpring) {
                score += 8;
                strengths.add("Experience with Spring Boot and enterprise frameworks");
            } else {
                weaknesses.add("Lack of server-side frameworks (Spring Boot/MVC)");
                suggestions.add("Add Spring Boot projects showcasing Dependency Injection and REST APIs.");
            }

            if (hasReact) {
                score += 8;
                strengths.add("Modern frontend capability (ReactJS)");
            } else {
                weaknesses.add("No modern JavaScript framework (React/Angular)");
                suggestions.add("Learn React hooks, state management, and Axios routing integrations.");
            }

            if (hasDatabase) {
                score += 7;
                strengths.add("Relational / NoSQL database experience");
            } else {
                weaknesses.add("Missing database technology details");
                suggestions.add("Incorporate database design skills, including MySQL query optimization.");
            }

            if (hasDocker) {
                score += 6;
                strengths.add("Containerization knowledge (Docker)");
            } else {
                weaknesses.add("No DevOps containerization tools (Docker)");
                suggestions.add("Dockerize your backend and frontend apps and list 'Docker' on your resume.");
            }

            if (hasAws) {
                score += 6;
                strengths.add("Cloud service awareness (AWS/GCP)");
            } else {
                weaknesses.add("Lack of cloud platform experience (AWS)");
                suggestions.add("Deploy your final project on an AWS EC2 instance or cloud hosting platform.");
            }

            if (hasSecurity) {
                score += 5;
                strengths.add("Familiarity with security concepts (JWT / Secure coding)");
            }

            if (hasDsa) {
                score += 6;
                strengths.add("Strong analytical background in Data Structures & Algorithms");
            } else {
                suggestions.add("Solve LeetCode problems and explicitly list DSA skills to pass technical screenings.");
            }

            // General suggestions
            suggestions.add("Include bullet points beginning with action verbs (e.g., 'Implemented', 'Designed').");
            suggestions.add("Quantify your project results where possible (e.g., 'Improved database query execution by 30%').");
        }

        // Limit score cap
        score = Math.min(96, score);

        try {
            Map<String, Object> result = new HashMap<>();
            result.put("atsScore", score);
            result.put("strengths", strengths);
            result.put("weaknesses", weaknesses);
            result.put("suggestions", suggestions);
            return objectMapper.writeValueAsString(result);
        } catch (Exception e) {
            return "{\"atsScore\": 65, \"strengths\": [], \"weaknesses\": [], \"suggestions\": []}";
        }
    }

    private String runMockQuestionGeneration(String role, String experience, String difficulty) {
        List<Map<String, String>> pool = new ArrayList<>();
        
        // Add default question bank
        pool.add(createQuestionMap("Technical", "Easy", "What is the difference between JDK, JRE, and JVM?"));
        pool.add(createQuestionMap("Technical", "Easy", "What are the four pillars of OOP (Object-Oriented Programming)?"));
        pool.add(createQuestionMap("Technical", "Medium", "How does a HashMap work internally in Java?"));
        pool.add(createQuestionMap("Technical", "Medium", "What is the difference between constructor injection and setter injection in Spring?"));
        pool.add(createQuestionMap("Technical", "Medium", "Explain the lifecycle hooks in React (e.g., useEffect, useState)."));
        pool.add(createQuestionMap("Technical", "Hard", "Explain transient vs volatile variables in Java multithreading."));
        pool.add(createQuestionMap("Technical", "Hard", "What are database indexes? Compare clustered and non-clustered indexes."));
        
        pool.add(createQuestionMap("DSA", "Easy", "How do you reverse a string in Java without using built-in reverse functions?"));
        pool.add(createQuestionMap("DSA", "Medium", "Write a algorithm to detect a loop in a Linked List (Floyd's Cycle Detection)."));
        pool.add(createQuestionMap("DSA", "Medium", "How do you find the middle element of a Singly Linked List in a single pass?"));
        pool.add(createQuestionMap("DSA", "Hard", "Explain the concept of Dynamic Programming and solve the Longest Common Subsequence problem."));
        
        pool.add(createQuestionMap("HR", "Easy", "Tell me about yourself."));
        pool.add(createQuestionMap("HR", "Medium", "Why do you want to join our organization?"));
        pool.add(createQuestionMap("HR", "Medium", "Describe a time when you had a conflict in a team project and how you resolved it."));
        pool.add(createQuestionMap("HR", "Hard", "Where do you see yourself in five years and how does this role align with that goal?"));

        // Filter by parameters
        List<Map<String, String>> filtered = new ArrayList<>();
        
        // Ensure we get at least some questions matching Category and Difficulty
        List<Map<String, String>> techList = new ArrayList<>();
        List<Map<String, String>> dsaList = new ArrayList<>();
        List<Map<String, String>> hrList = new ArrayList<>();

        for (Map<String, String> q : pool) {
            String cat = q.get("category");
            String diff = q.get("difficulty");
            
            // Loose matching for variety
            if ("Technical".equals(cat)) {
                if (diff.equalsIgnoreCase(difficulty) || difficulty.equalsIgnoreCase("Medium")) {
                    techList.add(q);
                }
            } else if ("DSA".equals(cat)) {
                if (diff.equalsIgnoreCase(difficulty) || difficulty.equalsIgnoreCase("Medium")) {
                    dsaList.add(q);
                }
            } else if ("HR".equals(cat)) {
                hrList.add(q);
            }
        }

        // Shuffling to simulate random generation
        Collections.shuffle(techList);
        Collections.shuffle(dsaList);
        Collections.shuffle(hrList);

        List<Map<String, String>> selection = new ArrayList<>();
        // Select 3 Tech, 1 DSA, 1 HR
        for (int i = 0; i < Math.min(3, techList.size()); i++) {
            selection.add(techList.get(i));
        }
        if (!dsaList.isEmpty()) {
            selection.add(dsaList.get(0));
        }
        if (!hrList.isEmpty()) {
            selection.add(hrList.get(0));
        }

        // If selection is too small, fill up
        while (selection.size() < 5) {
            selection.add(pool.get(new Random().nextInt(pool.size())));
        }

        try {
            return objectMapper.writeValueAsString(selection);
        } catch (Exception e) {
            return "[]";
        }
    }

    private Map<String, String> createQuestionMap(String cat, String diff, String q) {
        Map<String, String> m = new HashMap<>();
        m.put("category", cat);
        m.put("difficulty", diff);
        m.put("question", q);
        return m;
    }

    private String runMockAnswerEvaluation(String question, String answer) {
        String q = question.toLowerCase();
        String a = answer.toLowerCase();
        
        int score = 4; // Base score
        List<String> strengths = new ArrayList<>();
        List<String> improvements = new ArrayList<>();

        if (a.length() < 15) {
            score = 2;
            strengths.add("Answer provided");
            improvements.add("Answer is too brief. Provide a detailed explanation with examples.");
        } else {
            // General scoring based on keyword checks to simulate semantic analysis
            if (q.contains("hashmap")) {
                boolean hasNode = a.contains("node") || a.contains("entry");
                boolean hasHash = a.contains("hashcode") || a.contains("hash");
                boolean hasEquals = a.contains("equals");
                boolean hasCol = a.contains("collision");

                if (hasHash) {
                    score += 2;
                    strengths.add("Mentioned hashing function (hashCode)");
                }
                if (hasEquals) {
                    score += 1;
                    strengths.add("Identified use of the equals() method");
                }
                if (hasCol) {
                    score += 2;
                    strengths.add("Discussed hash collisions and buckets");
                }
                if (hasNode) {
                    score += 1;
                }

                if (!hasCol) {
                    improvements.add("Explain collision handling (Chaining/Linked List/Red-Black Trees).");
                }
                if (!hasEquals) {
                    improvements.add("Mention how equals() is used to locate the exact node key.");
                }
            } else if (q.contains("oop") || q.contains("pillars")) {
                boolean enc = a.contains("encapsulation");
                boolean inh = a.contains("inheritance");
                boolean poly = a.contains("polymorphism");
                boolean abs = a.contains("abstraction");

                if (enc) { score += 1.5; strengths.add("Explained Encapsulation (data hiding)"); }
                if (inh) { score += 1.5; strengths.add("Explained Inheritance (code reusability)"); }
                if (poly) { score += 1.5; strengths.add("Explained Polymorphism (overloading/overriding)"); }
                if (abs) { score += 1.5; strengths.add("Explained Abstraction (interfaces/abstract classes)"); }

                List<String> missing = new ArrayList<>();
                if (!enc) missing.add("Encapsulation");
                if (!inh) missing.add("Inheritance");
                if (!poly) missing.add("Polymorphism");
                if (!abs) missing.add("Abstraction");

                if (!missing.isEmpty()) {
                    improvements.add("Explicitly list all 4 pillars. You missed: " + String.join(", ", missing));
                }
            } else if (q.contains("spring") || q.contains("injection")) {
                boolean ioc = a.contains("ioc") || a.contains("control");
                boolean di = a.contains("di") || a.contains("dependency");
                boolean autowired = a.contains("autowire") || a.contains("@autowired");
                
                if (ioc) { score += 2; strengths.add("Identified IoC (Inversion of Control) container"); }
                if (di) { score += 2; strengths.add("Discussed Dependency Injection configurations"); }
                if (autowired) { score += 1; strengths.add("Mentioned @Autowired wiring"); }

                if (!ioc) improvements.add("Explain the core IoC container concept.");
                if (!di) improvements.add("Compare constructor vs setter dependency injection.");
            } else {
                // Generic feedback based on length and details
                if (a.length() > 200) {
                    score = 8;
                    strengths.add("Comprehensive explanation with depth");
                    improvements.add("Optionally provide a concrete code snippet or structural analogy.");
                } else if (a.length() > 100) {
                    score = 6;
                    strengths.add("Clear foundational answer");
                    improvements.add("Provide more technical keywords or architectural details.");
                } else {
                    score = 5;
                    strengths.add("Covers basic terms");
                    improvements.add("Elaborate on real-world use cases or project integrations.");
                }
            }
        }

        score = Math.min(10, score);
        
        try {
            Map<String, Object> result = new HashMap<>();
            result.put("score", score);
            result.put("strengths", strengths);
            result.put("improvements", improvements);
            return objectMapper.writeValueAsString(result);
        } catch (Exception e) {
            return "{\"score\": 6, \"strengths\": [\"Answer received\"], \"improvements\": [\"Elaborate further.\"]}";
        }
    }

    private String runMockStudyPlan(String targetRole, String currentLevel) {
        Map<String, Object> plan = new LinkedHashMap<>();
        
        Map<String, Object> w1 = new HashMap<>();
        w1.put("title", "Week 1: Core Foundation & Language Mastery");
        w1.put("topics", Arrays.asList(
                "OOP Principles, interfaces, and abstract classes",
                "Java Collections Framework (HashMap, ArrayList, Set internal workings)",
                "Exception Handling & custom exceptions",
                "Basic DSA: Arrays, String operations, Big O analysis"
        ));
        
        Map<String, Object> w2 = new HashMap<>();
        w2.put("title", "Week 2: Advanced Server-side Architecture");
        w2.put("topics", Arrays.asList(
                "Spring Boot Core: Dependency Injection, Beans lifecycle, and IoC",
                "JPA / Hibernate ORM mapping: entity states, relationships (OneToMany)",
                "Spring Security + stateless JWT Authentication implementation",
                "DSA: Linked Lists, Stack, Queues (LeetCode Easy-Medium practice)"
        ));

        Map<String, Object> w3 = new HashMap<>();
        w3.put("title", "Week 3: Database & Modern Frontend Integration");
        w3.put("topics", Arrays.asList(
                "Database design: normalizations, indexes (B-Trees), query optimizations",
                "React Hooks: useState, useEffect, useContext, and custom hooks",
                "Axios integration: REST API requests, response interceptors, state sync",
                "DSA: Binary Trees, BST traversal methods"
        ));

        Map<String, Object> w4 = new HashMap<>();
        w4.put("title", "Week 4: DevOps, Mock Interviews & System Design");
        w4.put("topics", Arrays.asList(
                "Dockerization: writing Dockerfiles and docker-compose configurations",
                "Basic System Design: Horizontal scaling, load balancers, caching strategies",
                "Mock Interviews: practicing oral voice answers and coding simulators",
                "DSA: Sorting algorithms and dynamic programming basics"
        ));

        plan.put("week1", w1);
        plan.put("week2", w2);
        plan.put("week3", w3);
        plan.put("week4", w4);

        try {
            return objectMapper.writeValueAsString(plan);
        } catch (Exception e) {
            return "{}";
        }
    }
}

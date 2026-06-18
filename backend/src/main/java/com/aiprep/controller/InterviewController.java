package com.aiprep.controller;

import com.aiprep.dto.*;
import com.aiprep.model.InterviewAnswer;
import com.aiprep.model.InterviewSession;
import com.aiprep.repository.InterviewAnswerRepository;
import com.aiprep.repository.InterviewSessionRepository;
import com.aiprep.security.services.UserDetailsImpl;
import com.aiprep.service.AiService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/interview")
public class InterviewController {

    @Autowired
    private AiService aiService;

    @Autowired
    private InterviewSessionRepository sessionRepository;

    @Autowired
    private InterviewAnswerRepository answerRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @PostMapping("/questions")
    public ResponseEntity<?> getQuestions(@Valid @RequestBody InterviewRequest request) {
        try {
            String questionsJson = aiService.generateQuestions(
                    request.getRole(),
                    request.getExperience(),
                    request.getDifficulty()
            );
            List<Map<String, Object>> parsedQuestions = objectMapper.readValue(
                    questionsJson, 
                    new TypeReference<List<Map<String, Object>>>() {}
            );
            return ResponseEntity.ok(parsedQuestions);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Failed to generate questions: " + e.getMessage()));
        }
    }

    @PostMapping("/start")
    public ResponseEntity<?> startSession(@Valid @RequestBody InterviewRequest request) {
        try {
            UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            Long userId = userDetails.getId();

            InterviewSession session = new InterviewSession();
            session.setUserId(userId);
            session.setTargetRole(request.getRole());
            session.setExperienceLevel(request.getExperience());
            session.setDifficulty(request.getDifficulty());
            session.setScore(0.0); // Initially zero, calculated as answers are submitted

            sessionRepository.save(session);
            return ResponseEntity.ok(session);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Failed to start interview: " + e.getMessage()));
        }
    }

    @PostMapping("/submit-answer")
    public ResponseEntity<?> submitAnswer(@Valid @RequestBody AnswerSubmission submission) {
        try {
            Optional<InterviewSession> sessionOpt = sessionRepository.findById(submission.getSessionId());
            if (sessionOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Collections.singletonMap("error", "Interview session not found"));
            }

            InterviewSession session = sessionOpt.get();
            UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            if (!session.getUserId().equals(userDetails.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Collections.singletonMap("error", "Access denied"));
            }

            // 1. Evaluate answer using AI Service
            String evaluationJson = aiService.evaluateAnswer(submission.getQuestion(), submission.getAnswer());
            Map<String, Object> parsedEvaluation = objectMapper.readValue(
                    evaluationJson, 
                    new TypeReference<Map<String, Object>>() {}
            );
            int score = (int) parsedEvaluation.getOrDefault("score", 5);

            // 2. Save answer record
            InterviewAnswer answerRecord = new InterviewAnswer();
            answerRecord.setSessionId(session.getId());
            answerRecord.setQuestion(submission.getQuestion());
            answerRecord.setAnswer(submission.getAnswer());
            answerRecord.setFeedback(evaluationJson);
            answerRecord.setScore(score);
            
            answerRepository.save(answerRecord);

            // 3. Recalculate average score for this session
            List<InterviewAnswer> allAnswers = answerRepository.findBySessionId(session.getId());
            double sum = 0;
            for (InterviewAnswer ans : allAnswers) {
                sum += ans.getScore();
            }
            double avg = allAnswers.isEmpty() ? 0.0 : sum / allAnswers.size();
            // Round to 1 decimal place
            avg = Math.round(avg * 10.0) / 10.0;
            
            session.setScore(avg);
            sessionRepository.save(session);

            // 4. Return evaluation results
            Map<String, Object> response = new LinkedHashMap<>();
            response.put("answerId", answerRecord.getId());
            response.put("question", answerRecord.getQuestion());
            response.put("answer", answerRecord.getAnswer());
            response.put("evaluation", parsedEvaluation);
            response.put("sessionCurrentAverage", session.getScore());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Failed to submit answer: " + e.getMessage()));
        }
    }

    @GetMapping("/session/{id}")
    public ResponseEntity<?> getSessionDetails(@PathVariable Long id) {
        Optional<InterviewSession> sessionOpt = sessionRepository.findById(id);
        if (sessionOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        InterviewSession session = sessionOpt.get();
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!session.getUserId().equals(userDetails.getId())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Collections.singletonMap("error", "Access denied"));
        }

        List<InterviewAnswer> answers = answerRepository.findBySessionId(session.getId());
        List<Map<String, Object>> formattedAnswers = new ArrayList<>();
        
        for (InterviewAnswer ans : answers) {
            try {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("id", ans.getId());
                item.put("question", ans.getQuestion());
                item.put("answer", ans.getAnswer());
                item.put("score", ans.getScore());
                item.put("evaluation", objectMapper.readValue(ans.getFeedback(), new TypeReference<Map<String, Object>>() {}));
                formattedAnswers.add(item);
            } catch (Exception e) {
                // skip broken items
            }
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("session", session);
        response.put("answers", formattedAnswers);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/history")
    public ResponseEntity<?> getSessionHistory() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<InterviewSession> sessions = sessionRepository.findByUserIdOrderByStartedAtDesc(userDetails.getId());
        return ResponseEntity.ok(sessions);
    }
}

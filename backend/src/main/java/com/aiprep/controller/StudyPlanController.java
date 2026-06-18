package com.aiprep.controller;

import com.aiprep.model.StudyPlan;
import com.aiprep.repository.StudyPlanRepository;
import com.aiprep.security.services.UserDetailsImpl;
import com.aiprep.service.AiService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/studyplan")
public class StudyPlanController {

    @Autowired
    private AiService aiService;

    @Autowired
    private StudyPlanRepository studyPlanRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @PostMapping("/generate")
    public ResponseEntity<?> generatePlan(@RequestBody Map<String, String> request) {
        String targetRole = request.getOrDefault("targetRole", "Java Full Stack Developer");
        String currentLevel = request.getOrDefault("currentLevel", "Intermediate");

        try {
            UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            Long userId = userDetails.getId();

            // 1. Generate study plan content
            String contentJson = aiService.generateStudyPlan(targetRole, currentLevel);
            Map<String, Object> parsedContent = objectMapper.readValue(contentJson, new TypeReference<Map<String, Object>>() {});

            // 2. Save study plan
            StudyPlan studyPlan = new StudyPlan();
            studyPlan.setUserId(userId);
            studyPlan.setTargetRole(targetRole);
            studyPlan.setCurrentLevel(currentLevel);
            studyPlan.setContent(contentJson);

            studyPlanRepository.save(studyPlan);

            // 3. Return response
            Map<String, Object> response = new LinkedHashMap<>();
            response.put("id", studyPlan.getId());
            response.put("targetRole", studyPlan.getTargetRole());
            response.put("currentLevel", studyPlan.getCurrentLevel());
            response.put("content", parsedContent);
            response.put("createdAt", studyPlan.getCreatedAt());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Failed to generate study plan: " + e.getMessage()));
        }
    }

    @GetMapping("/latest")
    public ResponseEntity<?> getLatestPlan() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<StudyPlan> plans = studyPlanRepository.findByUserIdOrderByCreatedAtDesc(userDetails.getId());
        
        if (plans.isEmpty()) {
            return ResponseEntity.ok(Collections.emptyMap());
        }

        StudyPlan studyPlan = plans.get(0);
        try {
            Map<String, Object> parsedContent = objectMapper.readValue(studyPlan.getContent(), new TypeReference<Map<String, Object>>() {});
            
            Map<String, Object> response = new LinkedHashMap<>();
            response.put("id", studyPlan.getId());
            response.put("targetRole", studyPlan.getTargetRole());
            response.put("currentLevel", studyPlan.getCurrentLevel());
            response.put("content", parsedContent);
            response.put("createdAt", studyPlan.getCreatedAt());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Failed to parse study plan: " + e.getMessage()));
        }
    }
}

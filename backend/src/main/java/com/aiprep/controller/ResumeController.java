package com.aiprep.controller;

import com.aiprep.model.Resume;
import com.aiprep.repository.ResumeRepository;
import com.aiprep.repository.UserRepository;
import com.aiprep.resume.PdfTextExtractorService;
import com.aiprep.security.services.UserDetailsImpl;
import com.aiprep.service.AiService;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.security.Principal;
import java.util.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/resume")
public class ResumeController {

    @Autowired
    private PdfTextExtractorService pdfTextExtractorService;

    @Autowired
    private AiService aiService;

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private UserRepository userRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @PostMapping("/upload")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", "File is empty"));
        }

        if (!Objects.requireNonNull(file.getContentType()).equalsIgnoreCase("application/pdf")) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", "Only PDF resumes are supported"));
        }

        try {
            // Get authenticated user ID
            UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            Long userId = userDetails.getId();

            // 1. Extract text from PDF
            String text = pdfTextExtractorService.extractTextFromPdf(file.getInputStream());

            // 2. Perform AI analysis
            String analysisJson = aiService.analyzeResume(text);

            // 3. Parse JSON to extract ATS score and build database record
            Map<String, Object> parsedAnalysis = objectMapper.readValue(analysisJson, new TypeReference<Map<String, Object>>() {});
            int atsScore = (int) parsedAnalysis.getOrDefault("atsScore", 60);

            Resume resume = new Resume();
            resume.setUserId(userId);
            // Save filename as fileUrl representation
            resume.setFileUrl(file.getOriginalFilename());
            resume.setAtsScore(atsScore);
            resume.setAnalysis(analysisJson);

            resumeRepository.save(resume);

            // Return structured response with parsed JSON fields
            Map<String, Object> response = new LinkedHashMap<>();
            response.put("id", resume.getId());
            response.put("fileName", resume.getFileUrl());
            response.put("atsScore", resume.getAtsScore());
            response.put("analysis", parsedAnalysis);
            response.put("uploadedAt", resume.getUploadedAt());

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Resume analysis failed: " + e.getMessage()));
        }
    }

    @GetMapping("/report/{id}")
    public ResponseEntity<?> getResumeReport(@PathVariable Long id, Principal principal) {
        Optional<Resume> resumeOpt = resumeRepository.findById(id);
        if (resumeOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Resume resume = resumeOpt.get();
        
        // Security check: only allow own resumes unless admin
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!resume.getUserId().equals(userDetails.getId()) && !userDetails.getAuthorities().iterator().next().getAuthority().equals("ROLE_ADMIN")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Collections.singletonMap("error", "Access denied"));
        }

        try {
            Map<String, Object> parsedAnalysis = objectMapper.readValue(resume.getAnalysis(), new TypeReference<Map<String, Object>>() {});
            
            Map<String, Object> response = new LinkedHashMap<>();
            response.put("id", resume.getId());
            response.put("fileName", resume.getFileUrl());
            response.put("atsScore", resume.getAtsScore());
            response.put("analysis", parsedAnalysis);
            response.put("uploadedAt", resume.getUploadedAt());
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Collections.singletonMap("error", "Error parsing report: " + e.getMessage()));
        }
    }

    @GetMapping("/history")
    public ResponseEntity<?> getResumeHistory() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<Resume> history = resumeRepository.findByUserIdOrderByUploadedAtDesc(userDetails.getId());
        
        List<Map<String, Object>> response = new ArrayList<>();
        for (Resume resume : history) {
            try {
                Map<String, Object> parsedAnalysis = objectMapper.readValue(resume.getAnalysis(), new TypeReference<Map<String, Object>>() {});
                
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("id", resume.getId());
                item.put("fileName", resume.getFileUrl());
                item.put("atsScore", resume.getAtsScore());
                item.put("analysis", parsedAnalysis);
                item.put("uploadedAt", resume.getUploadedAt());
                response.add(item);
            } catch (Exception e) {
                // skip broken items
            }
        }
        return ResponseEntity.ok(response);
    }
}

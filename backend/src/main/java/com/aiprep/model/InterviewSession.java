package com.aiprep.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "interview_sessions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class InterviewSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "target_role", nullable = false, length = 100)
    private String targetRole;

    @Column(name = "experience_level", nullable = false, length = 50)
    private String experienceLevel;

    @Column(nullable = false, length = 20)
    private String difficulty; // EASY, MEDIUM, HARD

    private Double score; // Overall mock interview average (1-10)

    @Column(name = "started_at", nullable = false)
    private LocalDateTime startedAt;

    @PrePersist
    protected void onCreate() {
        startedAt = LocalDateTime.now();
    }
}

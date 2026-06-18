package com.aiprep.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AnswerSubmission {
    @NotNull
    private Long sessionId;

    @NotBlank
    private String question;

    @NotBlank
    private String answer;
}

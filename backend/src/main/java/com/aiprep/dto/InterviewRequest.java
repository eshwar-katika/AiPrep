package com.aiprep.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class InterviewRequest {
    @NotBlank
    private String role;

    @NotBlank
    private String experience; // Fresher, Intermediate, Senior

    @NotBlank
    private String difficulty; // Easy, Medium, Hard
}

package com.example.myapp.dto;

import lombok.Data;

@Data
public class SubmissionRequest {
    private Long questionId;
    private String language;
    private String code;
    private String type; // "RUN" or "SUBMIT"
}

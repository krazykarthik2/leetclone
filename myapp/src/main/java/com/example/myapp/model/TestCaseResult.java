package com.example.myapp.model;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TestCaseResult {
    private String input;
    private String expectedOutput;
    private String actualOutput;
    private SubmissionStatus status;
    private String error;
    private String debugOutput;
    private Long executionTime;
}

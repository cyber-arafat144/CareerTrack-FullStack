package com.careertrack.careertrack.service;

import com.careertrack.careertrack.model.ApplicationStatus;
import com.careertrack.careertrack.model.JobApplication;
import java.util.List;
import java.util.Map;

public interface JobApplicationService {
    List<JobApplication> getUserApplications(Long userId);
    JobApplication createApplication(Long userId, Map<String, Object> payload);
    JobApplication updateStatus(Long id, ApplicationStatus status, String interviewDateTime);
    void deleteApplication(Long id);
}
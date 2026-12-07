package com.careertrack.careertrack.service;

import com.careertrack.careertrack.model.JobApplication;
import java.util.List;

public interface JobApplicationService {
    JobApplication createApplication(JobApplication application);
    List<JobApplication> getAllApplications();
    JobApplication getApplicationById(Long id);
    JobApplication updateApplication(Long id, JobApplication updatedApplication);
    void deleteApplication(Long id);
    List<JobApplication> getApplicationsByStatus(String status);
    List<JobApplication> searchByCompany(String companyName);
}